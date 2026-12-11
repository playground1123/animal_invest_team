import React, { useMemo } from 'react';
import { getSprite } from './sprites.js';
import { CHARACTERS } from './characters.js';

export default function Sprite({ id, px = 4 }) {
  const custom = CHARACTERS[id]?.image;
  const sprite = useMemo(() => getSprite(id), [id]);
  const size = 16 * px;
  if (custom) {
    return <img src={custom} width={size} height={size} alt={CHARACTERS[id].name} className="sprite-img" />;
  }
  if (!sprite) return null;
  const rects = [];
  sprite.grid.forEach((row, y) =>
    row.split('').forEach((ch, x) => {
      if (ch === '.') return;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={sprite.palette[ch] || '#f0f'} />);
    })
  );
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" role="img" aria-label={CHARACTERS[id]?.name}>
      {rects}
    </svg>
  );
}
