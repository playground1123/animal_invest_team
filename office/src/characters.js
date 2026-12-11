// 캐릭터와 방 설정
// - home: 평소 있는 자리(자기 방), seat: 회의할 때 앉는 자리 (단위: 화면 %)
// - work: 일하는 중일 때 생각 풍선에 뜨는 말
// - image: 직접 그린 PNG로 바꾸고 싶으면 public/characters/ 에 넣고 경로를 적으세요.
//          예) image: './characters/bear.png'  (비워두면 기본 픽셀 그림 사용)

export const ROOMS = [
  { id: 'chart',   name: '차트룸',      x: 0,  y: 0,  w: 25, h: 34, floor: '#dde7ef' },
  { id: 'lounge',  name: '소문 라운지', x: 25, y: 0,  w: 25, h: 34, floor: '#f5e3e9' },
  { id: 'news',    name: '뉴스룸',      x: 50, y: 0,  w: 25, h: 34, floor: '#eee8d3' },
  { id: 'library', name: '부엉이 서재', x: 75, y: 0,  w: 25, h: 34, floor: '#e6d8c2' },
  { id: 'debate',  name: '토론장',      x: 0,  y: 34, w: 30, h: 34, floor: '#e8dff2' },
  { id: 'meeting', name: '대회의실',    x: 30, y: 34, w: 70, h: 34, floor: 'checker' },
  { id: 'trading', name: '트레이딩룸',  x: 0,  y: 68, w: 30, h: 32, floor: '#dcefe1' },
  { id: 'risk',    name: '리스크룸',    x: 30, y: 68, w: 40, h: 32, floor: '#f3e2d2' },
  { id: 'boss',    name: '사장실',      x: 70, y: 68, w: 30, h: 32, floor: '#f3e5c0' },
];

// 대회의실 테이블 위치
export const TABLE = { x: 42, y: 46, w: 46, h: 10 };

export const CHARACTERS = {
  bear:     { name: '차트곰',         role: '기술적 분석',   home: { x: 12.5, y: 19 }, seat: { x: 47, y: 42 }, work: '차트 보는 중' },
  rabbit:   { name: '소문토끼',       role: '시장 심리',     home: { x: 37.5, y: 19 }, seat: { x: 56, y: 42 }, work: '커뮤니티 엿듣는 중' },
  fox:      { name: '대장여우',       role: '최종 결정',     home: { x: 85,   y: 84 }, seat: { x: 65.5, y: 42 }, work: '최종 결정 고민 중', size: 1.15 },
  hedgehog: { name: '뉴스고슴도치',   role: '뉴스·거시경제', home: { x: 62.5, y: 19 }, seat: { x: 75, y: 42 }, work: '뉴스 스크랩 중' },
  owl:      { name: '재무부엉이',     role: '펀더멘털',      home: { x: 87.5, y: 19 }, seat: { x: 84, y: 42 }, work: '재무제표 읽는 중' },
  ox:       { name: '강세소',         role: '강세 토론',     home: { x: 7,    y: 55 }, seat: { x: 36, y: 52 }, work: '반론 준비 중' },
  penguin:  { name: '심판펭귄',       role: '토론 판정',     home: { x: 15,   y: 45 }, seat: { x: 65.5, y: 62 }, work: '판정 고민 중' },
  panda:    { name: '약세판다',       role: '약세 토론',     home: { x: 23,   y: 55 }, seat: { x: 94, y: 52 }, work: '약점 찾는 중' },
  squirrel: { name: '트레이더다람쥐', role: '매매 계획',     home: { x: 15,   y: 85 }, seat: { x: 47, y: 62 }, work: '계획표 짜는 중' },
  tiger:    { name: '공격호랑이',     role: '공격적 리스크', home: { x: 40,   y: 85 }, seat: { x: 56, y: 62 }, work: '공격 각 재는 중' },
  turtle:   { name: '신중거북',       role: '보수적 리스크', home: { x: 50,   y: 85 }, seat: { x: 75, y: 62 }, work: '위험 점검 중' },
  cat:      { name: '중립고양이',     role: '중립 리스크',   home: { x: 60,   y: 85 }, seat: { x: 84, y: 62 }, work: '균형 잡는 중' },
};

export const STAGE_LABELS = {
  1: '① 분석가 회의',
  2: '② 강세 vs 약세 토론',
  3: '③ 심판 판정',
  4: '④ 매매 계획',
  5: '⑤ 리스크 토론',
  6: '⑥ 최종 결정',
};
