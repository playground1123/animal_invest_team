# 🐾 동물 투자팀 (animal-invest-team): 설치 및 사용 가이드

![동물 투자팀: Claude 구독으로 만든 AI 주식 동물 투자팀, 12마리 캐릭터](./docs/images/p1-01-thumbnail.png)

TradingAgents의 역할 분담과 토론 구조를 **Claude Code 서브에이전트**로 옮긴 프로젝트입니다.
**API 키 없이 Claude 구독(Pro/Max)** 으로 돌아갑니다. **ChatGPT 유료 구독자는 Codex CLI로** 같은 팀을 쓸 수 있습니다 ([아래 안내](#-chatgpt-구독자-codex-cli)).

> ⚠️ 연구·학습용입니다. 투자 권유가 아니며, 실제 주문은 하지 않습니다.

---

## 1. 동작 구조

```
/stock 엔비디아 사도 돼?
        │
        ▼
🎙️ 사회자 (Claude Code 메인 세션)
        │
 ① 분석가 팀 (병렬)    🐻 차트곰 · 🐰 소문토끼 · 🦔 뉴스고슴도치 · 🦉 재무부엉이
        │
 ② 강세 vs 약세 토론    🐂 강세소  ⇄  🐼 약세판다   →  🐧 심판펭귄 판정
        │
 ③ 매매 계획            🐿️ 트레이더다람쥐
        │
 ④ 리스크 토론          🐯 공격호랑이 · 🐢 신중거북 · 🐱 중립고양이
        │
 ⑤ 최종 결정            🦊 대장여우  →  reports/<날짜>_<티커>/REPORT.md
```

| TradingAgents | 동물 투자팀 |
|---|---|
| LangGraph로 에이전트 연결 | Claude Code 서브에이전트 + `/stock` 명령 |
| LLM API 키 필요 (사용할 때마다 과금) | **Claude 구독 사용량에서 차감** |
| Alpha Vantage 등 데이터 API | yfinance (무료, 키 없음) + 웹 검색 |
| 영어 CLI | 한국어 + 캐릭터 말투 |

---

## 2. 준비물
- **Claude Pro 또는 Max 구독**
- **Claude Code**: https://code.claude.com/docs 에서 설치
- **Python 3.10 이상** (시세·재무 데이터 수집용)
- (선택) **Node.js 20 이상** (동물 회의실 화면용)

## 3. 설치

```bash
# 1) 압축을 원하는 위치에 풉니다 (예: ~/projects/animal-invest-team)
cd ~/projects/animal-invest-team

# 2) 데이터 패키지 설치 (가상환경 권장)
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 3) 데이터 수집이 되는지 확인
python scripts/fetch_data.py NVDA
python scripts/fetch_data.py 005930.KS
```

## 4. 구독으로 로그인
```bash
claude            # 이 폴더에서 Claude Code 실행
/login            # "Claude account with subscription" 선택
```
- ⚠️ 환경변수에 `ANTHROPIC_API_KEY`가 있으면 구독 대신 API로 과금될 수 있습니다. 꼭 지워 주세요.
  - macOS / Linux: `unset ANTHROPIC_API_KEY`
  - Windows (PowerShell): `Remove-Item Env:ANTHROPIC_API_KEY`
- `/status`로 로그인 방식이 구독(Claude Pro/Max)인지 확인할 수 있습니다.

## 5. 사용법
Claude Code 안에서 이렇게 입력합니다.

```
/stock 엔비디아 지금 사도 돼?
/stock 삼성전자 --quick
/stock TSLA --rounds 2
/team                         # 동물 친구들 목록 보기
```

- 결과는 `reports/2026-12-04_NVDA/REPORT.md` 같은 경로에 저장됩니다.
- 단계별 원본 파일(01~06)도 같은 폴더에 남아서, 캐릭터별 발언을 따로 볼 수 있습니다.

## 6. 구독 사용량 아끼기
| 모드 | 호출 수 (대략) | 언제 쓰나 |
|---|---|---|
| `--quick` | 에이전트 7회 | 가볍게 한번 볼 때 |
| 기본 | 에이전트 12회 | 일반 분석 |
| `--rounds 2~3` | 14~16회 | 중요한 결정 전에 깊게 |

- 분석가와 토론자는 `sonnet`, 대장여우만 `opus`로 설정되어 있습니다. `.claude/agents/*.md` 파일의 `model:` 값을 바꿔 조절할 수 있습니다.
- Claude Code를 띄워 놓고 대화하는 방식으로 쓰세요. `claude -p` 같은 비대화형 자동 실행은 구독 내에서도 별도 크레딧에서 차감될 수 있습니다.

## 7. 폴더 구조
```
animal-invest-team/
├── CLAUDE.md                 # 프로젝트 규칙 (Claude Code가 자동으로 읽음)
├── AGENTS.md                 # 프로젝트 규칙 (Codex용)
├── .codex/                   # Codex 설정 + 캐릭터 TOML (자동 생성)
├── .agents/skills/           # Codex용 stock · team 스킬
├── README.md                 # 이 문서
├── requirements.txt
├── .claude/
│   ├── settings.json         # 데이터 스크립트, 웹 검색, reports 쓰기 자동 허용
│   ├── commands/stock.md     # /stock 토론 진행 순서
│   └── agents/               # 12개 캐릭터 정의
│       ├── chart-bear.md     🐻   ├── bull-ox.md        🐂
│       ├── rumor-rabbit.md   🐰   ├── bear-panda.md     🐼
│       ├── news-hedgehog.md  🦔   ├── judge-penguin.md  🐧
│       ├── finance-owl.md    🦉   ├── trader-squirrel.md 🐿️
│       ├── risk-tiger.md     🐯   ├── safe-turtle.md    🐢
│       ├── neutral-cat.md    🐱   └── boss-fox.md       🦊
├── scripts/fetch_data.py     # yfinance 시세 · 기술 지표 · 재무 데이터
├── scripts/sync_codex.py     # Claude 캐릭터 → Codex 캐릭터 변환
├── office/                   # 🎬 동물 회의실 화면 (선택)
├── start-office.bat / .command  # 회의실 실행
└── reports/                  # 분석 결과 저장
```

## 8. 커스터마이징 팁
- **캐릭터 바꾸기**: `.claude/agents/*.md`의 이름, 말투, 이모지를 고치면 됩니다.
- **투자 대가 추가**: `buffett-elephant.md` 같은 파일을 만들고(예: 가치투자 관점), `stock.md` 1단계에 추가합니다. AI Hedge Fund 방식을 섞는 셈입니다.
- **한국 주식 데이터 강화**: `pykrx`를 설치하고 `fetch_data.py`에 수급(외국인·기관) 데이터를 추가할 수 있습니다.
- **나중에 UI 붙이기**: `reports/*/0X_*.md` 파일을 React 화면에서 읽어 말풍선으로 보여주면 됩니다.

## 9. 문제 해결
| 증상 | 해결 |
|---|---|
| `/stock`, `/team`이 안 보임 | 이 폴더에서 `claude`를 실행했는지 확인 |
| 시세 수집 실패 | `pip install -U yfinance`. 그래도 안 되면 에이전트가 웹 검색으로 대신 찾음 |
| 한국 종목 인식 안 됨 | `005930.KS`(코스피) / `xxxxxx.KQ`(코스닥) 형식으로 입력 |
| 사용량 한도 도달 | `--quick`을 쓰거나 `model:`을 더 가벼운 모델로 변경 |

---


---

## 🤖 ChatGPT 구독자 (Codex CLI)

Claude 대신 **ChatGPT 유료 요금제**로도 동물 투자팀을 쓸 수 있습니다. OpenAI의 Codex CLI가 ChatGPT 계정 로그인을 공식 지원하기 때문에 API 키가 필요 없습니다.

| | Claude Code | Codex CLI |
|---|---|---|
| 로그인 | Claude Pro/Max | ChatGPT 유료 요금제 |
| 프로젝트 지침 | `CLAUDE.md` | `AGENTS.md` |
| 동물 12마리 | `.claude/agents/*.md` (원본) | `.codex/agents/*.toml` (자동 생성) |
| 분석 | `/stock 엔비디아` | `stock` 스킬 — "stock 스킬로 엔비디아 분석해줘" |
| 멤버 목록 | `/team` | `team` 스킬 |
| 회의실 화면 | ✅ | ✅ 같은 화면 |
| "일하는 중" 생각 풍선 | ✅ (훅) | ❌ 미지원 — 결과가 나오면 걸어와서 말하는 건 동일 |

### 시작하기
```bash
npm install -g @openai/codex      # Codex CLI 설치 (Node.js 필요)
cd animal-invest-team
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
codex                             # ChatGPT 계정으로 로그인 → 이 폴더를 "신뢰(trust)"로 선택
```
그다음 Codex에 이렇게 입력합니다.
```
stock 스킬로 엔비디아 지금 사도 돼?
stock 스킬로 삼성전자 --quick
```

### 알아둘 점
- **프로젝트 신뢰 필수:** Codex는 신뢰한 프로젝트에서만 `.codex/` 설정(캐릭터, 웹 검색, 네트워크 허용)을 읽습니다.
- **API 키 주의:** `OPENAI_API_KEY`로 로그인하면 구독이 아니라 API로 과금됩니다. ChatGPT 계정 로그인을 쓰세요. 상태는 Codex에서 `/status`로 확인합니다.
- **캐릭터 수정:** `.claude/agents/`를 고친 뒤 `python scripts/sync_codex.py`를 실행하면 Codex용 파일이 다시 만들어집니다.
- **설정 확인:** `.codex/config.toml`은 실시간 웹 검색(`web_search = "live"`)과 시세 수집용 네트워크 접근을 켭니다. Codex 버전에 따라 설정 이름이 바뀔 수 있으니 동작이 이상하면 공식 문서(learn.chatgpt.com / developers.openai.com/codex)를 확인하세요.
- Codex 버전은 Codex 사용량 한도 안에서 동작하며, 모델은 Codex 기본 모델을 따릅니다.

## 🎬 동물 회의실 화면 (선택)

`/stock` 결과를 **픽셀 동물들이 말풍선으로 토론하는 화면**으로 볼 수 있습니다.
AI를 호출하지 않아서 사용량이 들지 않고, 내 PC에서만 열립니다.

![동물 회의실: 강세소와 약세판다가 대회의실에서 토론하는 장면](./docs/images/p2-05-office-debate.png)

![동물 회의실: 대장여우가 최종 결정을 발표하는 장면](./docs/images/p2-06-office-final.png)

> 위 화면은 가상 종목(도토리전자)으로 만든 데모 예시이며, 실제 종목 분석 결과가 아닙니다.

1. `start-office.bat`(Windows) 또는 `start-office.command`(Mac) 더블클릭 → 브라우저가 열림
2. 다른 창에서 Claude Code로 `/stock 엔비디아 --quick` 실행
3. 결과 파일이 생길 때마다 동물이 등장해서 말합니다

- 필요: Node.js 20 이상
- 결과가 없으면 데모(가상 종목)가 먼저 재생됩니다
- 자세한 내용: [office/README.md](./office/README.md)


## 10. 참고 및 출처 (Credits)
이 프로젝트는 아래 오픈소스 연구의 **역할 분담·토론 구조를 참고해 새로 작성**한 것입니다. 원본 코드는 포함되어 있지 않습니다.

- **TradingAgents: Multi-Agents LLM Financial Trading Framework**
  Yijia Xiao, Edward Sun, Di Luo, Wei Wang. arXiv:2412.20138
  https://github.com/TauricResearch/TradingAgents (Apache License 2.0)
- 데이터: [yfinance](https://github.com/ranaroussi/yfinance) (Yahoo Finance 공개 데이터)
- 이 프로젝트는 TradingAgents 팀과 관련이 없는 비공식 개인 프로젝트입니다.

## 11. 라이선스 및 면책
- 라이선스: [MIT](./LICENSE)
- 이 프로젝트의 결과는 AI가 생성한 **연구·학습용 분석**입니다. 특정 금융투자상품의 매수·매도를 권유하지 않습니다.
- AI는 틀린 정보나 오래된 데이터를 근거로 판단할 수 있습니다. 투자 판단과 그 결과에 대한 책임은 사용자 본인에게 있습니다.
- 실제 주문이나 계좌 연동 기능은 없으며, 추가하지 않기를 권합니다.
