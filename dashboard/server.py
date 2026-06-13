import http.server
import socketserver
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
STATE_DIR = Path(DIRECTORY).parent / 'code' / 'state' / 'sessions'

current_process = None

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        
        if path == '/api/sessions':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            self.end_headers()
            sessions = []
            if STATE_DIR.exists():
                for d in STATE_DIR.iterdir():
                    if d.is_dir() and (d / 'graph.json').exists():
                        sessions.append(d.name)
            # Sort newest first based on folder mtime
            sessions.sort(key=lambda s: (STATE_DIR / s).stat().st_mtime, reverse=True)
            self.wfile.write(json.dumps(sessions).encode())
            return
            
        elif path.startswith('/api/session/') and path.endswith('/browser_folders'):
            # /api/session/<session_id>/browser_folders
            parts = path.split('/')
            session_id = parts[3]
            
            browser_dir = STATE_DIR / session_id / 'browser'
            if browser_dir.exists():
                folders = sorted([d.name for d in browser_dir.iterdir() if d.is_dir()])
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
                self.end_headers()
                self.wfile.write(json.dumps(folders).encode())
                return
            self.send_response(404)
            self.end_headers()
            return
            
        elif path.startswith('/api/session/'):
            parts = path.split('/')
            session_id = parts[3]
            sub_path = "/".join(parts[4:])
            file_path = STATE_DIR / session_id / sub_path
            if file_path.exists():
                self.send_response(200)
                if sub_path.endswith('.json'):
                    self.send_header('Content-type', 'application/json')
                elif sub_path.endswith('.png'):
                    self.send_header('Content-type', 'image/png')
                elif sub_path.endswith('.md'):
                    self.send_header('Content-type', 'text/markdown')
                self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
                self.end_headers()
                with open(file_path, 'rb') as f:
                    self.wfile.write(f.read())
            else:
                self.send_response(404)
                self.end_headers()
            return

        elif parsed.path == '/api/telemetry':
            query_params = urllib.parse.parse_qs(parsed.query)
            session_id = query_params.get('session', [''])[0]
            if session_id:
                try:
                    req = urllib.request.Request(f"http://localhost:8109/v1/cost/by_agent?session={session_id}")
                    with urllib.request.urlopen(req) as response:
                        self.send_response(200)
                        self.send_header('Content-type', 'application/json')
                        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
                        self.end_headers()
                        self.wfile.write(response.read())
                        return
                except Exception as e:
                    self.send_response(500)
                    self.end_headers()
                    return
            self.send_response(400)
            self.end_headers()
            return

        return super().do_GET()

    def do_POST(self):
        global current_process
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == '/api/run_query':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data)
                query = data.get('query', '')
                
                if query:
                    import subprocess
                    import shlex
                    code_dir = Path(DIRECTORY).parent / 'code'
                    
                    # Run unbuffered so we can stream lines instantly
                    process = subprocess.Popen(
                        ['python3', '-u', 'flow.py', query],
                        cwd=str(code_dir),
                        stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT,
                        text=True,
                        bufsize=1
                    )
                    current_process = process
                    
                    self.send_response(200)
                    self.send_header('Content-type', 'text/event-stream')
                    self.send_header('Cache-Control', 'no-cache')
                    self.send_header('Connection', 'keep-alive')
                    self.end_headers()
                    
                    import select
                    while True:
                        reads, _, _ = select.select([process.stdout], [], [], 0.1)
                        if reads:
                            line = process.stdout.readline()
                            if not line:
                                break
                            data = json.dumps({"log": line.rstrip()})
                            self.wfile.write(f"data: {data}\n\n".encode('utf-8'))
                            self.wfile.flush()
                        elif process.poll() is not None:
                            # Drain any remaining lines that might have been printed right before exit
                            while True:
                                reads, _, _ = select.select([process.stdout], [], [], 0.0)
                                if reads:
                                    line = process.stdout.readline()
                                    if line:
                                        data = json.dumps({"log": line.rstrip()})
                                        self.wfile.write(f"data: {data}\n\n".encode('utf-8'))
                                        self.wfile.flush()
                                    else:
                                        break
                                else:
                                    break
                            break
                    
                    process.wait()
                    
                    # Automatically generate the replay report for the new session
                    STATE_DIR = code_dir / 'state' / 'sessions'
                    try:
                        session_dirs = [d for d in STATE_DIR.iterdir() if d.is_dir() and d.name.startswith('s8-')]
                        if session_dirs:
                            # Sort by modification time to get the truly newest session
                            session_dirs.sort(key=lambda d: d.stat().st_mtime, reverse=True)
                            newest_session = session_dirs[0].name
                            subprocess.run(['python3', 'generate_replay.py', newest_session], cwd=str(code_dir))
                            data = json.dumps({"log": f"Generated replay_report.md for {newest_session}"})
                            self.wfile.write(f"data: {data}\n\n".encode('utf-8'))
                            self.wfile.flush()
                    except Exception as e:
                        pass
                    
                    data = json.dumps({"status": "done"})
                    self.wfile.write(f"data: {data}\n\n".encode('utf-8'))
                    self.wfile.flush()
                else:
                    self.send_response(400)
                    self.end_headers()
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode())
            return
            
        elif parsed.path == '/api/cancel_query':
            if current_process:
                current_process.terminate()
                current_process = None
            self.send_response(200)
            self.end_headers()
            return
            
        self.send_response(404)
        self.end_headers()

socketserver.ThreadingTCPServer.allow_reuse_address = True

if __name__ == '__main__':
    with socketserver.ThreadingTCPServer(("", PORT), Handler) as httpd:
        print(f"Serving premium Agent Replay Dashboard at http://localhost:{PORT}")
        httpd.serve_forever()
