import { motion } from 'framer-motion';

export default function SectionHeading({ kicker, title, accent }) {
  return (
    <div className="mb-12 max-w-3xl">
      <motion.p
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="text-spider-red font-mono text-xs tracking-[0.4em] uppercase mb-3"
      >
        ▸ {kicker}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="heading-display text-5xl md:text-6xl text-white"
      >
        {title}
      </motion.h2>
      {accent && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-4 text-white/70 max-w-2xl"
        >
          {accent}
        </motion.p>
      )}
      <hr className="red-rule mt-6" />
    </div>
  );
}
