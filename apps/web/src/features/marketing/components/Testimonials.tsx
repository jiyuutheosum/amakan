import { motion } from 'framer-motion';
import { TESTIMONIALS, TESTIMONIALS_NOTICE } from '../content';

export function Testimonials() {
  return (
    <section className="bg-cream-200/60 px-lg py-2xl">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">What sellers say</h2>
          <p className="mt-sm inline-block rounded-full border border-amber-300 bg-amber-100 px-md py-xs text-xs font-semibold text-ink-700">
            {TESTIMONIALS_NOTICE}
          </p>
        </div>

        <div className="mt-xl grid grid-cols-1 gap-lg md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col justify-between gap-md rounded-lg border border-cream-300 bg-cream-50 p-lg"
            >
              <blockquote className="text-sm text-ink-700">“{t.quote}”</blockquote>
              <figcaption className="text-sm font-semibold text-ink-900">
                {t.name} <span className="font-normal text-ink-500">— {t.role}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
