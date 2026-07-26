import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FINAL_CTA } from '../content';

export function FinalCTA() {
  return (
    <section className="px-lg py-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6 }}
        className="mx-auto flex max-w-3xl flex-col items-center gap-md rounded-lg border border-terracotta-300 bg-terracotta-500 px-lg py-2xl text-center"
      >
        <h2 className="text-2xl font-semibold text-cream-50 sm:text-3xl">{FINAL_CTA.heading}</h2>
        <p className="max-w-md text-terracotta-50">{FINAL_CTA.body}</p>
        <div className="mt-sm flex flex-col gap-sm sm:flex-row">
          <Link
            to="/orders"
            className="rounded-md bg-cream-50 px-xl py-sm text-base font-semibold text-terracotta-700 transition-colors hover:bg-cream-100"
          >
            {FINAL_CTA.ctaPrimary}
          </Link>
          <a
            href="#product-preview"
            className="rounded-md border border-cream-50/70 px-xl py-sm text-base font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
          >
            {FINAL_CTA.ctaSecondary}
          </a>
        </div>
      </motion.div>
    </section>
  );
}
