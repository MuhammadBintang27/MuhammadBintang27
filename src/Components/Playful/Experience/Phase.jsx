import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { PROJECTS } from '../../../data/projectsData';
import PaintCan from './PaintCan';

const text = {
  out: { opacity: 0, y: 26 },
  in: { opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.15, ease: 'easeOut' } },
};

// One job. Its parent plays the `out` / `in` variants. `stacked` is the phone layout: the can above the text.
const Phase = ({ item, index, color, stacked }) => {
  const flip = index % 2 === 1;
  const mirror = flip && !stacked; // text runs from the right, beside the can
  return (
    <article className={`flex text-[#241A12] ${stacked ? 'flex-col' : `items-center gap-[3.5vw] ${flip ? 'flex-row-reverse text-right' : ''}`}`}>
      <PaintCan
        logo={item.logo}
        name={item.org}
        color={color}
        tilt={flip ? 5 : -5}
        className={`shrink-0 ${stacked ? `mb-5 w-44 sm:w-56 ${flip ? 'self-end' : ''}` : 'w-[24vw] max-w-[340px]'}`}
      />
      <motion.div variants={text} className="min-w-0 flex-1">
        <p className="text-sm font-bold sm:text-base">
          {item.period} · {item.location}
        </p>
        <h3
          className={`mt-2 font-mouse uppercase leading-[0.92] text-[#E5301E] [-webkit-text-stroke:3px_#FFFDF8] [paint-order:stroke_fill] drop-shadow-[4px_5px_0_rgba(36,26,18,0.18)] ${
            stacked ? 'text-[clamp(2.8rem,14vw,6rem)]' : 'text-[clamp(3.6rem,6.6vw,7rem)]'
          }`}
        >
          {item.org}
        </h3>
        <p className="mt-2 text-lg font-extrabold text-[#8F1A12] sm:text-xl">{item.role}</p>
        <p className={`mt-3 max-w-[58ch] font-medium leading-relaxed ${mirror ? 'ml-auto' : ''}`}>{item.summary}</p>
        <p className="mt-3 text-sm font-bold">{item.tags.join(' · ')}</p>
        {item.projects.length > 0 && (
          <div className={`mt-4 flex flex-wrap gap-3 ${mirror ? 'justify-end' : ''}`}>
            {item.projects.map((slug) => (
              <Link
                key={slug}
                to={`/playful/projects/${slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E5301E] px-4 py-2 text-sm font-bold text-[#FFFDF8] transition-transform hover:-rotate-2 hover:scale-105"
              >
                {PROJECTS.find((p) => p.slug === slug).title}
                <FiArrowUpRight strokeWidth={2.5} />
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </article>
  );
};

export default Phase;
