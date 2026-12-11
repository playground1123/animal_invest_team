import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Sprite from './Sprite.jsx';
import { CHARACTERS, ROOMS, STAGE_LABELS, TABLE } from './characters.js';

const SPEEDS = [0.5, 1, 1.5, 2];

function runLabel(r) {
  return `${r.ticker} · ${r.date}${r.demo ? ' (데모)' : ''}${r.hasFinal ? '' : ' · 진행 중'}`;
}

function talkTime(msg, speed) {
  const base = Math.min(6500, Math.max(2600, 1600 + (msg?.summary?.length || 0) * 38));
  return base / speed;
}

export default function App() {
  const [runs, setRuns] = useState([]);
  const [runId, setRunId] = useState(null);
  const [run, setRun] = useState(null);
  const [idx, setIdx] = useState(-1); // 현재 말하는 메시지 번호
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [live, setLive] = useState(false);
  const [follow, setFollow] = useState(true);
  const [modal, setModal] = useState(null);
  const [finalOpen, setFinalOpen] = useState(false);
  const [working, setWorking] = useState(new Set()); // 지금 일하는 중인 캐릭터 (Claude Code 훅)
  const [dismissed, setDismissed] = useState(false); // 회의 끝나고 각자 방으로 복귀
  const [walking, setWalking] = useState(new Set());
  const prevSeat = useRef({});
  const logRef = useRef(null);
  const runIdRef = useRef(null);
  runIdRef.current = runId;

  const messages = run?.messages || [];
  const current = idx >= 0 ? messages[idx] : null;
  const revealed = messages.slice(0, idx + 1);

  // ---------- 데이터 ----------
  const loadRuns = useCallback(async () => {
    const res = await fetch('./api/runs');
    const data = await res.json();
    setRuns(data.runs);
    return data;
  }, []);

  const loadLive = useCallback(async () => {
    try {
      const res = await fetch('./api/live');
      const data = await res.json();
      setWorking(new Set(data.working.map((w) => w.char)));
    } catch {
      /* 무시 */
    }
  }, []);

  const loadRun = useCallback(async (id, { reset }) => {
    const res = await fetch(`./api/run?id=${encodeURIComponent(id)}`);
    if (!res.ok) return;
    const data = await res.json();
    setRun(data);
    setDismissed(false);
    if (reset) {
      setIdx(-1);
      setFinalOpen(false);
      setPlaying(true);
    } else {
      // 새 발언이 추가되면 이어서 재생
      setPlaying(true);
    }
  }, []);

  // 첫 화면: 실제 결과가 있으면 최신 결과, 없으면 데모
  useEffect(() => {
    loadRuns().then((data) => {
      const wantDemo = data.startDemo || new URLSearchParams(location.search).has('demo');
      const real = data.runs.filter((r) => !r.demo);
      const demo = data.runs.find((r) => r.demo);
      const first = (!wantDemo && real[0]) || demo || real[0];
      if (first) setRunId(first.id);
    });
  }, [loadRuns]);

  useEffect(() => {
    if (runId) loadRun(runId, { reset: true });
  }, [runId, loadRun]);

  // 실시간: reports 폴더가 바뀌면 다시 읽기
  useEffect(() => {
    const es = new EventSource('./api/events');
    es.onopen = () => setLive(true);
    es.onerror = () => setLive(false);
    es.onmessage = async (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type !== 'changed') return;
      loadLive();
      const data = await loadRuns();
      const latestReal = data.runs.filter((r) => !r.demo).sort((a, b) => b.updatedAt - a.updatedAt)[0];
      if (follow && latestReal && latestReal.id !== runIdRef.current) {
        setRunId(latestReal.id); // 새 분석이 시작되면 그쪽으로 이동
      } else if (runIdRef.current) {
        loadRun(runIdRef.current, { reset: false });
      }
    };
    loadLive();
    return () => es.close();
  }, [follow, loadRuns, loadRun, loadLive]);

  // ---------- 재생 ----------
  useEffect(() => {
    if (!playing || !messages.length) return;
    if (idx >= messages.length - 1) {
      setPlaying(false);
      if (run?.final && messages[messages.length - 1]?.char === 'fox') {
        const t = setTimeout(() => setFinalOpen(true), talkTime(current, speed));
        return () => clearTimeout(t);
      }
      return;
    }
    const t = setTimeout(() => setIdx((i) => i + 1), idx < 0 ? 600 : talkTime(current, speed));
    return () => clearTimeout(t);
  }, [playing, idx, messages, speed, current, run]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [idx]);

  // ---------- 화면 상태 ----------
  const present = useMemo(() => new Set(revealed.map((m) => m.char)), [revealed]);
  const opinions = useMemo(() => {
    const o = {};
    revealed.forEach((m) => {
      if (m.opinion) o[m.char] = m.opinion;
    });
    return o;
  }, [revealed]);
  const selectedRun = runs.find((r) => r.id === runId);
  const showWorking = selectedRun && !selectedRun.demo;
  const atSeat = (id) => present.has(id) && !dismissed;

  // 자리가 바뀐 캐릭터는 1.4초 동안 걷는 동작
  const seatKey = Object.keys(CHARACTERS).map((id) => (atSeat(id) ? 1 : 0)).join('');
  useEffect(() => {
    const changed = Object.keys(CHARACTERS).filter((id) => prevSeat.current[id] !== undefined && prevSeat.current[id] !== atSeat(id));
    Object.keys(CHARACTERS).forEach((id) => (prevSeat.current[id] = atSeat(id)));
    if (!changed.length) return;
    setWalking((w) => new Set([...w, ...changed]));
    const t = setTimeout(() => setWalking((w) => new Set([...w].filter((id) => !changed.includes(id)))), 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seatKey]);

  const restart = () => {
    setFinalOpen(false);
    setDismissed(false);
    setIdx(-1);
    setPlaying(true);
  };
  const showAll = () => {
    setPlaying(false);
    setIdx(messages.length - 1);
    if (run?.final) setFinalOpen(true);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <Sprite id="fox" px={2} />
          <span>동물 투자팀 회의실</span>
        </div>
        <div className="top-controls">
          <select value={runId || ''} onChange={(e) => setRunId(e.target.value)} aria-label="분석 선택">
            {runs.length === 0 && <option value="">분석 결과 없음</option>}
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {runLabel(r)}
              </option>
            ))}
          </select>
          <label className="follow">
            <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} />새 분석 자동 따라가기
          </label>
          <span className={`live ${live ? 'on' : ''}`} title="reports 폴더 실시간 감시">
            ● {live ? 'LIVE' : '연결 끊김'}
          </span>
        </div>
      </header>

      <main className="layout">
        <section className="room-wrap">
          <div className="room">
            {ROOMS.map((r) => (
              <div
                key={r.id}
                className={`room-area ${r.floor === 'checker' ? 'checker' : ''}`}
                style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, background: r.floor === 'checker' ? undefined : r.floor }}
              >
                <span className="room-name">{r.name}</span>
              </div>
            ))}
            <div className="table" style={{ left: `${TABLE.x}%`, top: `${TABLE.y}%`, width: `${TABLE.w}%`, height: `${TABLE.h}%` }}>
              <span>
                {selectedRun ? selectedRun.ticker : '—'} · {dismissed ? '회의 끝 · 각자 방으로 복귀' : current ? STAGE_LABELS[current.stage] : '회의 준비 중'}
              </span>
            </div>
            {Object.entries(CHARACTERS).map(([id, c]) => (
              <div key={id} className="desk" style={{ left: `${c.home.x}%`, top: `${c.home.y + 6}%` }} />
            ))}
            {selectedRun?.demo && <div className="demo-badge">예시 데이터 · 가상 종목</div>}

            {Object.entries(CHARACTERS).map(([id, c]) => {
              const seated = atSeat(id);
              const pos = seated ? c.seat : c.home;
              const isTalking = current?.char === id && !finalOpen && !dismissed;
              const isWorking = showWorking && working.has(id) && !seated;
              const isWalking = walking.has(id);
              const below = pos.y < 30;
              const edge = pos.x > 80 ? 'edge-right' : pos.x < 20 ? 'edge-left' : '';
              return (
                <div
                  key={id}
                  className={`char ${seated ? 'seated' : 'home'} ${isTalking ? 'talking' : ''} ${isWorking ? 'working' : ''} ${isWalking ? 'walking' : ''}`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%`, '--s': c.size || 1 }}
                  onClick={() => {
                    const last = [...revealed].reverse().find((m) => m.char === id);
                    if (last) setModal(last);
                  }}
                >
                  {isTalking && (
                    <div className={`bubble ${below ? 'below' : ''} ${edge} ${isWalking ? 'delayed' : ''}`} key={current.id}>
                      {current.summary}
                    </div>
                  )}
                  {isWorking && !isTalking && (
                    <div className={`thought ${below ? 'below' : ''} ${edge}`}>
                      {c.work}
                      <span className="dots">
                        <i />
                        <i />
                        <i />
                      </span>
                    </div>
                  )}
                  <div className="sprite-box">
                    <Sprite id={id} px={3.5} />
                  </div>
                  <div className="nametag">
                    {c.name}
                    {opinions[id] && <span className={`op op-${opinions[id]}`}>{opinions[id]}</span>}
                  </div>
                </div>
              );
            })}

            {!runs.length && (
              <div className="empty">
                아직 분석 결과가 없어요.
                <br />
                Claude Code에서 <code>/stock 종목</code>을 실행하면 동물들이 출근합니다.
              </div>
            )}

            {finalOpen && run?.final && (
              <div className="final-card" role="dialog">
                <div className="final-head">
                  <Sprite id="fox" px={3} />
                  <div>
                    <div className="final-label">대장여우의 최종 결정</div>
                    <div className="final-decision">{run.final.decision || '결론 확인'}</div>
                    {run.final.confidence && <div className="final-conf">확신도: {run.final.confidence}</div>}
                  </div>
                </div>
                <p className="final-summary">{run.final.summary}</p>
                <p className="disclaimer">AI 에이전트의 연구·학습용 분석이며 투자 권유가 아닙니다.</p>
                <div className="final-actions">
                  <button onClick={() => setModal(messages[messages.length - 1])}>전체 내용 보기</button>
                  <button
                    onClick={() => {
                      setFinalOpen(false);
                      setDismissed(true);
                    }}
                  >
                    회의 끝내기
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="controls">
            <button onClick={restart} title="처음부터">⏮ 처음부터</button>
            <button onClick={() => setPlaying((p) => !p)} disabled={!messages.length}>
              {playing ? '⏸ 일시정지' : '▶ 재생'}
            </button>
            <button onClick={() => setIdx((i) => Math.min(i + 1, messages.length - 1))} disabled={idx >= messages.length - 1}>
              ⏭ 다음
            </button>
            <button onClick={showAll} disabled={!messages.length}>
              전체 보기
            </button>
            <span className="speed">
              속도
              {SPEEDS.map((s) => (
                <button key={s} className={s === speed ? 'active' : ''} onClick={() => setSpeed(s)}>
                  {s}x
                </button>
              ))}
            </span>
            <span className="progress">
              {Math.max(0, idx + 1)} / {messages.length}
            </span>
          </div>
        </section>

        <aside className="log" ref={logRef}>
          <div className="log-title">회의록</div>
          {revealed.length === 0 && <div className="log-empty">회의가 곧 시작됩니다…</div>}
          {revealed.map((m, i) => {
            const prev = revealed[i - 1];
            return (
              <React.Fragment key={m.id}>
                {(!prev || prev.stage !== m.stage) && <div className="log-stage">{STAGE_LABELS[m.stage]}</div>}
                <button className={`log-item ${m.id === current?.id ? 'now' : ''}`} onClick={() => setModal(m)}>
                  <Sprite id={m.char} px={2} />
                  <div>
                    <div className="log-name">
                      {CHARACTERS[m.char]?.name}
                      {m.opinion && <span className={`op op-${m.opinion}`}>{m.opinion}</span>}
                    </div>
                    <div className="log-text">{m.summary}</div>
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </aside>
      </main>

      <footer className="foot">
        AI 에이전트의 연구·학습용 분석 결과를 보여주는 화면입니다. 투자 권유가 아니며, 투자 판단과 책임은 본인에게 있습니다.
      </footer>

      {modal && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <Sprite id={modal.char} px={3} />
              <div>
                <div className="modal-name">{CHARACTERS[modal.char]?.name}</div>
                <div className="modal-role">
                  {CHARACTERS[modal.char]?.role} · {modal.file}
                </div>
              </div>
              <button className="close" onClick={() => setModal(null)} aria-label="닫기">
                ✕
              </button>
            </div>
            <div className="md">
              {/* skipHtml: 리포트 안의 HTML은 표시하지 않음 (웹에서 가져온 글이 섞여 있을 수 있어서) */}
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                skipHtml
                components={{ a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" /> }}
              >
                {modal.body}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
