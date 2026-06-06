import { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { LoginPage } from './components/LoginPage';
import { CrmDashboard } from './components/CrmDashboard';
import type { CrmUser } from './lib/types';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [crmUser, setCrmUser] = useState<CrmUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const loadCrmUser = async (userId: string) => {
    const { data } = await supabase
      .from('crm_users')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle();
    if (!data) {
      setAccessDenied(true);
      setCrmUser(null);
      return;
    }
    setAccessDenied(false);
    setCrmUser(data as CrmUser);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) loadCrmUser(session.user.id).finally(() => setLoading(false));
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) loadCrmUser(session.user.id);
      else {
        setCrmUser(null);
        setAccessDenied(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="login-page">
        <div className="spinner" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!session || accessDenied) {
    return (
      <LoginPage
        accessDenied={accessDenied && !!session}
        onSignOut={accessDenied ? () => supabase.auth.signOut() : undefined}
      />
    );
  }

  if (!crmUser) {
    return (
      <div className="login-page">
        <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return <CrmDashboard crmUser={crmUser} onSignOut={() => supabase.auth.signOut()} />;
}
