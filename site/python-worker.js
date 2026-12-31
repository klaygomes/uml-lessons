const VERSION = '314.0.8';
const BASE = new URL(`pyodide/${VERSION}/`, self.location.href).href;
const LIMIT = 20000;
const HELPER = `
import ast, io, random, sys, traceback

def _stub(tree):
    return any(isinstance(n, ast.FunctionDef) and len(n.body) == 1 and isinstance(n.body[0], ast.Expr)
               and getattr(n.body[0].value, "value", None) is Ellipsis for n in ast.walk(tree))

class _Checks(ast.NodeTransformer):
    def __init__(self, source):
        self.source = source
    def visit_Assert(self, node):
        text = ast.get_source_segment(self.source, node.test)
        call = ast.Call(ast.Name("_check", ast.Load()), [ast.Constant(node.lineno), ast.Constant(text),
                        ast.Lambda(ast.arguments([], [], None, [], [], None, []), node.test)], [])
        return ast.copy_location(ast.Expr(call), node)

def _run(source, exercise=False):
    random.seed()
    checks = {}
    def _check(line, text, test):
        entry = checks.setdefault(line, {"line": line, "text": text, "ok": True, "why": ""})
        try:
            if not test():
                entry.update(ok=False)
        except Exception as error:
            entry.update(ok=False, why=traceback.format_exception_only(error)[-1].strip())
    space = {"__name__": "__main__"}
    error = None
    try:
        tree = ast.parse(source, "program")
        if exercise or _stub(tree):
            space["_check"] = _check
            tree = ast.fix_missing_locations(_Checks(source).visit(tree))
        exec(compile(tree, "program", "exec"), space)
    except BaseException as caught:
        lines = [frame.lineno for frame in traceback.extract_tb(caught.__traceback__) if frame.filename == "program"]
        if isinstance(caught, SyntaxError) and caught.filename == "program":
            lines = [caught.lineno]
        error = {"last": traceback.format_exception_only(caught)[-1].strip(), "line": lines[-1] if lines else None,
                 "full": "".join(traceback.format_exception(type(caught), caught, caught.__traceback__.tb_next))}
    sys.stdout.flush()
    sys.stderr.flush()
    return {"error": error, "checks": list(checks.values())}
`;

let ready;
const native = self.fetch.bind(self);

async function file(cache, name, meta, progress) {
  const url = BASE + name;
  const kept = await cache.match(url);
  if (kept) { progress(meta.bytes); return kept; }
  const response = await native(url);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const reader = response.body.getReader();
  const bytes = new Uint8Array(meta.bytes);
  let at = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > meta.bytes) throw new Error(`${name} is not the file this page expects`);
    bytes.set(value, at);
    at += value.length;
    progress(value.length);
  }
  if (self.crypto?.subtle) {
    const hash = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-384', bytes))));
    if (hash !== meta.sha384) throw new Error(`${name} is not the file this page expects`);
  }
  const type = name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
  const copy = new Response(bytes, { headers: { 'Content-Type': type } });
  await cache.put(url, copy.clone()).catch(() => {});
  return copy;
}

async function start() {
  const manifest = await (await native(`${BASE}manifest.json`)).json();
  const cache = await caches.open(`mailroom-python-${VERSION}`).catch(() => ({ match: async () => undefined, put: async () => {} }));
  const total = Object.values(manifest.files).reduce((sum, f) => sum + f.bytes, 0);
  let loaded = 0, told = 0;
  const progress = more => {
    loaded += more;
    if (loaded - told > total / 100 || loaded === total) { told = loaded; postMessage({ type: 'progress', share: loaded / total }); }
  };
  const held = new Map();
  for (const [name, meta] of Object.entries(manifest.files)) held.set(BASE + name, await file(cache, name, meta, progress));
  self.fetch = (input, options) => {
    const url = new URL(input.url || input, BASE).href;
    return held.has(url) ? Promise.resolve(held.get(url).clone()) : native(input, options);
  };
  postMessage({ type: 'starting' });
  const { loadPyodide } = await import(`${BASE}pyodide.mjs`);
  const python = await loadPyodide({ indexURL: BASE });
  python.runPython(HELPER);
  return python;
}

onmessage = async ({ data: { id, code, exercise } }) => {
  let python;
  try {
    python = await (ready ||= start());
  } catch (error) {
    ready = null;
    postMessage({ type: 'unavailable', id, why: String(error.message || error) });
    return;
  }
  postMessage({ type: 'running', id });
  let out = '';
  const decoder = new TextDecoder();
  const sink = { write: buffer => { if (out.length < LIMIT) out += decoder.decode(buffer, { stream: true }); return buffer.length; } };
  python.setStdout(sink);
  python.setStderr(sink);
  const run = python.globals.get('_run');
  const result = run(code, Boolean(exercise));
  const { error, checks } = result.toJs({ dict_converter: Object.fromEntries });
  result.destroy();
  run.destroy();
  postMessage({ type: 'done', id, out: out.length > LIMIT ? `${out.slice(0, LIMIT)}\n[cut here: that is a lot of output]` : out, error: error || null, checks });
};
