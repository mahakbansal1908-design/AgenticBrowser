let currentSession = null;
let graphData = null;
let currentBrowserActions = [];
let currentTurnIndex = 0;
let currentArtifactFolder = null;
let currentBrowserPath = 'a11y';

let isFirstLoad = true;
let telemetryInterval = null;
let activeSessionId = null;


async function loadSessions() {
    const res = await fetch('/api/sessions?t=' + Date.now());
    const sessions = await res.json();
    const select = document.getElementById('session-select');
    select.innerHTML = '';

    sessions.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        select.appendChild(opt);
    });

    if (sessions.length > 0 && isFirstLoad) {
        isFirstLoad = false;
        loadGraph(sessions[0]);
    }
}

// Attach event listener once globally
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('session-select').addEventListener('change', (e) => loadGraph(e.target.value));
});

async function loadGraph(sessionId, isExecuting = false) {
    currentSession = sessionId;
    const res = await fetch(`/api/session/${sessionId}/graph.json?t=${Date.now()}`);
    graphData = await res.json();
    renderDAG(isExecuting);

    // If we are actively polling during a query, don't clear the logs!
    if (isExecuting) return;

    // Clear center/right pane
    document.getElementById('browser-img').style.opacity = 0;
    document.getElementById('hud-loader').textContent = 'SELECT BROWSER NODE TO LOAD TELEMETRY';
    document.getElementById('hud-url').textContent = 'Waiting for link...';
    document.getElementById('playback-panel').classList.add('hidden');

    const feed = document.getElementById('telemetry-feed');
    feed.innerHTML = '';

    // Find the last completed formatter node to get the Final Output
    const formatterNodes = graphData.nodes.filter(n => n.skill === 'formatter' && n.status === 'complete');
    if (formatterNodes.length > 0) {
        const lastFormatter = formatterNodes[formatterNodes.length - 1];
        let finalText = lastFormatter.result?.output;
        if (typeof finalText === 'object') {
            finalText = finalText.final_answer || finalText.text || finalText.content || JSON.stringify(finalText, null, 2);
        }

        addTelemetryCard('🌟 FINAL OUTPUT (COMPARISON TABLE)', finalText || 'No output generated.', true);
    }

    // Fetch Replay Report if it exists
    try {
        const reportRes = await fetch(`/api/session/${sessionId}/replay_report.md?t=${Date.now()}`);
        if (reportRes.ok) {
            const reportText = await reportRes.text();
            addTelemetryCard('📄 REPLAY VIEWER REPORT', reportText, true);
        }
    } catch (err) { }

    const placeholder = document.createElement('div');
    placeholder.className = 'node-placeholder';
    placeholder.textContent = 'Select a node in the workflow map to view specific telemetry and replay.';
    feed.appendChild(placeholder);
}

