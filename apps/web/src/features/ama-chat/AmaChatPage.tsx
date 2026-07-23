import { usePushSubscription } from './hooks/usePushSubscription';
import { NudgesFeed } from './components/NudgesFeed';
import { TopicCardTree } from './components/TopicCardTree';

export function AmaChatPage() {
  const push = usePushSubscription();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">Ama</h1>
        <p className="mt-xs text-ink-600">Your proactive assistant for deadlines, bookings, and payments.</p>
      </div>

      {push.isSupported && (
        <button
          type="button"
          onClick={() => (push.isSubscribed ? push.unsubscribe() : push.subscribe())}
          className="self-start rounded-md border border-terracotta-400 px-md py-sm text-sm font-semibold text-terracotta-700"
        >
          {push.isSubscribed ? 'Notifications on — turn off' : 'Enable notifications'}
        </button>
      )}
      {push.error && (
        <p role="alert" className="text-sm text-danger-700">
          {push.error}
        </p>
      )}

      <section className="flex flex-col gap-sm">
        <h2 className="text-lg font-semibold text-ink-800">Needs your attention</h2>
        <NudgesFeed />
      </section>

      <TopicCardTree />
    </div>
  );
}
