import { useRef, useState, type FormEvent } from 'react';
import { LogIn, UserRound } from 'lucide-react';
import { DEMO_EMAIL, getSupabase } from '@/lib/supabase';

function toMessage(error: { message: string; status?: number; code?: string }) {
  if (error.status === 429 || error.code === 'over_request_rate_limit') {
    return '試行回数が多すぎます。しばらく待ってから再度お試しください。';
  }
  if (error.code === 'email_not_confirmed') {
    return 'メールアドレスの確認が完了していません。';
  }
  if (error.code === 'invalid_credentials' || error.status === 400) {
    return 'メールアドレスまたはパスワードが正しくありません。';
  }
  return 'ログイン中に予期しないエラーが発生しました。時間をおいて再度お試しください。';
}

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError('');
    const { error: signInError } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError(toMessage(signInError));
    setPending(false);
  };

  const fillDemoUser = () => {
    setEmail(DEMO_EMAIL);
    setError('');
    passwordRef.current?.focus();
  };

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="brand-mark"><span>F</span></div>
          <div>
            <div className="login-brand-name">FieldCore</div>
            <div className="login-brand-subtitle">FIELD OPERATIONS</div>
          </div>
        </div>

        <h1 id="login-title" className="login-title">現場にログイン</h1>
        <p className="login-lead">写真・図面・連絡をひとつの現場で共有します。</p>

        <button
          className="demo-login-button"
          type="button"
          onClick={fillDemoUser}
          disabled={pending}
        >
          <UserRound size={18} aria-hidden="true" />
          <span className="demo-login-copy">
            <strong>デモユーザーでログイン</strong>
            <small>メールアドレスを入力済みにします</small>
          </span>
        </button>

        <div className="login-divider"><span>メールアドレスとパスワード</span></div>

        <form className="login-form" onSubmit={(event) => void handleSubmit(event)}>
          <label className="login-field">
            <span>メールアドレス</span>
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="login-field">
            <span>パスワード</span>
            <input ref={passwordRef} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error ? <p className="login-error" role="alert">{error}</p> : null}
          <button className="login-submit" type="submit" disabled={pending}>
            <LogIn size={16} aria-hidden="true" />
            {pending ? 'ログイン中…' : 'ログイン'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default LoginScreen;
