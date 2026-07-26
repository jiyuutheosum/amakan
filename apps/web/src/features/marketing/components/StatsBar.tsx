import { motion } from 'framer-motion';
import { STATS } from '../content';

export function StatsBar() {
  return (
    <section className="border-y border-cream-300 bg-cream-200/60 px-lg py-2xl">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-xl sm:grid-cols-3">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="text-center"
          >
            <p className="font-display text-4xl font-semibold text-terracotta-600">{stat.value}</p>
            <p className="mt-xs text-sm text-ink-600">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
