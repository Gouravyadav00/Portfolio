import { motion } from 'framer-motion';
import SectionHeading from './SectionHeading.jsx';
import { experience } from '../data/portfolio.js';

export default function Experience() {
  return (
    <section id="experience" className="web-overlay">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          kicker="MISSION LOG"
          title="EXPERIENCE TIMELINE"
          accent="Two stops on the path so far — production work, real users, real consequences."
        />

        <div className="relative mt-16">
          {/* Vertical web-line */}
          <span
            aria-hidden
            className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-spider-red via-spider-deep to-transparent"
          />

          <div className="space-y-16">
            {experience.map((job, i) => (
              <TimelineEntry key={job.company} job={job} side={i % 2 === 0 ? 'left' : 'right'} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineEntry({ job, side, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
      className={`relative grid md:grid-cols-2 gap-6 items-start`}
    >
      {/* Node dot */}
      <span
        aria-hidden
        className="absolute left-3 md:left-1/2 top-2 -translate-x-1/2 w-4 h-4 rounded-full bg-spider-red shadow-red-glow"
      >
        <span className="absolute inset-0 rounded-full bg-spider-red animate-ping opacity-60" />
      </span>

      <div className={`pl-10 md:pl-0 ${side === 'left' ? 'md:pr-12 md:text-right' : 'md:col-start-2 md:pl-12'}`}>
        <p className="font-mono text-xs tracking-[0.3em] uppercase text-spider-red/80 mb-2">
          {job.badge} · {job.period}
        </p>
        <h3 className="heading-display text-3xl md:text-4xl text-white">
          {job.company}
        </h3>
        <p className="text-white/60 text-sm">{job.location}</p>
        <p className="mt-3 text-spider-red font-semibold">{job.role}</p>
        <p className="mt-4 text-white/75 leading-relaxed">{job.description}</p>
        <ul className={`mt-5 space-y-2 ${side === 'left' ? 'md:ml-auto' : ''}`}>
          {job.highlights.map((h) => (
            <li key={h} className={`text-sm text-white/80 flex items-start gap-2 ${side === 'left' ? 'md:flex-row-reverse md:text-right' : ''}`}>
              <span className="text-spider-red mt-1">●</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
