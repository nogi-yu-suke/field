import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import App from '@/App';
import LoginScreen from '@/components/LoginScreen';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }
    const supabase = getSupabase();
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return <main className="login-shell"><p className="login-lead">Supabase の接続情報が見つかりません。</p></main>;
  }
  if (!ready) {
    return <main className="login-shell" aria-busy="true"><p className="login-lead">読み込み中…</p></main>;
  }
  if (!session) return <LoginScreen />;

  const displayName = (session.user.user_metadata?.display_name as string | undefined) ?? session.user.email ?? 'ユーザー';
  return <App userId={session.user.id} userName={displayName} onSignOut={() => void getSupabase().auth.signOut()} />;
}

export default AuthGate;
