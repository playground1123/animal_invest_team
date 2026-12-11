# 🐾 동물 투자팀 회의실 (office)

`/stock` 결과를 픽셀 동물들이 말풍선으로 보여주는 화면입니다.

- **AI를 호출하지 않습니다.** `reports/` 폴더의 결과 파일을 읽어서 보여주기만 하므로 API 키도, 구독 사용량도 쓰지 않습니다.
- **내 PC에서만 열립니다.** 서버는 `127.0.0.1`에만 열리고, `reports/` 폴더만 읽습니다.
- **각자 방에서 일하다가 회의실로:** 평소엔 각자 방(차트룸, 라운지, 뉴스룸, 서재, 토론장, 트레이딩룸, 리스크룸, 사장실)에 있습니다. 결과가 나오면 대회의실로 걸어와서 말풍선으로 보고하고, 회의가 끝나면 각자 방으로 돌아갑니다.
- **"일하는 중" 표시:** Claude Code가 캐릭터(서브에이전트)를 부르는 순간, 그 친구 머리 위에 생각 풍선("차트 보는 중…")이 뜨고 책상에서 타이핑합니다. Claude Code 훅으로 동작합니다 (아래 참고).

## 실행

| 방법 | 명령 |
|---|---|
| Windows | 프로젝트 폴더의 `start-office.bat` 더블클릭 |
| Mac / Linux | `start-office.command` 더블클릭 (안 되면 터미널에서 `chmod +x start-office.command` 후 실행) |
| 직접 | `cd office` → `npm start` |
| 데모만 보기 | `cd office` → `npm run demo` |

- 필요: **Node.js 20 이상**
- 화면(dist)은 미리 빌드되어 있어서 처음 실행할 때 `npm install`이 필요 없습니다.
- 종료: 서버 창에서 `Ctrl + C`

## 사용법
1. 회의실을 켜 둡니다. (결과가 없으면 데모가 먼저 재생됩니다)
2. 다른 창에서 Claude Code를 실행하고 `/stock 엔비디아 --quick` 입력
3. **새 분석 자동 따라가기**가 켜져 있으면 새 분석으로 자동 전환되고, 파일이 생길 때마다 동물이 말합니다
4. 최종 결정 카드에서 **회의 끝내기**를 누르면 모두 각자 방으로 돌아갑니다
5. 캐릭터나 회의록 항목을 클릭하면 전체 내용을 볼 수 있습니다
6. 지난 분석은 상단 목록에서 골라 다시 재생할 수 있습니다

## "일하는 중" 표시 (Claude Code 훅)
Claude Code가 서브에이전트를 시작·종료할 때(`SubagentStart` / `SubagentStop`) `office/hook.js`가 `reports/.live/events.jsonl`에 한 줄씩 기록하고, 회의실이 그걸 읽어 표시합니다.

- 설정 위치: `.claude/settings.json`의 `hooks` (내용은 `office/hooks-settings.json`과 같습니다)
- AI 호출 없음, 작업을 막지 않음(비동기 실행), 동물 투자팀 12마리일 때만 동작
- **Node.js가 필요합니다.** Node 없이 Claude Code만 쓰신다면 `.claude/settings.json`에서 `hooks` 부분을 지워 주세요 (지우지 않으면 서브에이전트가 시작될 때마다 훅 오류 알림이 뜰 수 있습니다)
- 훅이 없어도 회의실은 동작합니다. 생각 풍선만 안 뜹니다
- **Codex(ChatGPT) 사용자:** 회의실은 그대로 쓸 수 있습니다. Codex는 이 훅을 지원하지 않아 생각 풍선만 나오지 않습니다

## 커스터마이징
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 방 배치·캐릭터 자리·생각 풍선 문구 | `src/characters.js` |
| 픽셀 그림 | `src/sprites.js` (16x16 문자 그림) |
| 직접 그린 PNG로 교체 | `public/characters/`에 넣고 `src/characters.js`에 `image: './characters/bear.png'` 추가 |
| 색·말풍선 모양 | `src/styles.css` |

`src/`를 고쳤다면 `npm run build`로 다시 빌드하세요. 개발 중에는 `npm start`(서버)와 `npm run dev`(화면)를 함께 켜면 바로바로 반영됩니다.

## 결과 파일 이름 규칙
화면은 파일 이름으로 캐릭터를 찾습니다. `/stock` 명령(`.claude/commands/stock.md`)이 이 규칙대로 저장합니다.

| 파일 | 캐릭터 |
|---|---|
| `01_analyst_chart-bear.md` 외 3개 | 🐻 🐰 🦔 🦉 |
| `02_debate_r<N>_bull.md` / `_bear.md` | 🐂 / 🐼 |
| `03_judge.md` | 🐧 |
| `04_trader.md` | 🐿️ |
| `05_risk_tiger.md` / `_turtle.md` / `_cat.md` | 🐯 / 🐢 / 🐱 |
| `06_final.md` | 🦊 |

말풍선에는 각 파일의 `한 줄 요약`(토론자는 `한 줄 결론`, 심판은 `승자`, 대장여우는 `결론`과 `결정 이유`) 줄이 표시됩니다.

## 데모 데이터
`demo/` 폴더의 결과는 **가상의 회사 "도토리전자(DEMO)"** 를 쓴 예시 데이터입니다. 실제 종목이나 수치가 아닙니다.

## 라이선스
MIT. 픽셀 그림도 이 프로젝트에서 직접 만든 것이라 자유롭게 수정·재배포할 수 있습니다.
