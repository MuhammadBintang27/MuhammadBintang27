import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { PROJECTS } from '../../../data/projectsData';

const card = {
  out: { opacity: 0, y: 40, rotate: 0 },
  in: (side) => ({ opacity: 1, y: 0, rotate: side, transition: { type: 'spring', stiffness: 180, damping: 16 } }),
};
// Never hidden, so the logo shows even if the animation does not run.
const logo = {
  out: { scale: 0.7, rotate: 0 },
  in: (side) => ({ scale: 1, rotate: side * 5, transition: { type: 'spring', stiffness: 260, damping: 11, delay: 0.15 } }),
};

const drip = {
  out: { scaleY: 0.35 },
  in: { scaleY: 1, transition: { duration: 1.1, delay: 0.25, ease: [0.3, 0, 0.2, 1] } },
};
// The head's melting edge: wide uneven lobes, like the marquee's
const DRIPS =
  'M0,0V26C28,26 28,38 58,38C92,38 92,9 126,9C156,9 156,27 186,27C216,27 216,11 246,11C282,11 282,48 316,48C350,48 350,14 378,14C390,14 390,20 400,20V0Z';

// One job: a die-cut sticker card. A red head with a dripping edge carries the name,
// and the logo plate sticks out over the outer top corner.
const Phase = ({ item, index }) => {
  const side = index % 2 ? 1 : -1;
  return (
    <motion.article
      initial="out"
      whileInView="in"
      viewport={{ once: true, amount: 0.3 }}
      variants={card}
      custom={side}
      className="rounded-[2.25rem] bg-[#FFFDF8] p-2 text-[#241A12] shadow-[6px_9px_0_rgba(36,26,18,0.16)]"
    >
      <div className="flow-root rounded-t-[1.8rem] bg-[#E5301E] px-4 pb-2 sm:px-6">
        <div className={`flex flex-wrap items-end justify-between gap-x-4 gap-y-3 ${index % 2 ? 'flex-row-reverse' : ''}`}>
          <motion.div
            variants={logo}
            custom={side}
            whileHover={{ rotate: 0, scale: 1.06 }}
            className="-mt-12 rounded-3xl bg-[#FFFDF8] p-3 shadow-[4px_6px_0_rgba(36,26,18,0.22)] lg:p-4"
          >
            <img src={item.logo} alt="" className="h-20 w-32 object-contain lg:h-24 lg:w-36" />
          </motion.div>
          <p className="rounded-full bg-[#F0A716] px-3.5 py-1.5 text-xs font-bold sm:text-sm">
            {item.period} · {item.location}
          </p>
        </div>
        <h3 className="mt-4 font-mouse text-[clamp(2.5rem,12vw,5rem)] uppercase leading-[0.92] text-[#FFFDF8] lg:text-[clamp(3rem,4.4vw,5rem)]">{item.org}</h3>
      </div>
      {/* Mirrored on every other card, so neighbours do not drip alike */}
      <svg aria-hidden="true" viewBox="0 0 400 48" preserveAspectRatio="none" className={`-mt-px block h-11 w-full overflow-visible ${index % 2 ? '-scale-x-100' : ''}`} fill="#E5301E">
        <motion.path variants={drip} style={{ originY: 0 }} d={DRIPS} />
      </svg>
      <div className="px-4 pb-5 pt-1 sm:px-6">
        <p className="text-lg font-extrabold text-[#8F1A12] sm:text-xl">{item.role}</p>
        <p className="mt-2 max-w-[56ch] font-medium leading-relaxed">{item.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-[#F2E1C4] px-3 py-1 text-xs font-bold sm:text-sm">
              {tag}
            </li>
          ))}
        </ul>
        {item.projects.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3">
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
      </div>
    </motion.article>
  );
};

export default Phase;
