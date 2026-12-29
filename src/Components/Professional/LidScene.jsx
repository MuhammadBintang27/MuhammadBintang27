import { LID } from './ScrollRevealSection/starDive';

// A layer framed exactly like the hero image (cropped on phones, stretched from md
// up), with `star` standing where the logo on the laptop's lid is.
const LidScene = ({ star, children }) => (
  <div className="absolute left-1/2 top-[50vh] h-[max(100vh,56.28vw)] w-[max(100vw,177.68vh)] -translate-x-1/2 -translate-y-1/2 md:left-0 md:top-0 md:h-screen md:w-full md:translate-x-0 md:translate-y-0">
    {children}
    <div
      className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${LID.x * 100}%`, top: `${LID.y * 100}%`, height: `${LID.star * 200}%` }}
    >
      {star}
    </div>
  </div>
);

export default LidScene;
