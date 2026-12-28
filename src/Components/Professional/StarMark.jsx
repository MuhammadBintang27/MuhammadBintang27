import { STAR_INNER } from './ScrollRevealSection/starDive';

const point = (i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2;
  const d = i % 2 ? STAR_INNER : 1;
  return `${Math.cos(a) * d},${Math.sin(a) * d}`;
};
const FACETS = Array.from({ length: 10 }, (_, i) => `0,0 ${point(i)} ${point(i + 1)}`);

// The folded star as a still picture. Default golds match STAR_LIGHT and STAR_SHADE.
const StarMark = ({ light = '#EFE4C0', shade = '#BC8B40' }) => (
  <svg viewBox="-1 -1 2 2" className="h-full w-full" aria-hidden="true">
    {FACETS.map((points, i) => (
      <polygon key={points} points={points} fill={i % 2 ? light : shade} />
    ))}
  </svg>
);

export default StarMark;
