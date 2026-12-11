#!/bin/bash
# 🐾 동물 투자팀 회의실 (Mac / Linux) — 더블클릭 또는 터미널에서 ./start-office.command
cd "$(dirname "$0")/office" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js 20 이상이 필요합니다. https://nodejs.org 에서 설치 후 다시 실행하세요."
  read -n 1 -s -r -p "아무 키나 누르면 닫힙니다"; exit 1
fi
if [ ! -f dist/index.html ]; then
  echo "처음 실행이라 화면을 준비합니다. 1~2분 걸릴 수 있어요..."
  npm install --no-audit --no-fund && npm run build
fi
node server.js --open "$@"
