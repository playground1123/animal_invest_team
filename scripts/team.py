"""🐾 동물 투자팀 멤버 소개 (AI 호출 없음)

사용법:  python scripts/team.py
.claude/agents/ 폴더의 캐릭터 파일을 읽어서 표로 보여줍니다.
"""
import pathlib
import re
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")  # Windows 콘솔 한글·이모지 깨짐 방지
except Exception:
    pass

ROOT = pathlib.Path(__file__).resolve().parent.parent
AGENTS = ROOT / ".claude" / "agents"

ORDER = [
    ("1 분석", "chart-bear"), ("1 분석", "rumor-rabbit"), ("1 분석", "news-hedgehog"), ("1 분석", "finance-owl"),
    ("2 토론", "bull-ox"), ("2 토론", "bear-panda"), ("3 판정", "judge-penguin"),
    ("4 매매", "trader-squirrel"),
    ("5 리스크", "risk-tiger"), ("5 리스크", "safe-turtle"), ("5 리스크", "neutral-cat"),
    ("6 결정", "boss-fox"),
]


def read_agent(name):
    path = AGENTS / f"{name}.md"
    if not path.exists():
        return None
    text = path.read_text(encoding="utf-8")
    desc = re.search(r"^description:\s*(.+)$", text, re.M)
    model = re.search(r"^model:\s*(.+)$", text, re.M)
    desc = desc.group(1).strip() if desc else ""
    # "🐻 차트곰 — 기술적 분석가. ..." → 캐릭터 / 역할
    m = re.match(r"(.+?)\s*[—-]\s*([^.。]+)", desc)
    character, role = (m.group(1), m.group(2)) if m else (name, desc)
    return character.strip(), role.strip(), (model.group(1).strip() if model else "-")


def main():
    print("🐾 동물 투자팀 멤버\n")
    print("| 단계 | 캐릭터 | 역할 | 모델 | 에이전트 |")
    print("|---|---|---|---|---|")
    for stage, name in ORDER:
        info = read_agent(name)
        if not info:
            print(f"| {stage} | (파일 없음) | | | {name} |")
            continue
        character, role, model = info
        print(f"| {stage} | {character} | {role} | {model} | `{name}` |")
    extra = sorted(p.stem for p in AGENTS.glob("*.md") if p.stem not in {n for _, n in ORDER})
    if extra:
        print("\n➕ 추가 멤버: " + ", ".join(extra))
    print("\n사용법: /stock <종목 또는 질문> [--quick] [--rounds N]")


if __name__ == "__main__":
    main()
