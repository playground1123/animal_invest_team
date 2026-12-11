// 🐾 동물 투자팀 회의실 서버
// - reports/ 폴더의 /stock 결과 파일을 읽어서 캐릭터별 메시지로 바꿔 줍니다.
// - AI를 호출하지 않습니다. (API 키 / 구독 사용량 0)
// - 내 PC(127.0.0.1)에서만 접속됩니다.
// - 외부 패키지 없이 Node 기본 모듈만 사용합니다.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------- 옵션 ----------
const args = process.argv.slice(2);
const getArg = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const OPEN_BROWSER = args.includes('--open');
const START_DEMO = args.includes('--demo');
const HOST = '127.0.0.1';
const START_PORT = Number(getArg('--port', process.env.OFFICE_PORT || 4747));
const REPORTS_DIR = path.resolve(__dirname, getArg('--reports', '../reports'));
const DEMO_DIR = path.resolve(__dirname, 'demo');
const DIST_DIR = path.resolve(__dirname, 'dist');
const POLL_MS = 1000;

// ---------- 캐릭터 판별 ----------
// 파일 이름(영문 에이전트 이름 또는 한글 캐릭터 이름)으로 캐릭터를 찾습니다.
const STAGE = { analyst: 1, debate: 2, judge: 3, trader: 4, risk: 5, final: 6 };

function detectCharacter(fileName) {
  const f = fileName.toLowerCase();
  if (/report\.md$/.test(f)) return null;
  if (/chart-bear|차트곰|technical|market/.test(f)) return { char: 'bear', stage: STAGE.analyst };
  if (/rumor-rabbit|소문토끼|rabbit|sentiment|social/.test(f)) return { char: 'rabbit', stage: STAGE.analyst };
  if (/news-hedgehog|뉴스고슴도치|hedgehog|news/.test(f)) return { char: 'hedgehog', stage: STAGE.analyst };
  if (/finance-owl|재무부엉이|owl|fundamental/.test(f)) return { char: 'owl', stage: STAGE.analyst };
  if (/bull|강세소|-ox/.test(f)) return { char: 'ox', stage: STAGE.debate };
  if (/bear-panda|약세판다|panda|_bear\b|_bear\.md/.test(f)) return { char: 'panda', stage: STAGE.debate };
  if (/judge|심판|penguin/.test(f)) return { char: 'penguin', stage: STAGE.judge };
  if (/trader|다람쥐|squirrel/.test(f)) return { char: 'squirrel', stage: STAGE.trader };
  if (/risk-tiger|공격호랑이|tiger/.test(f)) return { char: 'tiger', stage: STAGE.risk };
  if (/safe-turtle|신중거북|turtle/.test(f)) return { char: 'turtle', stage: STAGE.risk };
  if (/neutral-cat|중립고양이|_cat/.test(f)) return { char: 'cat', stage: STAGE.risk };
  if (/risk/.test(f)) return { char: 'risk-combined', stage: STAGE.risk };
  if (/final|boss-fox|대장여우|fox/.test(f)) return { char: 'fox', stage: STAGE.final };
  return null;
}

// 05_risk.md 처럼 세 명이 한 파일에 있으면 제목(###) 기준으로 나눕니다.
function splitRisk(text) {
  const parts = [];
  const re = /^#{2,4}\s*(.+)$/gm;
  const heads = [];
  let m;
  while ((m = re.exec(text))) heads.push({ idx: m.index, title: m[1] });
  heads.forEach((h, i) => {
    const body = text.slice(h.idx, i + 1 < heads.length ? heads[i + 1].idx : undefined);
    let char = null;
    if (/🐯|공격호랑이|tiger/i.test(h.title)) char = 'tiger';
    else if (/🐢|신중거북|turtle/i.test(h.title)) char = 'turtle';
    else if (/🐱|중립고양이|cat/i.test(h.title)) char = 'cat';
    if (char) parts.push({ char, body });
  });
  return parts;
}

