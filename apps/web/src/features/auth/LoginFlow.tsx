import { useEffect, useState } from 'react';
import { PhoneForm } from './components/PhoneForm';
import { OtpForm } from './components/OtpForm';
import { useRequestOtp, useVerifyOtp } from './hooks/useAuth';
import { ApiError } from '@/shared/lib/api-client';

function errorMessageFor(error: unknown): string | undefined {
  return error instanceof ApiError ? error.message : undefined;
}

export function LoginFlow() {
  const [phone, setPhone] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const requestOtpMutation = useRequestOtp();
  const verifyOtpMutation = useVerifyOtp();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function handlePhoneSubmit(value: string) {
    requestOtpMutation.mutate(value, {
      onSuccess: (res) => {
        setPhone(value);
        setCooldown(res.cooldownSeconds);
      },
    });
  }

  function handleResend() {
    if (!phone) return;
    requestOtpMutation.mutate(phone, {
      onSuccess: (res) => setCooldown(res.cooldownSeconds),
    });
  }

  function handleOtpSubmit(code: string) {
    if (!phone) return;
    verifyOtpMutation.mutate({ phone, code });
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">Welcome to Amakan</h1>
        <p className="mt-xs text-ink-600">Track your made-to-order business, without the sticky notes.</p>
      </div>

      {!phone ? (
        <PhoneForm
          onSubmit={handlePhoneSubmit}
          isSubmitting={requestOtpMutation.isPending}
          errorMessage={errorMessageFor(requestOtpMutation.error)}
        />
      ) : (
        <OtpForm
          phone={phone}
          onSubmit={handleOtpSubmit}
          onResend={handleResend}
          resendDisabled={cooldown > 0 || requestOtpMutation.isPending}
          isSubmitting={verifyOtpMutation.isPending}
          errorMessage={errorMessageFor(verifyOtpMutation.error)}
        />
      )}
    </div>
  );
}
