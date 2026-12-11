// 16x16 픽셀 동물 스프라이트 (직접 제작, MIT 라이선스로 자유롭게 수정·재배포 가능)
//
// 팔레트 키
//  .  투명        o  외곽선      a  머리 주색     d  몸 주색(기본 = a)
//  b  얼굴·배     e  눈          w  눈 흰자       n  코·부리
//  c  볼          k  포인트색(귀 안쪽, 줄무늬, 뿔 등)
//  f  발(기본 = o)    y  금색(왕관)    r  빨강(넥타이)
//
// 그림을 바꾸고 싶다면: characters.js에서 image 경로를 지정하면 PNG로 대체됩니다.

const BASE = [
  '................',
  '................',
  '....oooooooo....',
  '...oaaaaaaaao...',
  '..oaaaaaaaaaao..',
  '..oaaeaaaaeaao..',
  '..oaaeaaaaeaao..',
  '..oacabbbbacao..',
  '..oaaabnnbaaao..',
  '...oaabbbbaao...',
  '....oooooooo....',
  '....odbbbbdo....',
  '...oddbbbbddo...',
  '...oddbbbbddo...',
  '....oddoodo.....',
  '....fff..fff....',
];

const DEFAULT_PALETTE = {
  o: '#2a1f1a',
  e: '#1d1d1f',
  w: '#ffffff',
  n: '#4a2c2a',
  c: '#f29bab',
  f: '#2a1f1a',
};

function grid() {
  return BASE.map((r) => r.split(''));
}
function set(g, x, y, ch) {
  if (y >= 0 && y < 16 && x >= 0 && x < 16) g[y][x] = ch;
}
function pts(g, list, ch) {
  list.forEach(([x, y]) => set(g, x, y, ch));
}

// ---- 귀 모양 ----
function roundEars(g) {
  pts(g, [[2, 1], [3, 1], [4, 1], [11, 1], [12, 1], [13, 1]], 'o');
  pts(g, [[1, 2], [5, 2], [10, 2], [14, 2]], 'o');
  pts(g, [[2, 2], [4, 2], [11, 2], [13, 2]], 'a');
  pts(g, [[3, 2], [12, 2]], 'k');
}
function pointyEars(g) {
  pts(g, [[3, 0], [12, 0]], 'o');
  pts(g, [[2, 1], [4, 1], [11, 1], [13, 1]], 'o');
  pts(g, [[3, 1], [12, 1]], 'k');
  pts(g, [[2, 2], [13, 2]], 'o');
  pts(g, [[3, 2], [12, 2]], 'k');
  pts(g, [[4, 2], [11, 2]], 'a');
}
function longEars(g) {
  for (let y = 0; y <= 2; y++) {
    pts(g, [[3, y], [6, y], [9, y], [12, y]], 'o');
    pts(g, [[4, y], [10, y]], 'a');
    pts(g, [[5, y], [11, y]], 'k');
  }
  pts(g, [[4, 0], [5, 0], [10, 0], [11, 0]], 'o');
}
function tufts(g) {
  pts(g, [[3, 1], [12, 1]], 'o');
  pts(g, [[2, 2], [13, 2]], 'o');
  pts(g, [[3, 2], [12, 2]], 'k');
}

// ---- 얼굴 장식 ----
function bigEyes(g) {
  // 부엉이: 큰 눈 + 흰 테두리
  pts(g, [[4, 5], [6, 5], [9, 5], [11, 5], [4, 6], [6, 6], [9, 6], [11, 6]], 'w');
  pts(g, [[5, 4], [10, 4]], 'w');
  pts(g, [[5, 5], [10, 5], [5, 6], [10, 6]], 'e');
  pts(g, [[7, 7], [8, 7]], 'n');
  pts(g, [[7, 8], [8, 8]], 'n');
  pts(g, [[4, 7], [11, 7]], 'a');
}
function pandaPatches(g) {
  pts(g, [[4, 5], [6, 5], [4, 6], [6, 6], [9, 5], [11, 5], [9, 6], [11, 6], [5, 4], [10, 4]], 'k');
  pts(g, [[5, 5], [10, 5]], 'w');
}
function stripes(g) {
  pts(g, [[7, 3], [8, 3], [7, 4], [5, 3], [10, 3]], 'k');
  pts(g, [[3, 6], [12, 6], [3, 8], [12, 8]], 'k');
}
function horns(g) {
  // 황소 뿔: 머리 양옆에서 위로 휘어 올라감
  pts(g, [[2, 0], [13, 0]], 'k');
  pts(g, [[2, 1], [3, 1], [12, 1], [13, 1]], 'k');
  pts(g, [[3, 2], [12, 2]], 'k');
  pts(g, [[1, 0], [1, 1], [14, 0], [14, 1], [2, 2], [13, 2]], 'o');
  // 넓은 주둥이 + 콧구멍
  for (let x = 4; x <= 11; x++) set(g, x, 8, 'b');
  pts(g, [[6, 8], [9, 8]], 'n');
}