// ---------- 말풍선 문장 뽑기 ----------
const clean = (s) =>
  s
    .replace(/\*\*|__|`/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[>\-\*\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();

const cut = (s, n = 110) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

function pick(text, re) {
  const m = text.match(re);
  return m ? clean(m[1]) : null;
}

function extract(char, text) {
  const opinionRaw = pick(text, /의견\**\s*[:：]\s*(.+)/);
  const opinion = opinionRaw ? (opinionRaw.match(/강세|중립|약세/) || [null])[0] : null;

  let summary =
    pick(text, /한\s*줄\s*(?:요약|결론)\**\s*[:：]\s*(.+)/) ||
    pick(text, /승자\**\s*[:：]\s*(.+)/) ||
    null;

  let decision = null;
  let confidence = null;
  if (char === 'fox') {
    decision = pick(text, /결론\s*[:：]\s*\[?\s*([^\]\(\n*]+)/);
    confidence = pick(text, /확신도\s*[:：]\s*([^\)\n]+)/);
    if (decision) decision = decision.replace(/\*+/g, '').trim();
    if (confidence) confidence = (confidence.match(/낮음|보통|높음/) || [confidence])[0];
    const reason = pick(text, /결정\s*이유\**\s*[:：]\s*(.+)/);
    if (!summary && decision) summary = reason ? `결론은 ${decision}! ${reason}` : `최종 결론은 ${decision}!`;
  }
  if (char === 'squirrel' && !summary) {
    const dir = pick(text, /\|\s*방향\s*\|\s*([^|]+)\|/);
    if (dir) summary = `방향은 ${dir}. 계획표 만들어 왔어!`;
  }
  if (!summary) {
    const line = text
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith('#') && !l.startsWith('|') && !/^[-=]{3,}$/.test(l));
    summary = line ? clean(line) : '(내용 없음)';
  }
  return { summary: cut(summary), opinion, decision, confidence };
}

// ---------- 실행(run) 폴더 읽기 ----------
function listRunDirs() {
  const runs = [];
  for (const [base, demo] of [
    [REPORTS_DIR, false],
    [DEMO_DIR, true],
  ]) {
    if (!fs.existsSync(base)) continue;
    for (const d of fs.readdirSync(base, { withFileTypes: true })) {
      if (!d.isDirectory() || d.name.startsWith('.')) continue;
      runs.push({ id: (demo ? 'demo:' : '') + d.name, name: d.name, dir: path.join(base, d.name), demo });
    }
  }
  return runs;
}

function runMeta(run) {
  const m = run.name.match(/^(\d{4}-\d{2}-\d{2})_(.+)$/);
  const files = fs.readdirSync(run.dir).filter((f) => f.endsWith('.md'));
  let mtime = 0;
  for (const f of files) mtime = Math.max(mtime, fs.statSync(path.join(run.dir, f)).mtimeMs);
  return {
    id: run.id,
    date: m ? m[1] : '',
    ticker: m ? m[2] : run.name,
    demo: run.demo,
    fileCount: files.length,
    hasFinal: files.some((f) => detectCharacter(f)?.char === 'fox'),
    updatedAt: mtime,
  };
}

function readRun(run) {
  const files = fs.readdirSync(run.dir).filter((f) => f.endsWith('.md')).sort();
  const messages = [];
  for (const f of files) {
    const info = detectCharacter(f);
    if (!info) continue;
    const full = path.join(run.dir, f);
    const text = fs.readFileSync(full, 'utf8');
    const mtime = fs.statSync(full).mtimeMs;
    const round = Number((f.match(/r(\d+)/i) || [0, 1])[1]);
    const pieces = info.char === 'risk-combined' ? splitRisk(text) : [{ char: info.char, body: text }];
    pieces.forEach((p, i) => {
      messages.push({
        id: `${f}#${i}`,
        file: f,
        char: p.char,
        stage: info.stage,
        round,
        mtime,
        ...extract(p.char, p.body),
        body: p.body,
      });
    });
  }
  const riskOrder = { tiger: 0, turtle: 1, cat: 2 };
  const debateOrder = { ox: 0, panda: 1 };
  const analystOrder = { bear: 0, rabbit: 1, hedgehog: 2, owl: 3 };
  messages.sort(
    (a, b) =>
      a.stage - b.stage ||
      a.round - b.round ||
      (analystOrder[a.char] ?? debateOrder[a.char] ?? riskOrder[a.char] ?? 0) -
        (analystOrder[b.char] ?? debateOrder[b.char] ?? riskOrder[b.char] ?? 0) ||
      a.file.localeCompare(b.file)
  );
  const final = messages.find((m) => m.char === 'fox');
  return {
    ...runMeta(run),
    messages,
    final: final ? { decision: final.decision, confidence: final.confidence, summary: final.summary } : null,
  };
}

// ---------- 실시간 "일하는 중" (Claude Code 훅이 남긴 기록) ----------
const LIVE_FILE = path.join(REPORTS_DIR, '.live', 'events.jsonl');
const AGENT_TO_CHAR = {
  'chart-bear': 'bear', 'rumor-rabbit': 'rabbit', 'news-hedgehog': 'hedgehog', 'finance-owl': 'owl',
  'bull-ox': 'ox', 'bear-panda': 'panda', 'judge-penguin': 'penguin', 'trader-squirrel': 'squirrel',
  'risk-tiger': 'tiger', 'safe-turtle': 'turtle', 'neutral-cat': 'cat', 'boss-fox': 'fox',
};
const WORK_TIMEOUT_MS = 20 * 60 * 1000; // 끝 기록이 없어도 20분 지나면 작업 끝으로 봄

