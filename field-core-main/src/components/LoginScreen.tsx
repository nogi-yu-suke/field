import { useState, type FormEvent } from 'react';
import { LogIn, UserRound } from 'lucide-react';
import { DEMO_ACCOUNT, getSupabase } from '@/lib/supabase';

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
  const [pending, setPending] = useState<'form' | 'demo' | null>(null);

  const signIn = async (credentials: { email: string; password: string }, mode: 'form' | 'demo') => {
    setPending(mode);
    setError('');
    const { error: signInError } = await getSupabase().auth.signInWithPassword(credentials);
    if (signInError) setError(toMessage(signInError));
    setPending(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void signIn({ email: email.trim(), password }, 'form');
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
          onClick={() => void signIn(DEMO_ACCOUNT, 'demo')}
          disabled={pending !== null}
        >
          <UserRound size={18} aria-hidden="true" />
          <span className="demo-login-copy">
            <strong>{pending === 'demo' ? 'ログイン中…' : 'デモユーザーでログイン'}</strong>
            <small>デモ職人 / サンプルデータ入り</small>
          </span>
        </button>

        <div className="login-divider"><span>またはメールアドレスで</span></div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>メールアドレス</span>
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="login-field">
            <span>パスワード</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error ? <p className="login-error" role="alert">{error}</p> : null}
          <button className="login-submit" type="submit" disabled={pending !== null}>
            <LogIn size={16} aria-hidden="true" />
            {pending === 'form' ? 'ログイン中…' : 'ログイン'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default LoginScreen;
