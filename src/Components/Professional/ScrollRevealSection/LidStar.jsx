import { forwardRef } from 'react';
import { STAR_HALO, STAR_LIGHT, STAR_SHADE } from './starDive';

// The star on the laptop lid: its halo, then the star itself as a lit shape with
// shaded facets on top. starDive.js places and grows them.
const LidStar = forwardRef(function LidStar(_, ref) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-[21]" aria-hidden="true">
      <div className="absolute left-0 top-0 h-px w-px">
        <div className="absolute -left-[100px] -top-[100px] h-[200px] w-[200px]" style={{ background: STAR_HALO }} />
      </div>
      <div className="absolute inset-0 will-change-transform">
        <div className="absolute inset-0" style={{ background: STAR_LIGHT }} />
        <div className="absolute inset-0" style={{ background: STAR_SHADE }} />
      </div>
    </div>
  );
});

export default LidStar;
