import { motion } from 'framer-motion';
import { LAUNCH_STEPS } from '../content';

export function LaunchSteps() {
  return (
    <section id="launch" className="bg-cream-200/60 px-lg py-2xl">
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">Launch in minutes</h2>
        </div>

        <div className="mt-xl grid grid-cols-1 gap-lg md:grid-cols-3">
          {LAUNCH_STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="flex flex-col gap-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-terracotta-500 font-display text-base font-semibold text-cream-50">
                {s.step}
              </span>
              <h3 className="text-base font-semibold text-ink-900">{s.heading}</h3>
              <p className="text-sm text-ink-600">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
