import { motion } from 'framer-motion';
import { CAPABILITIES } from '../content';
import { BellIcon, CalendarIcon, OrderIcon } from './icons';

const ICONS = { capture: OrderIcon, schedule: CalendarIcon, nudges: BellIcon };

function CaptureVisual() {
  return (
    <div className="flex flex-col gap-xs rounded-md border border-cream-300 bg-cream-50 p-sm text-left">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-800">3-tier wedding cake</span>
        <span className="rounded-full border border-terracotta-300 bg-terracotta-50 px-sm py-[0.0625rem] text-[0.625rem] font-semibold text-terracotta-700">
          Crafts & Souvenirs
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-ink-600">
        <span>Price</span>
        <span className="font-semibold text-ink-800">₱4,500</span>
      </div>
      <div className="flex items-center justify-between text-xs text-ink-600">
        <span>Down payment</span>
        <span className="rounded-full border border-success-500 bg-success-100 px-sm py-[0.0625rem] font-semibold text-success-700">
          Required — ₱1,500
        </span>
      </div>
    </div>
  );
}

function ScheduleVisual() {
  const days = Array.from({ length: 14 }, (_, i) => i + 1);
  const overbooked = 9;
  return (
    <div className="rounded-md border border-cream-300 bg-cream-50 p-sm">
      <div className="grid grid-cols-7 gap-[0.1875rem]">
        {days.map((d) => (
          <span
            key={d}
            className={`flex h-6 items-center justify-center rounded-sm text-[0.625rem] font-semibold ${
              d === overbooked
                ? 'bg-amber-300 text-ink-900'
                : 'bg-cream-200 text-ink-500'
            }`}
          >
            {d}
          </span>
        ))}
      </div>
      <p className="mt-sm text-[0.625rem] font-semibold text-amber-500">Day {overbooked}: soft overbooking warning</p>
    </div>
  );
}

function NudgesVisual() {
  return (
    <div className="flex flex-col gap-xs rounded-md border border-cream-300 bg-cream-50 p-sm text-left">
      <div className="rounded-md border border-terracotta-300 bg-terracotta-50 px-sm py-xs text-[0.625rem] font-semibold text-terracotta-700">
        Deadline approaching — Order #231 due in 3 days
      </div>
      <div className="rounded-md border border-cream-300 bg-cream-100 px-sm py-xs text-[0.625rem] font-semibold text-ink-600">
        Unpaid balance — ₱500 outstanding
      </div>
    </div>
  );
}

const VISUALS = { capture: CaptureVisual, schedule: ScheduleVisual, nudges: NudgesVisual };

export function Capabilities() {
  return (
    <section className="px-lg py-2xl">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">Built around how you actually sell</h2>
        </div>

        <div className="mt-xl grid grid-cols-1 gap-lg md:grid-cols-3">
          {CAPABILITIES.map((cap, i) => {
            const Icon = ICONS[cap.key];
            const Visual = VISUALS[cap.key];
            return (
              <motion.div
                key={cap.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col gap-md rounded-lg border border-cream-300 bg-cream-100 p-lg"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-terracotta-50 text-terracotta-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-semibold text-ink-900">{cap.heading}</h3>
                <p className="text-sm text-ink-600">{cap.body}</p>
                <Visual />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
