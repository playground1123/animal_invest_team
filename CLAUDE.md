# 🐾 동물 투자팀 animal-invest-team (Claude Code 멀티 에이전트 주식 분석)

TradingAgents(TauricResearch) 구조를 참고해, Claude Code 서브에이전트로 만든 주식 토론 프로젝트입니다.
API 키 없이 Claude 구독(Claude Code)으로 동작합니다.

## 사용법
- `/stock <종목 또는 질문>` — 전체 토론 (예: `/stock 엔비디아 지금 사도 돼?`)
- `/stock <종목> --quick` — 빠른 버전 (사용량 절약)
- `/stock <종목> --rounds 2` — 강세/약세 토론 2라운드

## 팀 구성
| 단계 | 캐릭터 | 에이전트 | TradingAgents 대응 |
|---|---|---|---|
| 분석 | 🐻 차트곰 | chart-bear | Market(Technical) Analyst |
| 분석 | 🐰 소문토끼 | rumor-rabbit | Social Media(Sentiment) Analyst |
| 분석 | 🦔 뉴스고슴도치 | news-hedgehog | News Analyst |
| 분석 | 🦉 재무부엉이 | finance-owl | Fundamentals Analyst |
| 토론 | 🐂 강세소 | bull-ox | Bull Researcher |
| 토론 | 🐼 약세판다 | bear-panda | Bear Researcher |
| 판정 | 🐧 심판펭귄 | judge-penguin | Research Manager |
| 매매 | 🐿️ 트레이더다람쥐 | trader-squirrel | Trader |
| 리스크 | 🐯 공격호랑이 | risk-tiger | Aggressive Risk Debator |
| 리스크 | 🐢 신중거북 | safe-turtle | Conservative Risk Debator |
| 리스크 | 🐱 중립고양이 | neutral-cat | Neutral Risk Debator |
| 결정 | 🦊 대장여우 | boss-fox | Portfolio Manager |

## 규칙
- 모든 응답은 한국어로 합니다.
- 결과는 `reports/<날짜>_<티커>/` 에 저장합니다.
- 연구·학습용입니다. 실제 주문, 계좌 연동, 투자 권유를 하지 않습니다.

## 파이썬 실행 (.venv)
- 데이터 스크립트는 시스템 `python`이 아니라 프로젝트 가상환경 `.venv`의 파이썬으로 실행합니다. (yfinance, pandas는 `.venv`에만 설치돼 있음)
- Windows: `.venv/Scripts/python.exe scripts/fetch_data.py <티커> [--technicals|--fundamentals]`
- macOS/Linux: `.venv/bin/python scripts/fetch_data.py <티커> [--technicals|--fundamentals]`
- 에이전트 정의(`.claude/agents/*.md`)에 `python scripts/fetch_data.py ...`로 적혀 있어도 위 경로의 파이썬으로 바꿔 실행합니다.
- 한글 출력이 깨지면 `PYTHONIOENCODING=utf-8`을 앞에 붙입니다.
