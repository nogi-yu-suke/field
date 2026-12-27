import { useState, type FormEvent } from 'react';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';

type AuthScreenProps = {
  loading: boolean;
  error: string;
  onSubmit: (email: string, password: string) => Promise<void>;
};

const demoEmail = import.meta.env.VITE_DEMO_EMAIL as string | undefined;
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD as string | undefined;
const demoReady = Boolean(demoEmail && demoPassword);

function AuthScreen({ loading, error, onSubmit }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(email.trim(), password);
  };

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand">
          <div className="brand-mark"><span>F</span></div>
          <div>
            <div className="brand-name">FieldCore</div>
            <div className="brand-subtitle">FIELD OPERATIONS</div>
          </div>
        </div>
        <div className="auth-heading">
          <span className="auth-eyebrow">WORKSPACE ACCESS</span>
          <h1 id="auth-title">現場の仕事を、ひとつの場所に。</h1>
          <p>FieldCoreにログインして、所属するWorkspaceと現場を確認します。</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            メールアドレス
            <span className="auth-input-wrap"><Mail size={17} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="name@example.com" required /></span>
          </label>
          <label>
            パスワード
            <span className="auth-input-wrap"><LockKeyhole size={17} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="パスワードを入力" required /></span>
          </label>
          {error ? <p className="auth-error" role="alert">{error}</p> : null}
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'ログイン中…' : 'ログイン'}
            {!loading ? <ArrowRight size={17} /> : null}
          </button>
        </form>
        <button
          className="button button-secondary auth-demo"
          type="button"
          disabled={loading || !demoEmail || !demoPassword}
          onClick={() => {
            if (demoEmail && demoPassword) void onSubmit(demoEmail, demoPassword);
          }}
        >
          デモユーザーでログイン
        </button>
        {!demoReady ? <p className="auth-note auth-note-warn">デモログインの設定を読み込めていません。通常のログインをご利用ください。</p> : null}
        <p className="auth-note">登録済みのアカウントでログインしてください。</p>
      </section>
    </main>
  );
}

export default AuthScreen;
