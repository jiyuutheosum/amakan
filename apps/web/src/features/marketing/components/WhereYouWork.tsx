import { motion } from 'framer-motion';
import { CHANNELS, WHERE_YOU_WORK } from '../content';
import { MessengerIcon, PhoneIcon, SmsIcon, ViberIcon } from './icons';

const CHANNEL_ICONS: Record<(typeof CHANNELS)[number], typeof MessengerIcon> = {
  Messenger: MessengerIcon,
  Viber: ViberIcon,
  'SMS / Text': SmsIcon,
  'Phone Call': PhoneIcon,
};

export function WhereYouWork() {
  return (
    <section className="px-lg py-2xl">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">{WHERE_YOU_WORK.heading}</h2>
        <p className="mx-auto mt-sm max-w-xl text-ink-600">{WHERE_YOU_WORK.body}</p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-xl flex flex-col items-center gap-md"
        >
          <div className="flex flex-wrap items-center justify-center gap-md">
            {CHANNELS.map((channel) => {
              const ChannelIcon = CHANNEL_ICONS[channel];
              return (
                <div
                  key={channel}
                  className="flex items-center gap-xs rounded-md border border-cream-300 bg-cream-50 px-md py-sm text-sm font-semibold text-ink-700"
                >
                  <ChannelIcon className="h-4 w-4 text-terracotta-600" />
                  {channel}
                </div>
              );
            })}
          </div>

          <span className="text-ink-300" aria-hidden="true">
            ↓ you negotiate here, then record it below ↓
          </span>

          <div className="flex items-center gap-xs rounded-md border border-terracotta-400 bg-terracotta-50 px-lg py-sm">
            <img src="/amalogo.png" alt="Amakan" className="h-6 w-6" />
            <span className="font-display font-semibold text-terracotta-700">amakan</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
