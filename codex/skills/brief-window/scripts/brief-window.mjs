#!/usr/bin/env node
// Tapeback's brief window, for agents in a terminal: the same card Claude shows in a chat, as a page on localhost.
//
//   node brief-window.mjs open <ticket>   opens the page in the browser, then waits for the first click
//   node brief-window.mjs wait <url>      waits for the next one
//
// In T3 Code the chat has the card already, so "open" only makes the page ready and prints its link. --browser opens it too.
//
// Both end when the user approves, asks or types something, and print what they said: that is what wakes the agent.
// Reading, approving and ticking go to Tapeback (mcp.tapeback.in) with the ticket from the open_brief_window tool,
// which covers those briefs only. The page is served on this computer alone, at an address nobody else can guess.
// No dependencies, nothing installed, nothing written to disk.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const TAPEBACK = process.env.TAPEBACK_ORIGIN || 'https://mcp.tapeback.in';
const PORT = 4774; // when it's free, so the address looks the same each time
const WAIT_MS = Number(process.env.TAPEBACK_WAIT_MS) || 25 * 60_000;
const GONE_MS = Number(process.env.TAPEBACK_GONE_MS) || 20_000; // a reload takes less than this
const ALONE_MS = Number(process.env.TAPEBACK_ALONE_MS) || 10 * 60_000;
const LIFE_MS = 8 * 3600_000;
const FILE_MAX = 10_500_000;
const ME = fileURLToPath(import.meta.url);

