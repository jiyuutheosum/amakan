import { motion } from 'framer-motion';
import { BellIcon } from './icons';

/**
 * Static mockup of the real Ama surface: a proactive nudges feed plus a
 * tap-to-ask topic tree (not an open-ended chat — Ama has no LLM behind it
 * today, see topics.ts). Copy below mirrors actual nudge types
 * (UNPAID_BALANCE, OVERBOOKING_RISK, DEADLINE_APPROACHING) and the real
 * "overbooked" answer from the app's topic tree.
 */
const NUDGES = [
  { unread: true, message: 'Order #248 — down payment (₱500) still unpaid, pickup in 2 days.', type: 'Unpaid balance' },
  { unread: true, message: '3 orders due this Saturday — check your Schedule for capacity.', type: 'Overbooking risk' },
  { unread: false, message: 'Order #231 — deadline in 3 days, production not started.', type: 'Deadline approaching' },
];

export function ChatPreview() {
  return (
    <section id="product-preview" className="px-lg py-2xl">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-md rounded-lg border border-cream-300 bg-cream-50 p-lg shadow-[0_12px_32px_-16px_rgba(51,43,35,0.25)]"
      >
        <div className="mb-md">
          <h2 className="text-xl font-semibold text-ink-900">Ama</h2>
          <p className="mt-xs text-sm text-ink-600">Your proactive assistant for deadlines, bookings, and payments.</p>
        </div>

        <div className="mb-lg flex flex-col gap-sm">
          <h3 className="text-sm font-semibold text-ink-800">Needs your attention</h3>
          <ul className="flex flex-col gap-sm">
            {NUDGES.map((nudge) => (
              <li
                key={nudge.message}
                className={`flex items-start gap-sm rounded-md border p-sm ${
                  nudge.unread ? 'border-terracotta-300 bg-terracotta-50' : 'border-cream-300 bg-cream-100'
                }`}
              >
                <BellIcon className={`mt-[2px] h-4 w-4 shrink-0 ${nudge.unread ? 'text-terracotta-600' : 'text-ink-400'}`} />
                <div>
                  <p className="text-sm text-ink-800">{nudge.message}</p>
                  <p className="text-xs text-ink-400">{nudge.type}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-md border border-cream-300 bg-cream-100 p-md">
          <h3 className="mb-sm text-sm font-semibold text-ink-800">Ask Ama</h3>
          <div className="flex flex-col gap-sm">
            <div className="rounded-md border border-terracotta-300 bg-cream-50 px-md py-sm text-left text-sm font-semibold text-terracotta-700">
              Schedule
            </div>
            <p className="pl-md text-xs font-semibold text-ink-500">"What does 'overbooked' mean on the calendar?"</p>
            <p className="rounded-md bg-cream-50 p-sm text-sm text-ink-700">
              A day is flagged overbooked when it crosses your capacity setting — too many orders, too many
              work-hours, or a date you blocked manually. It's a soft warning, not a hard limit.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
