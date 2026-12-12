"""Copy dist/ to preview/ with every site-root link made relative, so the build works when it is
not served from the root of a domain (for example inside a preview viewer). Production does not use this."""
import pathlib, re, shutil, sys
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist'); out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'preview')
shutil.rmtree(out, ignore_errors=True); shutil.copytree(src, out)
def rel(path_from, target):
    depth = len(path_from.relative_to(out).parts) - 1
    t = target.lstrip('/')
    if t == '' or t.endswith('/'): t += 'index.html'
    return ('../' * depth or './') + t
for f in out.rglob('*.html'):
    s = f.read_text()
    def fix(m):
        attr, url = m.group(1), m.group(2)
        if url.startswith('//'): return m.group(0)
        m2 = re.match(r'([^?#]*)(.*)', url); path, tail = m2.group(1), m2.group(2)
        if url.startswith('/#'): return f'{attr}="{rel(f, "/")}{url[1:]}"'
        return f'{attr}="{rel(f, path)}{tail}"'
    s = re.sub(r'\b(href|src)="(/[^"]*)"', fix, s)
    f.write_text(s)
for f in out.rglob('*.css'):
    f.write_text(re.sub(r'url\(/', 'url(../', f.read_text()))
print('preview ready:', out)
