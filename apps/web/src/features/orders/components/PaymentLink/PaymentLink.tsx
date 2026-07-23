import { useState } from 'react';
import type { PaymentType } from '@amakan/shared-types';
import { useCreatePaymentLink } from '../../hooks/usePaymentLink';
import { ApiError } from '@/shared/lib/api-client';

interface PaymentLinkProps {
  orderId: string;
  canRequestDownPayment: boolean;
  canRequestBalance: boolean;
}

/** Generates a Maya Checkout link the owner copies into their chat with the customer. */
export function PaymentLink({ orderId, canRequestDownPayment, canRequestBalance }: PaymentLinkProps) {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const mutation = useCreatePaymentLink(orderId);

  function handleRequest(type: PaymentType) {
    setCopied(false);
    mutation.mutate(type, { onSuccess: (res) => setLink(res.checkoutUrl) });
  }

  async function handleCopy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  if (!canRequestDownPayment && !canRequestBalance) return null;

  return (
    <section className="flex flex-col gap-sm">
      <h2 className="text-lg font-semibold text-ink-800">Collect payment via Maya</h2>
      <div className="flex flex-wrap gap-sm">
        {canRequestDownPayment && (
          <button
            type="button"
            onClick={() => handleRequest('DOWNPAYMENT')}
            disabled={mutation.isPending}
            className="rounded-md border border-terracotta-400 px-md py-sm text-sm font-semibold text-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Get down payment link
          </button>
        )}
        {canRequestBalance && (
          <button
            type="button"
            onClick={() => handleRequest('BALANCE')}
            disabled={mutation.isPending}
            className="rounded-md border border-terracotta-400 px-md py-sm text-sm font-semibold text-terracotta-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Get balance link
          </button>
        )}
      </div>

      {mutation.isError && (
        <p role="alert" className="text-sm text-danger-700">
          {mutation.error instanceof ApiError ? mutation.error.message : 'Could not create payment link.'}
        </p>
      )}

      {link && (
        <div className="flex items-center gap-sm rounded-md border border-cream-300 bg-cream-100 p-sm">
          <p className="flex-1 truncate text-sm text-ink-700">{link}</p>
          <button type="button" onClick={handleCopy} className="shrink-0 text-sm font-semibold text-terracotta-600">
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
    </section>
  );
}
