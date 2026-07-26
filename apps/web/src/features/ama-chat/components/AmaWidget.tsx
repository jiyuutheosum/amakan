import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { AmaChatPage } from '../AmaChatPage';
import { AmaUnreadBadge } from './AmaUnreadBadge';

/** Floating Ama entry point, present on every authenticated page. */
export function AmaWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Ama"
        className="fixed bottom-lg right-lg z-40 flex h-14 w-14 items-center justify-center rounded-full bg-terracotta-500 text-cream-50 shadow-[0_12px_32px_-12px_rgba(51,43,35,0.45)] transition-transform hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute -right-1 -top-1">
          <AmaUnreadBadge />
        </span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/20 sm:justify-end sm:p-lg"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Ama"
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-lg border border-cream-300 bg-cream-50 shadow-[0_-12px_32px_-16px_rgba(51,43,35,0.35)] sm:max-w-md sm:rounded-lg"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Ama"
              className="absolute right-md top-md text-ink-400 hover:text-ink-800"
            >
              <X className="h-5 w-5" />
            </button>
            <AmaChatPage />
          </div>
        </div>
      )}
    </>
  );
}