function spikes(g) {
  // 고슴도치 가시
  pts(g, [[3, 1], [5, 0], [7, 0], [9, 0], [11, 0], [12, 1]], 'k');
  pts(g, [[2, 2], [4, 1], [6, 1], [8, 1], [10, 1], [13, 2]], 'k');
  pts(g, [[1, 3], [14, 3], [1, 5], [14, 5], [0, 4], [15, 4]], 'k');
  pts(g, [[2, 3], [13, 3], [2, 4], [13, 4]], 'k');
  for (let x = 4; x <= 11; x++) set(g, x, 2, 'k');
  for (let x = 4; x <= 11; x++) set(g, x, 3, 'k');
}
function beak(g) {
  pts(g, [[7, 8], [8, 8]], 'n');
  pts(g, [[6, 8], [9, 8]], 'b');
}
function tie(g) {
  pts(g, [[7, 11], [8, 11]], 'r');
  pts(g, [[7, 12], [8, 12]], 'r');
  pts(g, [[7, 13], [8, 13]], 'r');
}
function crown(g) {
  pts(g, [[6, 0], [7, 0], [8, 0], [9, 0]], 'y');
  pts(g, [[6, 1], [7, 1], [8, 1], [9, 1]], 'y');
  pts(g, [[5, 0], [10, 0]], 'o');
}
function tail(g) {
  // 다람쥐 꼬리 (오른쪽)
  const t = [
    [13, 6], [14, 6], [12, 7], [13, 7], [14, 7], [15, 7], [12, 8], [13, 8], [14, 8], [15, 8],
    [13, 9], [14, 9], [15, 9], [13, 10], [14, 10], [12, 11], [13, 11], [12, 12], [13, 12],
  ];
  pts(g, t, 'k');
}
function shell(g) {
  // 거북 등껍질 (몸)
  for (let y = 11; y <= 13; y++) for (let x = 4; x <= 11; x++) if (g[y][x] !== 'o') set(g, x, y, 'd');
  pts(g, [[6, 12], [9, 12], [7, 11], [8, 13]], 'k');
}
function whiskers(g) {
  pts(g, [[1, 7], [14, 7], [1, 8], [14, 8]], 'o');
}
function penguinFace(g) {
  for (let y = 5; y <= 9; y++) for (let x = 4; x <= 11; x++) if (g[y][x] === 'a' || g[y][x] === 'c') set(g, x, y, 'b');
  pts(g, [[5, 5], [10, 5], [5, 6], [10, 6]], 'e');
  pts(g, [[7, 8], [8, 8]], 'n');
  pts(g, [[4, 7], [11, 7]], 'c');
}

// ---- 캐릭터 정의 ----
const DEFS = {
  bear: { palette: { a: '#8b5a2b', b: '#d9a066', k: '#5c3a1a' }, apply: [roundEars] },
  rabbit: { palette: { o: '#6d6460', a: '#f4efe9', b: '#ffffff', k: '#f5a3b5', d: '#e9e2da' }, apply: [longEars] },
  hedgehog: { palette: { a: '#e8c39e', b: '#f7e6cf', k: '#6b4a2f', d: '#8a6240' }, apply: [spikes] },
  owl: { palette: { a: '#9a6b3f', b: '#efdcb8', k: '#6e4a29', n: '#f0a030' }, apply: [tufts, bigEyes] },
  ox: { palette: { a: '#5a3a22', b: '#e7c9a9', k: '#f3e6c4', n: '#7a4a3a', d: '#4a2f1b' }, apply: [horns] },
  panda: { palette: { a: '#f7f7f7', b: '#ffffff', k: '#222222', d: '#222222', n: '#222222' }, apply: [roundEars, pandaPatches] },
  penguin: { palette: { a: '#2b2f3a', b: '#ffffff', d: '#2b2f3a', n: '#f0a030', f: '#f0a030' }, apply: [penguinFace, beak] },
  squirrel: { palette: { a: '#c8743a', b: '#f6dcbc', k: '#a85a28' }, apply: [pointyEars, tail] },
  tiger: { palette: { a: '#f0902a', b: '#ffffff', k: '#2a1f1a' }, apply: [pointyEars, stripes] },
  turtle: { palette: { a: '#8cc46a', b: '#d8efc2', d: '#7a5230', k: '#a7774a', c: '#f5b5a0' }, apply: [shell] },
  cat: { palette: { a: '#9aa3ad', b: '#ffffff', k: '#f5a3b5', d: '#8a929b' }, apply: [pointyEars, whiskers] },
  fox: { palette: { a: '#e8772e', b: '#ffffff', k: '#3a2a22', y: '#f4c430', r: '#c0392b', d: '#e8772e' }, apply: [pointyEars, crown, tie] },
};

export function getSprite(id) {
  const def = DEFS[id];
  if (!def) return null;
  const g = grid();
  def.apply.forEach((fn) => fn(g));
  const palette = { ...DEFAULT_PALETTE, ...def.palette };
  if (!palette.d) palette.d = palette.a;
  return { grid: g.map((r) => r.join('')), palette };
}

export const SPRITE_IDS = Object.keys(DEFS);
