import { useState, type FormEvent } from 'react';
import { TOPIC_TREE } from '../topics';

const cardClass =
  'rounded-md border border-cream-400 bg-cream-100 px-md py-sm text-left text-sm font-semibold text-ink-800 transition-colors hover:border-terracotta-300';
const backLinkClass = 'self-start text-sm font-semibold text-terracotta-600 underline decoration-dotted';
const askAgainClass = 'text-sm font-semibold text-terracotta-600 underline decoration-dotted';

export function TopicCardTree() {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [showFreeText, setShowFreeText] = useState(false);
  const [question, setQuestion] = useState('');
  const [submittedQuestion, setSubmittedQuestion] = useState<string | null>(null);

  const category = TOPIC_TREE.find((c) => c.id === categoryId);
  const topic = category?.topics.find((t) => t.id === topicId);

  function reset() {
    setCategoryId(null);
    setTopicId(null);
    setShowFreeText(false);
    setSubmittedQuestion(null);
    setQuestion('');
  }

  function handleQuestionSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmittedQuestion(question.trim());
  }

  return (
    <section className="flex flex-col gap-md rounded-md border border-cream-300 bg-cream-50 p-md">
      <h2 className="text-lg font-semibold text-ink-800">Ask Ama</h2>

      {!category && !showFreeText && (
        <div className="flex flex-col gap-sm">
          {TOPIC_TREE.map((c) => (
            <button key={c.id} type="button" onClick={() => setCategoryId(c.id)} className={cardClass}>
              {c.label}
            </button>
          ))}
          <button type="button" onClick={() => setShowFreeText(true)} className={askAgainClass}>
            Something else? Ask a question
          </button>
        </div>
      )}

      {category && !topic && (
        <div className="flex flex-col gap-sm">
          <button type="button" onClick={reset} className={backLinkClass}>
            ← Back
          </button>
          {category.topics.map((t) => (
            <button key={t.id} type="button" onClick={() => setTopicId(t.id)} className={cardClass}>
              {t.label}
            </button>
          ))}
          <button type="button" onClick={() => setShowFreeText(true)} className={askAgainClass}>
            Something else? Ask a question
          </button>
        </div>
      )}

      {topic && (
        <div className="flex flex-col gap-sm">
          <button type="button" onClick={() => setTopicId(null)} className={backLinkClass}>
            ← Back
          </button>
          <p className="text-sm text-ink-700">{topic.answer}</p>
        </div>
      )}

      {showFreeText && (
        <div className="flex flex-col gap-sm">
          <button type="button" onClick={reset} className={backLinkClass}>
            ← Back
          </button>
          {submittedQuestion ? (
            <p className="text-sm text-ink-700">
              Good question — Ama doesn't have a canned answer for that yet. Check the Strategy tab, or ask your team.
            </p>
          ) : (
            <form onSubmit={handleQuestionSubmit} className="flex flex-col gap-sm">
              <label htmlFor="ama-question" className="text-sm font-semibold text-ink-800">
                Ask anything
              </label>
              <textarea
                id="ama-question"
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-sm text-ink-900"
              />
              <button
                type="submit"
                disabled={!question.trim()}
                className="self-start rounded-md bg-terracotta-500 px-md py-sm text-sm font-semibold text-cream-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Ask
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
