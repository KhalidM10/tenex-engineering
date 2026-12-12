"""Local static server for dist/ that behaves like production hosting: gzip compression,
clean URLs (/about/ -> about/index.html), the custom 404 page, and the headers in dist/_headers.
Usage: python3 tools/serve.py [dir] [port]"""
import gzip, http.server, pathlib, re, sys, fnmatch
ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist').resolve(); PORT = int(sys.argv[2] if len(sys.argv) > 2 else 8813)
def rules():
    f = ROOT / '_headers'; out = []; cur = None
    if not f.exists(): return out
    for line in f.read_text().splitlines():
        if not line.strip() or line.lstrip().startswith('#'): continue
        if not line[0].isspace(): cur = (line.strip(), []); out.append(cur)
        elif cur and ':' in line: k, v = line.strip().split(':', 1); cur[1].append((k.strip(), v.strip()))
    return out
TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon'}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_HEAD(self): self.do_GET()
    def do_GET(self):
        path = self.path.split('?')[0].split('#')[0]
        f = ROOT / path.lstrip('/'); status = 200
        if path.endswith('/'): f = f / 'index.html'
        elif f.is_dir(): self.send_response(301); self.send_header('Location', path + '/'); self.end_headers(); return
        if not f.resolve().is_relative_to(ROOT) or not f.is_file(): f = ROOT / '404.html'; status = 404
        body = f.read_bytes(); ctype = TYPES.get(f.suffix, 'application/octet-stream')
        gz = 'gzip' in self.headers.get('Accept-Encoding', '') and f.suffix in ('.html', '.css', '.js', '.svg', '.xml', '.txt', '.json')
        if gz: body = gzip.compress(body, 6)
        self.send_response(status); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(body)))
        if gz: self.send_header('Content-Encoding', 'gzip')
        for pat, hs in rules():
            if fnmatch.fnmatch(path, pat.replace(':splat', '*')) or pat == '/*':
                for k, v in hs: self.send_header(k, v)
        self.end_headers(); self.wfile.write(body)
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
