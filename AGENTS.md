# 🐾 동물 투자팀 animal-invest-team (Codex / ChatGPT 구독용 안내)

TradingAgents(TauricResearch) 구조를 참고한 멀티 에이전트 주식 분석 프로젝트입니다.
이 파일은 **Codex CLI**(ChatGPT 계정 로그인)용 프로젝트 지침입니다. Claude Code용 지침은 `CLAUDE.md`입니다.

## 사용법
- 분석: `stock` 스킬 — 예) "stock 스킬로 엔비디아 지금 사도 돼?", "stock 스킬로 삼성전자 --quick"
- 멤버 목록: `team` 스킬
- 절차와 파일 이름 규칙은 `.agents/skills/stock/SKILL.md`를 따른다.

## 팀 구성
캐릭터 12마리는 `.codex/agents/*.toml` 커스텀 에이전트다 (chart_bear, rumor_rabbit, news_hedgehog, finance_owl, bull_ox, bear_panda, judge_penguin, trader_squirrel, risk_tiger, safe_turtle, neutral_cat, boss_fox).
- 이 TOML 파일들은 `.claude/agents/*.md`에서 자동 생성된다. 캐릭터를 고칠 때는 `.claude/agents/`를 고치고 `python scripts/sync_codex.py`를 실행한다.

## 규칙
- 모든 응답은 한국어로 한다.
- 파이썬은 `.venv`가 있으면 그 안의 파이썬을 쓴다 (Windows: `.venv\Scripts\python`, Mac/Linux: `.venv/bin/python`).
- 결과는 `reports/<날짜>_<티커>/`에 저장한다. 파일 이름 규칙은 회의실 화면(office/)이 캐릭터를 찾는 기준이라 반드시 지킨다.
- 연구·학습용이다. 실제 주문, 계좌 연동, 투자 권유를 하지 않는다.
- `reports/` 밖의 파일은 사용자가 요청할 때만 수정한다.
