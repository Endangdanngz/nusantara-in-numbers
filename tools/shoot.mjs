// shoot.mjs — render the entry's screenshots with headless Chrome over CDP.
// Starts serve.ts on port 8092, launches Chrome with a debugging port, visits each
// view in shots.json at its viewport, and saves a JPEG of the real page.
// Any page error or a page that renders too little text fails the run hard,
// so a broken page can never pose as a screenshot.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

const ENTRY = new URL('..', import.meta.url).pathname;
const CHROME = '/home/hatch/tmp/pptr-cache/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PORT = 9334;
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));

const server = spawn('node', ['serve.ts', '--port', '8092'], { cwd: ENTRY, stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wsUrl() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* chrome not up yet */ }
    await sleep(200);
  }
  throw new Error('chrome debugging endpoint never came up');
}

let seq = 0;
const pending = new Map();
const errors = [];
const events = [];
function send(ws, method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

try {
  await sleep(600);
  const ws = new WebSocket(await wsUrl());
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (msg) => {
    const m = JSON.parse(msg.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
    } else if (m.method) {
      events.push(m.method);
      if (m.method === 'Runtime.exceptionThrown') {
        errors.push('exception: ' + (m.params.exceptionDetails.text || 'unknown'));
      }
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
        errors.push('log: ' + m.params.entry.text);
      }
      if (m.method === 'Network.loadingFailed') {
        errors.push('network failed: ' + (m.params.errorText || 'unknown'));
      }
    }
  };
  await send(ws, 'Page.enable');
  await send(ws, 'Runtime.enable');
  await send(ws, 'Log.enable');
  await send(ws, 'Network.enable');

  for (const shot of shots) {
    const { width, height } = shot.viewport;
    await send(ws, 'Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: width < 500,
    });
    await send(ws, 'Page.navigate', { url: `http://127.0.0.1:8092/${shot.path}` });
    await sleep(1000);
    const probe = await send(ws, 'Runtime.evaluate', {
      expression: 'document.querySelector("main").innerText.length + "|" + document.querySelectorAll("nav a").length',
      returnByValue: true,
    });
    const [len, navLinks] = probe.result.value.split('|').map(Number);
    if (!len || len < 200) throw new Error(`${shot.file}: page rendered only ${len} chars of text`);
    if (navLinks < 5) throw new Error(`${shot.file}: nav rendered only ${navLinks} links`);
    const cap = await send(ws, 'Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(`${ENTRY}screenshots/${shot.file}`, Buffer.from(cap.data, 'base64'));
    console.log('shot', shot.file, `${width}x${height}`, 'text', len, 'nav', navLinks);
  }
  ws.close();
} finally {
  chrome.kill();
  server.kill();
}
if (errors.length) {
  console.error('PAGE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('screenshots OK');