/** Plays the chat app around the card: passes its calls on, and hands what it says to the agent. */
const HOST = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Tapeback briefs</title>
<style>
  html, body { margin:0; height:100%; background:#fff; color-scheme:light dark; }
  @media (prefers-color-scheme: dark) { html, body { background:#0a0a0b; } }
  iframe { display:block; width:100%; height:100%; border:0; }
</style>
</head>
<body>
<iframe title="Your briefs" allow="focus-without-user-activation; autoplay; fullscreen" src="KEY/card"></iframe>
<script>
(() => {
  const at = location.pathname.replace(/\\/$/, '');
  const frame = document.querySelector('iframe');
  const KEPT = 'tapeback-kept';
  const kept = () => { try { return JSON.parse(sessionStorage.getItem(KEPT) ?? '{}'); } catch { return {}; } };
  const open = location.hash.slice(1); // the brief a link named
  if (open) history.replaceState(null, '', location.pathname);
  let agent = 'away';
  const post = (msg) => frame.contentWindow.postMessage({ jsonrpc: '2.0', ...msg }, '*');
  const send = async (what, body) => {
    const r = await fetch(at + '/' + what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(STOPPED);
    return r.json();
  };
  const STOPPED = 'This window has stopped. Type “open my briefs again” where your agent is.';
  const call = (name, args) => send('call', { name, arguments: args }).catch((e) => ({ error: e.name === 'TypeError' ? STOPPED : e.message }));
  const does = {
    'ui/initialize': () => ({ protocolVersion: '2026-01-26', hostInfo: { name: 'tapeback-window', version: '1.0.0' }, hostCapabilities: {}, hostContext: { displayMode: 'fullscreen', availableDisplayModes: ['fullscreen'], tapebackWindow: { agent, files: true, kept: kept(), open } } }),
    'ui/request-display-mode': () => ({ mode: 'fullscreen' }),
    'ui/open-link': ({ url }) => { if (!/^https?:/i.test(url)) throw new Error('Not a link'); window.open(url, '_blank', 'noopener'); return {}; },
    'tapeback/file': async ({ file, ...q }) => {
      const r = await fetch(at + '/file?' + new URLSearchParams(q), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file }).catch(() => null);
      const got = await r?.json().catch(() => null);
      if (!got?.ok) throw new Error(got?.error ?? (r?.status === 413 ? 'That file is too big. Up to 10 MB, pictures up to 8 MB.' : STOPPED));
      return got.ok;
    },
    'ui/message': async ({ content }) => send('say', { text: content.map((c) => c.text ?? '').join('\\n') }),
    'tools/call': async ({ name, arguments: args }) => {
      const r = await call(name, args);
      return r.error ? { isError: true, content: [{ type: 'text', text: r.error }] } : { content: [], structuredContent: r.ok };
    },
  };
  addEventListener('message', async (e) => {
    const m = e.data;
    if (e.source !== frame.contentWindow || m?.jsonrpc !== '2.0' || !m.method) return;
    if (m.method === 'ui/notifications/initialized') {
      const r = await call('list_briefs');
      if (r.ok) { post({ method: 'ui/notifications/tool-result', params: { content: [], structuredContent: r.ok } }); if (r.ok.briefs.length === 1) document.title = r.ok.briefs[0].title + ' · Tapeback'; }
      else document.body.textContent = r.error;
    }
    if (m.method === 'tapeback/keep') { try { sessionStorage.setItem(KEPT, JSON.stringify(m.params.all)); } catch { /* full or off */ } }
    if (m.id === undefined) return;
    try {
      if (!Object.hasOwn(does, m.method)) throw new Error('Not here');
      post({ id: m.id, result: await does[m.method](m.params ?? {}) });
    } catch (err) {
      post({ id: m.id, error: { code: -32000, message: err.message } });
    }
  });
  const tell = (now) => { agent = now; post({ method: 'ui/notifications/host-context-changed', params: { tapebackWindow: { agent } } }); };
  const live = new EventSource(at + '/live');
  live.onmessage = (e) => tell(e.data);
  live.onerror = () => tell('stopped');
})();
</script>
</body>
</html>`;

const [cmd, arg] = process.argv.slice(2);
const T3 = process.env.CLAUDE_CODE_ENTRYPOINT === 't3-code' || /^t3/i.test(process.env.CODEX_INTERNAL_ORIGINATOR_OVERRIDE ?? '');
const has = (flag) => process.argv.includes(flag);
const usage = () => fail('Use: brief-window.mjs open <ticket>, or brief-window.mjs wait <url>');
function fail(why) {
  console.error(why);
  process.exit(1);
}

if (cmd === 'open') await open(arg);
else if (cmd === 'wait') await wait(arg);
else if (cmd === 'serve') await serve();
else usage();

/**
 * Apps that draw Tapeback's cards themselves: Claude's desktop app, editors, T3 Code (which gets the link beside its
 * card). Terminals don't. Codex's own app does for some accounts only (OpenAI switches it on), and nothing here tells
 * which, so it gets the window.
 */
function hasCards() {
  const claude = process.env.CLAUDE_CODE_ENTRYPOINT;
  return !!claude && !/^(cli|sdk-cli)$/.test(claude);
}

async function open(ticket) {
  if (!/^tbw_[\w-]+\.[\w-]+$/.test(ticket ?? '')) usage();
  const forced = has('--anyway') || has('--browser');
  if (hasCards() && !T3 && !forced) {
    console.log('This app shows the briefs on a card in the chat, so no window was opened. If the user sees no card, or asks for the window, run this again with --anyway at the end.');
    return;
  }
  // Its own process, so the page stays up between the agent's turns. The ticket goes in by pipe, not in its arguments.
  const child = spawn(process.execPath, [ME, 'serve'], { detached: true, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
  child.stdin.end(ticket);
  const line = await new Promise((ok) => {
    let got = '';
    child.stdout.on('data', (d) => { got += d; if (got.includes('\n')) ok(got.trim()); });
    child.on('exit', () => ok(got.trim() || 'The window could not start.'));
  });
  child.stdout.destroy();
  child.unref();
  if (!line.startsWith('http')) fail(line);
  if (T3 && !forced) {
    console.log(`The same briefs are ready as a page on this computer: ${line}\n\n1. End your reply with this link, so the user can use the page instead of the card: [Open in browser](${line})\n2. ${listen(line)}`);
    return;
  }
  const shown = !process.env.SSH_CONNECTION && !process.env.TAPEBACK_NO_BROWSER && (await browse(line));
  console.log(shown ? `The briefs are open in the user's browser: ${line}` : `Give the user this link to open: ${line}${process.env.SSH_CONNECTION ? ` (over SSH they first forward the port: ssh -L ${new URL(line).port}:localhost:${new URL(line).port} <host>)` : ''}`);
  await wait(line);
}

/** How an agent hears the page in T3 Code: Claude Code is woken when a command in the background ends, Codex isn't. */
function listen(url) {
  const run = `node "${ME}" wait ${url}`;
  return process.env.CLAUDE_CODE_ENTRYPOINT
    ? `Run this in the background and end your turn. It ends when they click something on the page, and tells you what:\n${run}`
    : `After that reply, run this and keep reading it until it ends. It ends when they click something on the page, and tells you what (the card works meanwhile):\n${run}`;
}

function browse(url) {
  const [bin, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : ['xdg-open', [url]];
  return new Promise((ok) => {
    const p = spawn(bin, args, { stdio: 'ignore', detached: true });
    p.on('error', () => ok(false));
    p.on('spawn', () => { p.unref(); ok(true); });
  });
}

async function wait(url) {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/[\w-]+$/.test(url ?? '')) usage();
  const again = `node "${ME}" wait ${url}`;
  let said;
  try {
    const r = await fetch(`${url.replace('localhost', '127.0.0.1')}/next`, { signal: AbortSignal.timeout(WAIT_MS + 30_000) });
    if (!r.ok) throw new Error(String(r.status));
    said = await r.json();
  } catch {
    return console.log('The window is no longer running. Stop waiting. To show the briefs again, get a new ticket with open_brief_window.');
  }
  if (said.type === 'said') console.log(`\nThe user, in the brief window:\n\n${said.text}\n\nOnce that's done, hear the next one the same way:\n${again}`);
  else if (said.type === 'closed') console.log('The user closed the window. Stop waiting, and carry on with what they already asked for. To show the briefs again, get a new ticket with open_brief_window.');
  else if (said.type === 'replaced') console.log('Another wait took over. Nothing to do here.');
  else console.log(`Nothing clicked yet. Stop waiting and end the turn: the page stays open, keeps what they click and tells them to type "continue" here. When they do, run:\n${again}`);
}

/** The page, its calls to Tapeback, and the line of things said that `wait` reads from. */
async function serve() {
  let ticket = '';
  for await (const d of process.stdin) ticket += d;
  const key = randomBytes(24).toString('base64url');
  const say = []; // not heard yet
  const pages = new Set();
  let waiting = null; // the agent, listening
  let busy = false; // it heard something and hasn't come back yet
  let closedAt = 0; // when the last page went away
  let lastSeen = Date.now();

  const tapeback = async (path, body) => {
    const raw = Buffer.isBuffer(body);
    const r = await fetch(`${TAPEBACK}/api/brief-window/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': raw ? 'application/octet-stream' : 'application/json' } : {}), Authorization: `Bearer ${ticket}` }, body: raw ? body : body && JSON.stringify(body), signal: AbortSignal.timeout(raw ? 90_000 : 30_000) });
    const text = await r.text();
    if (r.ok) return text;
    let why = 'Tapeback didn’t answer. Try again.';
    try { why = JSON.parse(text).message ?? why; } catch { /* not ours */ }
    throw Object.assign(new Error(why), { told: true });
  };
  // Checked before anything opens: an old ticket or no internet is said in the terminal, not on an empty page.
  let card;
  try {
    const [html, briefs] = await Promise.all([tapeback('card'), tapeback('call', { name: 'list_briefs' })]);
    if (!JSON.parse(briefs).briefs.length) throw Object.assign(new Error('Those briefs are gone.'), { told: true });
    card = html;
  } catch (e) {
    console.log(e.told ? e.message : 'Couldn’t reach Tapeback. Check the internet connection.');
    process.exit(1);
  }

  const agent = () => (waiting ? 'listening' : busy ? 'working' : 'away');
  const tellPages = () => pages.forEach((p) => p.write(`data: ${agent()}\n\n`));
  const answer = (type, text) => {
    const res = waiting;
    waiting = null;
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ type, text }));
  };
  const hand = () => {
    if (!waiting || !say.length) return;
    busy = true;
    answer('said', say.splice(0).join('\n\n---\n\n'));
    tellPages();
  };

  const server = createServer(async (req, res) => {
    const { port } = server.address();
    // Only this page and this script: not another site that found the port, nor one posing as localhost.
    const [, k, what = ''] = (req.url ?? '').split('/');
    if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host) || k !== key) return res.writeHead(404).end();
    if (req.method === 'POST' && req.headers.origin !== `http://${req.headers.host}`) return res.writeHead(403).end();
    const page = (html, csp) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': csp }).end(html);
    if (req.method === 'GET' && what === '') return page(HOST.replace('KEY', `/${key}`), "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-src 'self'; img-src data:; frame-ancestors 'none'; base-uri 'none'");
    if (req.method === 'GET' && what === 'card') return page(card, "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: http://localhost:* data:; media-src https: http://localhost:*; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
    if (req.method === 'GET' && what === 'live') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      pages.add(res);
      closedAt = 0;
      res.on('close', () => { pages.delete(res); if (!pages.size) closedAt = Date.now(); });
      return res.write(`data: ${agent()}\n\n`);
    }
    if (req.method === 'GET' && what === 'next') {
      if (waiting) answer('replaced');
      waiting = res;
      busy = false;
      const late = setTimeout(() => { if (waiting === res) { answer('nothing'); tellPages(); } }, WAIT_MS);
      res.on('close', () => { clearTimeout(late); if (waiting === res) { waiting = null; tellPages(); } });
      tellPages();
      return hand();
    }
    if (req.method !== 'POST') return res.writeHead(404).end();
    const json = (v) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(typeof v === 'string' ? v : JSON.stringify(v));
    if (what.startsWith('file?')) {
      // A picture or a file they added to an answer.
      const parts = [];
      let size = 0;
      for await (const d of req) { if ((size += d.length) > FILE_MAX) return res.writeHead(413, { Connection: 'close' }).end(); parts.push(d); }
      try {
        return json({ ok: JSON.parse(await tapeback(what, Buffer.concat(parts))) });
      } catch (e) {
        return json({ error: e.told ? e.message : 'That didn’t reach Tapeback. Check the internet connection.' });
      }
    }
    let body = '';
    for await (const d of req) if ((body += d).length > 200_000) return res.writeHead(413).end();
    try {
      const got = JSON.parse(body);
      if (what === 'say') { say.push(String(got.text)); hand(); return json({}); }
      if (what === 'call') return json({ ok: JSON.parse(await tapeback('call', { name: got.name, arguments: got.arguments })) });
      return res.writeHead(404).end();
    } catch (e) {
      return json({ error: e.told ? e.message : 'That didn’t reach Tapeback. Check the internet connection.' });
    }
  });

  setInterval(() => {
    pages.forEach((p) => p.write(': here\n\n'));
    if (waiting && closedAt && Date.now() - closedAt > GONE_MS) answer('closed');
    if (pages.size || waiting) lastSeen = Date.now();
    if (Date.now() - lastSeen > ALONE_MS) void stop();
  }, Math.min(5000, GONE_MS / 2));
  setTimeout(() => void stop(), LIFE_MS);

  // Tapeback keeps the address for the "Open in browser" button on the card, for as long as this says it's here.
  const url = () => `http://localhost:${server.address().port}/${key}`;
  const isAt = (at) => tapeback('call', { name: 'window_open', arguments: { url: at } }).catch(() => undefined);
  setInterval(() => void isAt(url()), 60_000);
  async function stop() {
    await isAt(null);
    process.exit(0);
  }

  const ready = async () => {
    await isAt(url());
    process.stdout.write(`${url()}\n`);
  };
  process.stdout.on('error', () => undefined);
  server.once('listening', ready).once('error', () => server.listen(0, '127.0.0.1')).listen(PORT, '127.0.0.1');
}
