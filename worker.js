// 파이썬(규칙 엔진과 AI)을 화면과 따로 돌린다.
import { loadPyodide } from "./pyodide/pyodide.mjs";
const crcT = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n; });
const crc = b => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
// 파이썬 기본 라이브러리(소스 묶음)를 파이썬이 읽는 꼴로 만든다
function pack(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0, dirSize = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), b = enc.encode(text), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)), c = crc(b);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true);
    h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 33, true);
    d.setUint32(16, c, true); d.setUint32(20, b.length, true); d.setUint32(24, b.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true);
    parts.push(h.buffer, n, b); dir.push(d.buffer, n); at += 30 + n.length + b.length; dirSize += 46 + n.length;
  }
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dirSize, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e.buffer]);
}
// 신경망 계산(입력 → 128 → 32 → 승률). 파이썬이 넘긴 메모리 주소를 바로 읽는다.
function makeNet(buf, size) {
  const h16 = new Uint16Array(buf, 0, size * 128), W0 = new Float32Array(size * 128);
  const f16 = v => { const s = v >> 15 ? -1 : 1, e = v >> 10 & 31, m = v & 1023;
    return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); };
  const table = new Float32Array(65536); for (let i = 0; i < 65536; i++) table[i] = f16(i);
  for (let i = 0; i < W0.length; i++) W0[i] = table[h16[i]];
  let at = size * 256;
  const f32 = n => { const a = new Float32Array(buf.slice(at, at + n * 4)); at += n * 4; return a; };
  const b0 = f32(128), w1 = Float32Array.from(new Uint16Array(buf.slice(at, at + 8192)), v => table[v]); at += 8192;
  const b1 = f32(32), w2 = f32(32), b2 = f32(1), A = new Float32Array(128);
  return (I, V, from, to) => {
    A.set(b0);
    for (let k = from; k < to; k++) { const v = V[k], r = I[k] * 128; for (let j = 0; j < 128; j++) A[j] += W0[r + j] * v; }
    let out = b2[0];
    for (let q = 0; q < 32; q++) { let s = b1[q]; for (let j = 0; j < 128; j++) if (A[j] > 0) s += A[j] * w1[j * 32 + q]; if (s > 0) out += s * w2[q]; }
    return 1 / (1 + Math.exp(-out));
  };
}

const at = p => new URL(p, import.meta.url);
const PY = ["hs_engine", "hs_data", "hs_ai", "helpers", "netpy", "core"];
let done = 0, call, job = 0;
const tick = x => { postMessage({ load: ++done / (PY.length + 4) }); return x; };
const get = async (p, how) => { const r = await fetch(at(p)); if (!r.ok) throw new Error(p + " " + r.status); return tick(await r[how]()); };

const ready = (async () => {
  const [std, net, ...code] = await Promise.all([get("./pyodide/stdlib.json", "json"), get("./net.json", "json"), ...PY.map(f => get(`./py/${f}.txt`, "text"))]);
  const py = tick(await loadPyodide({ indexURL: at("./pyodide/").href, stdLibURL: URL.createObjectURL(pack(std)) }));
  const M = py._module, raw = Uint8Array.from(atob(net.float16), c => c.charCodeAt(0));
  let run;
  py.registerJsModule("js_net", {
    init(size) { run = makeNet(raw.buffer, size); },
    run(i, v, n, o, rows) {
      const I = M.HEAP32.subarray(i >> 2), V = M.HEAPF32.subarray(v >> 2);
      for (let k = 0, p = 0; k < rows; k++) { const e = p + M.HEAP32[(n >> 2) + k]; M.HEAPF32[(o >> 2) + k] = run(I, V, p, e); p = e; }
    }
  });
  PY.forEach((f, i) => py.FS.writeFile(`/home/pyodide/${f}.py`, code[i]));
  py.runPython("import core");
  const f = py.globals.get("__import__")("core").call;
  call = (name, args = []) => JSON.parse(f(name, JSON.stringify(args)));
  tick(); postMessage({ ready: true, games: net.games, gen: net.gen });
})();
ready.catch(e => postMessage({ fail: String(e.message || e).slice(-600) }));

const rest = () => new Promise(r => setTimeout(r));
onmessage = async ({ data: m }) => {
  if (m.stop) { job = 0; return; }
  if (m.ask) job = m.ask;                       // 새 요청이 오면 앞의 계산은 그만둔다
  try {
    await ready;
    if (m.fn) return postMessage({ id: m.id, out: call(m.fn, m.args) });
    if (job !== m.ask) return;
    call("sync", [m.src]);
    const end = performance.now() + m.ms; let sent = 0, sure = false;
    do {
      sure = call("think", [.08]);
      const more = !sure && performance.now() < end;
      if (!more || m.live && performance.now() - sent > 350) { postMessage({ ask: m.ask, more, ...call("advice") }); sent = performance.now(); }
      await rest();
      if (!more) break;
    } while (job === m.ask);
  } catch (e) { postMessage({ id: m.id, ask: m.ask, error: String(e.message || e).slice(-900) }); }
};
