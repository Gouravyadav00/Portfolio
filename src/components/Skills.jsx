import { motion } from 'framer-motion';
import SectionHeading from './SectionHeading.jsx';
import TiltCard from './TiltCard.jsx';
import { skillGroups } from '../data/portfolio.js';

export default function Skills() {
  return (
    <section id="skills" className="web-overlay">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          kicker="ARSENAL"
          title="THE KRRISH-TECH STACK"
          accent="Tools, frameworks and weapons of choice — battle-tested across defence, telecom and enterprise IT."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {skillGroups.map((group, i) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: i * 0.08 }}
            >
              <TiltCard className="h-full p-7 rounded-xl bg-gradient-to-br from-spider-panel via-spider-black to-black border border-spider-red/20">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-3xl text-spider-red">{group.icon}</span>
                  <h3 className="heading-display text-2xl text-white">
                    {group.title}
                  </h3>
                </div>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-white/80 flex items-start gap-2"
                    >
                      <span className="text-spider-red mt-[2px]">▸</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </motion.div>
          ))}
        </div>

        {/* Marquee of language/tool keywords */}
        <div className="mt-16 overflow-hidden border-y border-spider-red/15 py-6">
          <div className="marquee">
            {[...marqueeWords, ...marqueeWords].map((w, i) => (
              <span
                key={i}
                className="heading-display text-3xl md:text-4xl text-white/30 hover:text-spider-red transition whitespace-nowrap"
              >
                {w} <span className="text-spider-red">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const marqueeWords = [
  'PYTHON', 'FASTAPI', 'REACT', 'TYPESCRIPT', 'PGVECTOR', 'POSTGRESQL',
  'XGBOOST', 'DOCKER', 'AWS', 'WAZUH', 'KEYCLOAK', 'SENTENCE-TRANSFORMERS',
  'EASYOCR', 'TAILWIND', 'VITE', 'THREE.JS',
];
