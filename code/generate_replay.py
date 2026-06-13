import json
import os
import sys
from pathlib import Path

def main(session_id=None):
    sessions_dir = Path("state/sessions")
    if not session_id:
        # Find latest session
        sessions = [d for d in sessions_dir.iterdir() if d.is_dir()]
        if not sessions:
            print("No sessions found.")
            return
        session_id = sorted(sessions, key=os.path.getmtime)[-1].name
    
    sess_path = sessions_dir / session_id
    if not sess_path.exists():
        print(f"Session {session_id} not found.")
        return

    # 1. Original User Goal
    query_file = sess_path / "query.txt"
    goal = query_file.read_text().strip() if query_file.exists() else "Unknown Goal"

    # Read Graph
    graph_file = sess_path / "graph.json"
    if not graph_file.exists():
        print("graph.json not found.")
        return
    graph_data = json.loads(graph_file.read_text())

    md = [f"# Replay Report: {session_id}", ""]
    md.append("## 1. Original User Goal")
    md.append(f"> **{goal}**\n")

    # 2. Planner DAG
    md.append("## 2. Planner DAG")
    nodes = graph_data.get("nodes", [])
    total_elapsed = 0.0
    for node in nodes:
        status = node.get("status", "unknown")
        skill = node.get("skill", "unknown")
        nid = node.get("id", "n:?")
        md.append(f"- **{nid}** [{skill}] - *{status}*")
        res = node.get("result", {})
        total_elapsed += res.get("elapsed_s", 0)
    md.append("")

    # Process Browser Nodes (Items 3, 4, 5, 6)
    md.append("## Browser Activity")
    browser_nodes = [n for n in nodes if n.get("skill") == "browser" and "result" in n]
    
    total_browser_turns = 0
    if not browser_nodes:
        md.append("No browser activity in this run.\n")
    else:
        # Match browser nodes to their corresponding timestamp folders sequentially
        browser_folders = []
        browser_dir = sess_path / "browser"
        if browser_dir.exists():
            browser_folders = sorted([d for d in browser_dir.iterdir() if d.is_dir()], key=lambda x: x.name)
            
        for idx, b_node in enumerate(browser_nodes):
            nid = b_node.get("id", "")
            res = b_node.get("result", {})
            out = res.get("output", {})
            path_chosen = out.get("path", "unknown")
            cascade = out.get("cascade", [])
            path_display = " ➔ ".join(c.upper() for c in cascade) if cascade else path_chosen.upper()
            turns = out.get("turns", 0)
            total_browser_turns += turns
            
            # Match folder by index
            current_folder = browser_folders[idx] if idx < len(browser_folders) else None
            
            # 3. Browser path chosen
            md.append(f"### Node {nid}: Path Chosen -> `{path_display}`")
            md.append(f"**URL:** {out.get('url', '')}")
            
            # 4 & 5. Actions and Screenshots
            actions = out.get("actions", [])
            for action in actions:
                turn_idx = action.get("turn", 0)
                thinking = action.get("thinking", "")
                acts = action.get("actions", [])
                
                md.append(f"#### Turn {turn_idx}")
                md.append(f"**Thinking:** {thinking}")
                md.append(f"**Action Executed:** `{json.dumps(acts)}`")
                md.append(f"**Outcome:** {action.get('outcome', 'unknown')}")
                
                # Format: browser/browser_<timestamp>/<path_chosen>/turn_XX_raw.png
                if current_folder:
                    layer_dir = current_folder / path_chosen
                    if layer_dir.exists():
                        img_name = f"turn_{turn_idx:02d}_raw.png"
                        img_path = layer_dir / img_name
                        if img_path.exists():
                            md.append(f"\n![Screenshot Turn {turn_idx}](file://{img_path.resolve()})\n")
            
            # 6. Extracted Data
            content = out.get("content", "")
            if content:
                md.append(f"**Extracted Data Snippet:**\n```\n{content[:500]}...\n```\n")

    # 7. Final Comparison Table
    md.append("## 7. Final Output (Comparison Table)")
    final_output = "No final output found. (Workflow failed before reaching formatter)"
    for node in reversed(nodes):
        if node.get("status") == "complete" and node.get("skill") == "formatter":
            out = node.get("result", {}).get("output", {})
            if isinstance(out, dict):
                final_output = out.get("final_answer", out.get("text", json.dumps(out, indent=2)))
            else:
                final_output = str(out)
            break
    md.append(f"\n{final_output}\n")

    # 8. Turn count and cost summary
    md.append("## 8. Summary")
    md.append(f"- **Total Nodes Executed:** {len(nodes)}")
    md.append(f"- **Total Browser Turns:** {total_browser_turns}")
    md.append(f"- **Total Time Elapsed:** {total_elapsed:.1f} seconds")

    report_path = sess_path / "replay_report.md"
    report_path.write_text("\n".join(md))
    print(f"Report generated successfully at: {report_path.resolve()}")

if __name__ == "__main__":
    session = sys.argv[1] if len(sys.argv) > 1 else None
    main(session)
