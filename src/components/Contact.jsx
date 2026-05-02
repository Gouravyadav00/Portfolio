import { motion } from 'framer-motion';
import SectionHeading from './SectionHeading.jsx';
import { profile } from '../data/portfolio.js';
import useMagnetic from '../hooks/useMagnetic.js';

const channels = [
  { label: 'EMAIL', value: profile.contact.email, href: `mailto:${profile.contact.email}` },
  { label: 'LINKEDIN', value: 'linkedin.com/in/gourav-ydv', href: profile.contact.linkedin },
  { label: 'PHONE', value: profile.contact.phone, href: `tel:${profile.contact.phone.replace(/\s/g, '')}` },
];

export default function Contact() {
  return (
    <section id="contact" className="web-overlay">
      <div className="max-w-5xl mx-auto">
        <SectionHeading
          kicker="SIGNAL FLARE"
          title="LIGHT THE KRRISH FLARE"
          accent="Hiring, collaborating, or just want to nerd out about pgvector and Krrish-style cinematic UIs? Pick a channel below."
        />

        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {channels.map((c, i) => (
            <ChannelCard key={c.label} c={c} i={i} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-14 p-8 md:p-12 rounded-2xl border border-spider-red/25 bg-gradient-to-br from-spider-deep/40 via-spider-black to-black overflow-hidden relative"
        >
          <span
            aria-hidden
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-spider-red/40 blur-3xl"
          />
          <p className="font-mono text-xs tracking-[0.4em] text-spider-red mb-3">
            ▸ CURRENT STATUS
          </p>
          <h3 className="heading-display text-3xl md:text-5xl text-white">
            Open to roles where AI/ML actually ships.
          </h3>
          <p className="mt-4 text-white/75 max-w-2xl">
            AI/ML Engineering · Backend / Full-Stack · Platform Engineering · Applied AI. Comfortable across Python, FastAPI, React, PostgreSQL + pgvector, Docker, AWS, and on-prem / air-gapped environments.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

function ChannelCard({ c, i }) {
  const ref = useMagnetic({ range: 90, pull: 0.28 });
  return (
    <motion.a
      ref={ref}
      href={c.href}
      target={c.label === 'LINKEDIN' ? '_blank' : undefined}
      rel="noreferrer"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: i * 0.1 }}
      className="group relative p-6 rounded-xl border border-spider-red/25 bg-spider-panel/70 hover:bg-spider-red/10 transition overflow-hidden"
    >
      <span
        aria-hidden
        className="absolute -inset-[1px] rounded-xl bg-gradient-to-br from-spider-red via-transparent to-spider-red opacity-0 group-hover:opacity-30 transition"
      />
      <p className="font-mono text-[10px] tracking-[0.4em] text-spider-red/80 mb-3">
        ▸ {c.label}
      </p>
      <p className="text-white text-lg break-all group-hover:text-spider-red transition">
        {c.value}
      </p>
      <p className="mt-3 text-spider-red text-xs font-mono uppercase tracking-[0.3em] flex items-center gap-2">
        Open channel
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </p>
    </motion.a>
  );
}