function renderDAG(isExecuting = false) {
    const container = document.getElementById('dag-horizontal');
    container.innerHTML = '';

    let browserIdx = 0;

    graphData.nodes.forEach((node, index) => {
        const div = document.createElement('div');
        div.className = `dag-node`;

        let statusColor = '#52525b';
        if (node.status === 'complete') statusColor = '#00ffcc';
        if (node.status === 'failed') statusColor = '#ef4444';

        div.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:6px; height:6px; border-radius:50%; background:${statusColor}; box-shadow:0 0 6px ${statusColor}"></div>
                <h4>${node.id} [${node.skill}]</h4>
            </div>
            <p>${node.metadata?.label || 'N/A'}</p>
        `;

        if (node.skill === 'browser') {
            div.dataset.browserIdx = browserIdx;
            browserIdx++;
        }

        div.addEventListener('click', () => {
            if (div.classList.contains('active')) {
                div.classList.remove('active');
                loadGraph(currentSession);
            } else {
                document.querySelectorAll('.dag-node').forEach(n => n.classList.remove('active'));
                div.classList.add('active');
                handleNodeClick(node, div.dataset.browserIdx);
            }
        });

        // Add pulsing to the very last node if the graph is currently running
        if (isExecuting && index === graphData.nodes.length - 1) {
            div.classList.add('pulsing');
        }

        container.appendChild(div);
    });
}

async function handleNodeClick(node, bIdx) {
    const feed = document.getElementById('telemetry-feed');
    feed.innerHTML = '';

    // Card 1: Goal
    addTelemetryCard('Node Directive', node.metadata?.goal || node.metadata?.question || 'N/A');

    if (node.skill === 'browser' && node.result?.output) {
        const out = node.result.output;

        if (out.url) {
            document.getElementById('hud-url').textContent = out.url;
        }

        let execPath = out.path || 'UNKNOWN';
        if (out.cascade && out.cascade.length > 0) {
            execPath = out.cascade.join(' ➔ ');
        }
        addTelemetryCard('Execution Path', execPath.toUpperCase());

        if (out.actions && out.actions.length > 0) {
            try {
                // Fetch ALL folders
                const res = await fetch(`/api/session/${currentSession}/browser_folders`);
                if (res.ok) {
                    const folders = await res.json();

                    // Try to match the folder precisely using the node's label
                    const label = (node.metadata && node.metadata.label) ? node.metadata.label.replace(/:/g, "_").replace(/\//g, "_") : null;
                    let matchedFolder = null;
                    if (label) {
                        matchedFolder = folders.find(f => f.includes(`browser_${label}_`));
                    }

                    // Fallback to chronological index if label isn't found
                    if (!matchedFolder) {
                        // Count how many browser nodes are in the graph BEFORE this one to get index
                        const browserNodes = graphData.nodes.filter(n => n.skill === 'browser');
                        const index = browserNodes.findIndex(n => n.id === node.id);
                        if (index >= 0 && index < folders.length) {
                            matchedFolder = folders[index];
                        } else {
                            // Default to last
                            matchedFolder = folders[folders.length - 1];
                        }
                    }
                    currentArtifactFolder = matchedFolder;
                } else {
                    currentArtifactFolder = null;
                }
            } catch (e) {
                currentArtifactFolder = null;
            }
            currentBrowserPath = out.path || 'a11y';
            setupBrowserPlayback(node, out.actions);
        } else {
            hideBrowserPlayback();
            addResultCard(node);
        }
    } else {
        hideBrowserPlayback();
        addResultCard(node);
    }
}

function addTelemetryCard(title, content, isMarkdown = false) {
    const feed = document.getElementById('telemetry-feed');
    const card = document.createElement('div');
    card.className = 'telemetry-card';

    if (isMarkdown && typeof marked !== 'undefined') {
        // Render as HTML and remove <pre> wrapping so it formats like a normal doc
        const safeContent = content ? String(content) : 'No content available.';
        card.innerHTML = `<h5>${title}</h5><div class="rendered-markdown" style="padding: 8px; font-family: sans-serif; white-space: normal; line-height: 1.5; color: #e2e8f0;">${marked.parse(safeContent)}</div>`;
    } else {
        card.innerHTML = `<h5>${title}</h5><pre>${content}</pre>`;
    }

    feed.appendChild(card);
}

function addResultCard(node) {
    if (!node.result) return;
    let resultText = node.error || "";
    if (!resultText) {
        const out = node.result.output;
        if (typeof out === 'string') resultText = out;
        else if (out?.content) resultText = out.content;
        else resultText = JSON.stringify(out, null, 2);
    }
    addTelemetryCard('Result Payload', resultText);
}

function hideBrowserPlayback() {
    document.getElementById('hud-loader').textContent = 'NO VISUAL DATA (EXTRACT/API ONLY)';
    document.getElementById('browser-img').style.opacity = 0;
    document.getElementById('playback-panel').classList.add('hidden');
    document.getElementById('ambient-bg').style.backgroundImage = 'none';
}

function setupBrowserPlayback(node, actions) {
    currentBrowserActions = actions;
    currentTurnIndex = 0;

    document.getElementById('hud-loader').textContent = '';
    document.getElementById('playback-panel').classList.remove('hidden');

    const dotsContainer = document.getElementById('timeline-dots');
    dotsContainer.innerHTML = '';

    actions.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 't-dot';
        dot.addEventListener('click', () => renderTurn(i));
        dotsContainer.appendChild(dot);
    });

    document.getElementById('btn-prev').onclick = () => {
        if (currentTurnIndex > 0) renderTurn(currentTurnIndex - 1);
    };
    document.getElementById('btn-next').onclick = () => {
        if (currentTurnIndex < currentBrowserActions.length - 1) renderTurn(currentTurnIndex + 1);
    };

    renderTurn(0);
}

function renderTurn(index) {
    currentTurnIndex = index;
    const turn = currentBrowserActions[index];

    document.getElementById('btn-prev').disabled = index === 0;
    document.getElementById('btn-next').disabled = index === currentBrowserActions.length - 1;

    // Update Dots
    const dots = document.querySelectorAll('.t-dot');
    dots.forEach((d, i) => {
        if (i === index) d.classList.add('active');
        else d.classList.remove('active');
    });

    // Load Image: /a11y/turn_01_raw.png
    const img = document.getElementById('browser-img');
    const bg = document.getElementById('ambient-bg');

    if (currentArtifactFolder) {
        // Pad the index+1 to 2 digits (turn_01_raw.png)
        const turnNumStr = String(index + 1).padStart(2, '0');
        const imgUrl = `/api/session/${currentSession}/browser/${currentArtifactFolder}/${currentBrowserPath}/turn_${turnNumStr}_raw.png`;

        img.src = imgUrl;
        img.style.opacity = 1;
        bg.style.backgroundImage = `url('${imgUrl}')`;
    }

    // Update Telemetry Feed
    const feed = document.getElementById('telemetry-feed');
    // Keep first 2 cards (Goal, Path)
    while (feed.children.length > 2) {
        feed.removeChild(feed.lastChild);
    }

    let actsHtml = turn.actions.map(a => {
        let text = `[${a.type.toUpperCase()}]`;
        if (a.mark) text += ` MARK:${a.mark}`;
        if (a.value) text += ` VAL:"${a.value}"`;
        if (a.success !== undefined) text += ` OUT:${a.value}`;
        return text;
    }).join('\\n');

    addTelemetryCard(`Turn ${index + 1} Actions`, actsHtml);
}

document.addEventListener('DOMContentLoaded', () => {
    // Inject Expand Toggle into Telemetry Header
    const rightPanelHeader = document.querySelector('.right-panel .panel-header');
    if (rightPanelHeader && !document.getElementById('expand-toggle-btn')) {
        const expandBtn = document.createElement('button');
        expandBtn.id = 'expand-toggle-btn';
        expandBtn.className = 'expand-btn';
        expandBtn.textContent = 'EXPAND';
        expandBtn.onclick = () => {
            const panel = document.querySelector('.right-panel');
            panel.classList.toggle('expanded');
            expandBtn.textContent = panel.classList.contains('expanded') ? 'COLLAPSE' : 'EXPAND';
        };
        rightPanelHeader.appendChild(expandBtn);
    }

    loadSessions();
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    });

    document.getElementById('query-input').addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            document.getElementById('run-query-btn').click();
        }
    });

    document.getElementById('run-query-btn').addEventListener('click', async () => {
        const input = document.getElementById('query-input');
        const query = input.value.trim();
        if (!query) return;

        const overlay = document.getElementById('execution-overlay');
        overlay.classList.remove('hidden');

        const terminal = document.getElementById('execution-terminal');
        terminal.innerHTML = '<div>System initialized. Waiting for agent orchestrator...</div>';

        document.getElementById('run-query-btn').style.display = 'none';
        document.getElementById('cancel-query-btn').style.display = 'block';

        document.getElementById('telemetry-widget').style.display = 'flex';
        document.getElementById('tk-val').textContent = '0';
        document.getElementById('cost-val').textContent = '$0.0000';
        activeSessionId = null;
        if (telemetryInterval) clearInterval(telemetryInterval);
        telemetryInterval = setInterval(async () => {
            if (!activeSessionId) return;
            try {
                const r = await fetch('/api/telemetry?session=' + activeSessionId);
                if (r.ok) {
                    const data = await r.json();
                    let totalTokens = 0;
                    let totalCost = 0;
                    for (const agent in data) {
                        for (const row of data[agent]) {
                            totalTokens += row.in_tok + row.out_tok;
                            totalCost += row.dollars;
                        }
                    }
                    for (const agent in data) {
                        for (const row of data[agent]) {
                            totalTokens += row.in_tok + row.out_tok;
                            totalCost += row.dollars;
                        }
                    }
                    document.getElementById('tk-val').textContent = totalTokens.toLocaleString();
                    document.getElementById('cost-val').textContent = '$' + totalCost.toFixed(4);
                }
                // Also continuously refresh the DAG to show active nodes
                await loadGraph(activeSessionId, true);
            } catch (e) { }
        }, 2000);

        try {
            const res = await fetch('/api/run_query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query })
            });

            if (!res.ok) {
                throw new Error('Server returned ' + res.status);
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let buffer = "";

            while (true) {
                const { value, done } = await reader.read();
                if (value) {
                    buffer += decoder.decode(value, { stream: !done });
                    const chunks = buffer.split('\n\n');
                    buffer = chunks.pop();

                    for (const chunk of chunks) {
                        if (chunk.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(chunk.substring(6));
                                if (data.log) {
                                    const div = document.createElement('div');
                                    div.textContent = data.log;
                                    terminal.appendChild(div);
                                    terminal.scrollTop = terminal.scrollHeight;

                                    if (data.log.includes('session s8-')) {
                                        const match = data.log.match(/session (s8-[a-f0-9]+)/);
                                        if (match) activeSessionId = match[1];
                                    }
                                } else if (data.status === 'done') {
                                    if (telemetryInterval) clearInterval(telemetryInterval);
                                    input.value = '';
                                    overlay.classList.add('hidden');
                                    document.getElementById('run-query-btn').style.display = 'block';
                                    document.getElementById('cancel-query-btn').style.display = 'none';
                                    await loadSessions();
                                    document.getElementById('theme-toggle')?.addEventListener('click', () => {
                                        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                                        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
                                    });
                                    const select = document.getElementById('session-select');
                                    if (select.options.length > 0) {
                                        select.value = select.options[0].value;
                                        loadGraph(select.value);
                                    }
                                }
                            } catch (err) { }
                        }
                    }
                }

                if (done) {
                    // Process any remaining complete chunk in the buffer if it exists
                    if (buffer.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(buffer.substring(6));
                            if (data.status === 'done') {
                                input.value = '';
                                overlay.classList.add('hidden');
                                await loadSessions();
                                document.getElementById('theme-toggle')?.addEventListener('click', () => {
                                    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                                    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
                                });
                                const select = document.getElementById('session-select');
                                if (select.options.length > 0) {
                                    select.value = select.options[0].value;
                                    loadGraph(select.value);
                                }
                            }
                        } catch (e) { }
                    }
                    break;
                }
            }

            // If the stream ended but the overlay is still showing (meaning 'done' wasn't gracefully handled)
            if (!overlay.classList.contains('hidden')) {
                const closeBtn = document.createElement('button');
                closeBtn.className = 'cyber-btn-rect';
                closeBtn.style.marginTop = '20px';
                closeBtn.textContent = 'STREAM ENDED - CLOSE TERMINAL';
                closeBtn.onclick = () => overlay.classList.add('hidden');
                terminal.appendChild(closeBtn);
            }

        } catch (e) {
            const div = document.createElement('div');
            div.style.color = '#ef4444';
            div.textContent = 'Error running query: ' + e.message;
            terminal.appendChild(div);

            // Allow the user to close the overlay manually if there's an error
            const closeBtn = document.createElement('button');
            closeBtn.className = 'cyber-btn-rect';
            closeBtn.style.marginTop = '20px';
            closeBtn.textContent = 'CLOSE TERMINAL';
            closeBtn.onclick = () => overlay.classList.add('hidden');
            terminal.appendChild(closeBtn);
        }
    });

    document.getElementById('cancel-query-btn').addEventListener('click', async () => {
        if (telemetryInterval) clearInterval(telemetryInterval);
        try {
            await fetch('/api/cancel_query', { method: 'POST' });
            document.getElementById('run-query-btn').style.display = 'block';
            document.getElementById('cancel-query-btn').style.display = 'none';
        } catch (e) {
            console.error('Cancel failed', e);
        }
    });
});
