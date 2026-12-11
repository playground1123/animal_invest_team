"""Claude Code 캐릭터 설정 → Codex(ChatGPT) 캐릭터 설정 자동 변환 (AI 호출 없음)

사용법:  python scripts/sync_codex.py

- 원본: .claude/agents/*.md   (동물 12마리는 여기서만 고치세요)
- 결과: .codex/agents/*.toml  (Codex CLI가 읽는 형식, 직접 고치지 마세요)

캐릭터 말투나 역할을 바꿨다면 이 스크립트를 한 번 실행하면 양쪽이 맞춰집니다.
"""
import pathlib
import re
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / ".claude" / "agents"
DST = ROOT / ".codex" / "agents"

# Claude Code 도구 이름을 Codex에서 알아듣게 안내
PREFACE = """[Codex 실행 안내]
- 이 지침의 WebSearch / WebFetch 는 Codex의 웹 검색으로, Bash 는 셸 명령 실행으로 대응한다.
- 파이썬은 프로젝트에 .venv 가 있으면 그 안의 파이썬을 쓴다.
  (Windows: .venv\\Scripts\\python, Mac/Linux: .venv/bin/python, 없으면 python 또는 python3)
- 메인(사회자)이 저장 경로를 주면, 결과를 아래 출력 형식 그대로 그 파일(reports/ 아래)에 직접 저장한다.
  그 외의 파일은 만들거나 고치지 않는다. 메인에게는 저장한 경로와 `한 줄 요약`(또는 한 줄 결론·승자·결론)만 돌려준다.

"""

# 생각을 많이 해야 하는 역할만 추론 강도를 높임 (모델은 Codex 기본값을 따름)
EFFORT = {"boss-fox": "high", "judge-penguin": "high"}


def parse(md: str):
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", md, re.S)
    if not m:
        return None
    front, body = m.group(1), m.group(2).strip()
    meta = {}
    for line in front.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, body


def toml_str(s: str) -> str:
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def main():
    DST.mkdir(parents=True, exist_ok=True)
    count = 0
    for src in sorted(SRC.glob("*.md")):
        parsed = parse(src.read_text(encoding="utf-8"))
        if not parsed:
            print(f"건너뜀 (형식 오류): {src.name}")
            continue
        meta, body = parsed
        name = meta.get("name", src.stem)
        codex_name = name.replace("-", "_")  # Codex 이름은 밑줄 사용 (chart-bear → chart_bear)
        instructions = PREFACE + body
        if "'''" in instructions:
            instructions = instructions.replace("'''", "’’’")
        lines = [
            "# 자동 생성 파일입니다. 직접 고치지 말고 .claude/agents/ 를 고친 뒤 python scripts/sync_codex.py 를 실행하세요.",
            f"name = {toml_str(codex_name)}",
            f"description = {toml_str(meta.get('description', ''))}",
        ]
        if name in EFFORT:
            lines.append(f'model_reasoning_effort = "{EFFORT[name]}"')
        lines.append("developer_instructions = '''")
        lines.append(instructions)
        lines.append("'''")
        (DST / f"{codex_name}.toml").write_text("\n".join(lines) + "\n", encoding="utf-8")
        count += 1
    print(f"🐾 Codex 캐릭터 {count}마리 생성 완료 → {DST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
