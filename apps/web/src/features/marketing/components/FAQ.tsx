import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FAQ_ITEMS } from '../content';
import { ChevronDownIcon } from './icons';

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="px-lg py-2xl">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center text-2xl font-semibold text-ink-900 sm:text-3xl">Frequently asked questions</h2>

        <div className="mt-xl flex flex-col gap-sm">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={item.question} className="rounded-md border border-cream-300 bg-cream-50">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-md px-lg py-md text-left text-base font-semibold text-ink-900"
                >
                  {item.question}
                  <ChevronDownIcon
                    className={`h-4 w-4 shrink-0 text-terracotta-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-lg pb-md text-sm text-ink-600">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
