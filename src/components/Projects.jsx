import { motion } from 'framer-motion';
import SectionHeading from './SectionHeading.jsx';
import TiltCard from './TiltCard.jsx';
import { projects, sideProjects } from '../data/portfolio.js';
import useMagnetic from '../hooks/useMagnetic.js';

export default function Projects() {
  return (
    <section id="projects" className="web-overlay">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          kicker="MISSIONS"
          title="PRODUCTION PROJECTS"
          accent="Four shipped products at Infraknit. End-to-end ownership: data model → backend → cross-platform agents → React console → installers."
        />

        <div className="grid md:grid-cols-2 gap-8 mt-12">
          {projects.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.65, delay: (i % 2) * 0.1 }}
            >
              <TiltCard
                glowColor={p.accent}
                className="relative overflow-hidden rounded-2xl border border-spider-red/20 bg-gradient-to-br from-spider-panel via-spider-black to-black p-8 h-full"
                maxTilt={6}
              >
                {/* Big translucent mission number */}
                <span
                  aria-hidden
                  className="absolute -top-2 right-3 heading-display text-[8rem] text-spider-red/10 leading-none select-none pointer-events-none"
                >
                  0{i + 1}
                </span>

                <div className="flex items-center gap-2 mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-spider-red/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-spider-red animate-pulse" />
                  MISSION {String(i + 1).padStart(2, '0')} · {p.subtitle}
                </div>

                <h3 className="heading-display text-3xl md:text-4xl text-white">
                  {p.title}
                </h3>

                <p className="mt-3 text-white/80">{p.summary}</p>

                <ul className="mt-5 space-y-2">
                  {p.bullets.map((b) => (
                    <li key={b} className="text-sm text-white/75 flex items-start gap-2">
                      <span className="text-spider-red mt-[3px]">▸</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {p.standards && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {p.standards.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-mono uppercase tracking-[0.2em] text-spider-red/90 border border-spider-red/40 rounded-full px-3 py-1"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2.5 py-1 rounded bg-spider-red/10 text-spider-red border border-spider-red/30"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </TiltCard>
            </motion.article>
          ))}
        </div>

        {/* Side projects strip */}
        <div className="mt-20">
          <h3 className="heading-display text-2xl text-white/80 mb-6">
            SIDE QUESTS <span className="text-spider-red">●</span>
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {sideProjects.map((s, i) => (
              <SideQuestTile key={s.title} s={s} i={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SideQuestTile({ s, i }) {
  const ref = useMagnetic({ range: 70, pull: 0.22 });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: i * 0.06 }}
      className="p-5 rounded-lg border border-spider-red/15 bg-spider-panel/60 hover:border-spider-red/50 transition"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-spider-red/80 mb-1">
        {s.where}
      </p>
      <p className="text-white font-semibold">{s.title}</p>
      <p className="mt-1 text-sm text-white/70">{s.line}</p>
    </motion.div>
  );
}
