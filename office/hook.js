// 🐾 Claude Code 훅 → 회의실 "일하는 중" 표시용 이벤트 기록
// SubagentStart / SubagentStop 이 일어날 때 reports/.live/events.jsonl 에 한 줄씩 남깁니다.
// - AI 호출 없음, 외부 패키지 없음
// - 어떤 오류가 나도 Claude Code 작업을 막지 않도록 항상 정상 종료합니다.
import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 400;

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(raw || '{}');
    const event = data.hook_event_name;
    if (event !== 'SubagentStart' && event !== 'SubagentStop') return;
    const root = process.env.CLAUDE_PROJECT_DIR || data.cwd || process.cwd();
    const dir = path.join(root, 'reports', '.live');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'events.jsonl');
    const line = JSON.stringify({
      t: Date.now(),
      event,
      agent: data.agent_type || data.subagent_type || '',
      id: data.agent_id || '',
      session: data.session_id || '',
    });
    fs.appendFileSync(file, line + '\n');
    // 파일이 너무 길어지면 최근 기록만 남김
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    if (lines.length > MAX_LINES) fs.writeFileSync(file, lines.slice(-MAX_LINES / 2).join('\n') + '\n');
  } catch {
    // 무시
  }
});
