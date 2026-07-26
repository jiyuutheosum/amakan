import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HERO, TRUST_CATEGORIES, TRUST_STRIP_LABEL } from '../content';

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-lg pt-3xl pb-2xl">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-lg text-center">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-full border border-terracotta-300 bg-terracotta-50 px-md py-xs text-xs font-semibold uppercase tracking-wide text-terracotta-700"
        >
          {HERO.eyebrow}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl md:text-5xl"
        >
          {HERO.headline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-2xl text-lg text-ink-600"
        >
          {HERO.subhead}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col gap-sm sm:flex-row"
        >
          <Link
            to="/orders"
            className="rounded-md bg-terracotta-500 px-xl py-sm text-base font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
          >
            {HERO.ctaPrimary}
          </Link>
          <a
            href="#product-preview"
            className="rounded-md border border-cream-400 bg-cream-50 px-xl py-sm text-base font-semibold text-ink-800 transition-colors hover:border-terracotta-300"
          >
            {HERO.ctaSecondary}
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mx-auto mt-2xl flex max-w-4xl flex-col items-center gap-sm"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{TRUST_STRIP_LABEL}</p>
        <div className="flex flex-wrap items-center justify-center gap-sm">
          {TRUST_CATEGORIES.map((label) => (
            <span
              key={label}
              className="rounded-full border border-cream-300 bg-cream-50 px-md py-xs text-xs font-semibold text-ink-600"
            >
              {label}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
