import { PROFILE } from '../../../data/profileData';
import { playNote } from '../../Elements/sound';

const NAME = PROFILE.shortName.toUpperCase();

// Every letter is a marimba bar: semitones above C, in tune with the music
const STEPS = [0, 2, 4, 7, 9, 12, 14];

const SOLID = 'text-[#E5301E] [-webkit-text-stroke:10px_#FFFDF8] drop-shadow-[5px_5px_0_rgba(36,26,18,0.16)] lg:[-webkit-text-stroke:34px_#FFFDF8] lg:drop-shadow-[12px_12px_0_rgba(36,26,18,0.16)]';

// Wordmark: natural tight kerning, sized via vw. `hidden` keeps a copy from
// screen readers.
const HeroName = ({ hidden = false }) => {
  const Tag = hidden ? 'div' : 'h1';
  return (
    <Tag
      aria-label={hidden ? undefined : NAME}
      aria-hidden={hidden || undefined}
      className={`relative z-10 flex items-baseline whitespace-nowrap font-mouse uppercase leading-[0.92] text-[36vw] [paint-order:stroke_fill] lg:text-[clamp(4.4rem,35vw,60rem)] ${SOLID}`}
    >
      {NAME.split('').map((char, i) => (
        <span key={i} onPointerEnter={hidden ? undefined : () => playNote(STEPS[i % STEPS.length])} className="inline-block">
          {char}
        </span>
      ))}
    </Tag>
  );
};

export default HeroName;