function readLive() {
  if (!fs.existsSync(LIVE_FILE)) return { working: [], hooks: false };
  const active = new Map();
  const lines = fs.readFileSync(LIVE_FILE, 'utf8').trim().split('\n').slice(-300);
  for (const l of lines) {
    let e;
    try { e = JSON.parse(l); } catch { continue; }
    const agent = String(e.agent || '').replace(/^.*:/, ''); // 플러그인 접두어 제거
    const char = AGENT_TO_CHAR[agent];
    if (!char) continue;
    const key = e.id || agent;
    if (e.event === 'SubagentStart') active.set(key, { char, since: e.t });
    else if (e.event === 'SubagentStop') {
      if (active.has(key)) active.delete(key);
      else for (const [k, v] of active) if (v.char === char) { active.delete(k); break; }
    }
  }
  const now = Date.now();
  const working = [...active.values()].filter((w) => now - w.since < WORK_TIMEOUT_MS);
  return { working, hooks: true };
}

// ---------- 변경 감지 (폴링: Windows / Mac / Linux 공통) ----------
const clients = new Set();
let lastSig = '';
function signature() {
  try {
    const live = fs.existsSync(LIVE_FILE) ? fs.statSync(LIVE_FILE).mtimeMs : 0;
    return 'live@' + live + '|' + listRunDirs()
      .map((r) => {
        const fs_ = fs.readdirSync(r.dir).filter((f) => f.endsWith('.md'));
        return r.id + ':' + fs_.map((f) => f + '@' + fs.statSync(path.join(r.dir, f)).mtimeMs).join(',');
      })
      .join('|');
  } catch {
    return lastSig;
  }
}
setInterval(() => {
  const sig = signature();
  if (sig !== lastSig) {
    lastSig = sig;
    const payload = `data: ${JSON.stringify({ type: 'changed', at: Date.now() })}\n\n`;
    for (const res of clients) res.write(payload);
  }
}, POLL_MS);

// ---------- HTTP ----------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function serveStatic(req, res, urlPath) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('화면이 아직 빌드되지 않았습니다. office 폴더에서 "npm run build"를 실행하거나 start-office 파일로 실행하세요.');
  }
  let rel = decodeURIComponent(urlPath.split('?')[0]);
  if (rel === '/' || !path.extname(rel)) rel = '/index.html';
  const target = path.normalize(path.join(DIST_DIR, rel));
  if (!target.startsWith(DIST_DIR + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(target, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(target)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}`);
  if (req.method !== 'GET') {
    res.writeHead(405);
    return res.end();
  }
  if (url.pathname === '/api/runs') {
    const runs = listRunDirs()
      .map(runMeta)
      .sort((a, b) => Number(a.demo) - Number(b.demo) || b.updatedAt - a.updatedAt);
    return sendJson(res, 200, { runs, startDemo: START_DEMO });
  }
  if (url.pathname === '/api/run') {
    // id는 목록에 있는 값과 정확히 일치할 때만 읽습니다 (다른 경로 접근 차단).
    const id = url.searchParams.get('id');
    const run = listRunDirs().find((r) => r.id === id);
    if (!run) return sendJson(res, 404, { error: 'not found' });
    return sendJson(res, 200, readRun(run));
  }
  if (url.pathname === '/api/live') {
    return sendJson(res, 200, readLive());
  }
  if (url.pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
    });
    res.write(`data: ${JSON.stringify({ type: 'hello' })}\n\n`);
    clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(ping);
      clients.delete(res);
    });
    return;
  }
  return serveStatic(req, res, url.pathname);
});

function openBrowser(url) {
  const cmd =
    process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

function listen(port, tries = 0) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && tries < 20) return listen(port + 1, tries + 1);
    console.error('서버를 시작하지 못했습니다:', e.message);
    process.exit(1);
  });
  server.listen(port, HOST, () => {
    const url = `http://${HOST}:${port}/${START_DEMO ? '?demo=1' : ''}`;
    console.log('');
    console.log('  🐾 동물 투자팀 회의실이 열렸습니다');
    console.log(`  👉 ${url}`);
    console.log(`  📂 결과 폴더: ${REPORTS_DIR}${fs.existsSync(REPORTS_DIR) ? '' : '  (아직 없음 — /stock 실행 후 생깁니다)'}`);
    console.log('  ⏹  종료: 이 창에서 Ctrl + C');
    console.log('');
    if (OPEN_BROWSER) openBrowser(url);
  });
}

lastSig = signature();
listen(START_PORT);
