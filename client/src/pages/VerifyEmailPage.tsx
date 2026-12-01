import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';
import { useCountdown } from '../hooks/useCountdown';
import { getErrorInfo, getErrorMessage } from '../lib/errors';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const email = params.get('email');
  const { verifyEmail, resendCode } = useAuth();
  const navigate = useNavigate();

  // register ကနေ လာရင် (sent=1) ခုနကပဲ ပို့ပြီးမို့ ၆၀ စက္ကန့် စောင့်
  const { seconds, start } = useCountdown(params.get('sent') === '1' ? 60 : 0);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  if (!email) return <Navigate to="/register" replace />;

  async function submit(value: string) {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setInfo(null);
    try {
      await verifyEmail(email!, value);
      navigate('/', { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6); // ဂဏန်းပဲ၊ ၆ လုံးအထိ
    setCode(value);
    setError(null);
    if (value.length === 6) void submit(value); // ၆ လုံးပြည့်တာနဲ့ အလိုအလျောက်
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (code.length !== 6) {
      setError('ကုဒ် ၆ လုံး ထည့်ပါ');
      return;
    }
    void submit(code);
  }

  async function handleResend() {
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      await resendCode(email!);
      setInfo('ကုဒ်အသစ် ပို့လိုက်ပါပြီ');
      setCode('');
      start(60);
    } catch (e) {
      const { status, details } = getErrorInfo(e);
      if (status === 429 && typeof details?.retryAfterSeconds === 'number') {
        start(details.retryAfterSeconds);
      }
      setError(getErrorMessage(e));
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-base-200 p-4">
      <div className="card w-full max-w-sm border border-base-300 bg-base-100">
        <form onSubmit={handleSubmit} noValidate className="card-body gap-4">
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <MailCheck className="size-6" aria-hidden />
          </span>

          <div>
            <h1 className="text-2xl font-semibold">Email အတည်ပြုပါ</h1>
            <p className="mt-1 text-sm opacity-70">
              ကုဒ် ၆ လုံးကို <strong className="break-all">{email}</strong> သို့
              ပို့လိုက်ပါပြီ။ မတွေ့ရင် <strong>Spam folder</strong> ထဲလည်း
              ကြည့်ပါ။
            </p>
          </div>

          {error && (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              {error}
            </div>
          )}
          {info && (
            <div
              role="status"
              className="alert alert-success alert-soft text-sm"
            >
              {info}
            </div>
          )}

          <input
            value={code}
            onChange={handleChange}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="အတည်ပြုကုဒ်"
            placeholder="······"
            className="input h-14 w-full text-center text-3xl font-semibold tracking-[0.5em] tabular-nums"
          />

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || code.length !== 6}
          >
            {submitting && (
              <span className="loading loading-spinner loading-sm" />
            )}
            အတည်ပြုမည်
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={handleResend}
            disabled={seconds > 0 || resending}
          >
            {seconds > 0 ? `ကုဒ်ပြန်ပို့မည် (${seconds}s)` : 'ကုဒ်ပြန်ပို့မည်'}
          </button>

          <p className="text-center text-sm">
            Email မှားနေလား?{' '}
            <Link to="/register" className="link link-primary">
              ပြန်စာရင်းသွင်းမည်
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
