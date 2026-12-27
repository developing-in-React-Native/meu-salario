import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});
export const useAuth = () => useContext(AuthContext);

// Busca o vínculo employee_users + employee do usuário autenticado.
async function fetchEmployee(authUserId, email) {
  let { data } = await supabase
    .from('employee_users')
    .select('*, employees ( id, name, image_url, status, total_amount, advance_amount, remaining_amount )')
    .eq('auth_user_id', authUserId)
    .eq('is_active', true)
    .maybeSingle();

  if (!data && email) {
    const byEmail = await supabase
      .from('employee_users')
      .select('*, employees ( id, name, image_url, status, total_amount, advance_amount, remaining_amount )')
      .eq('email', email.toLowerCase())
      .eq('is_active', true)
      .maybeSingle();
    data = byEmail.data;
    if (data && !data.auth_user_id) {
      await supabase.from('employee_users').update({ auth_user_id: authUserId }).eq('id', data.id);
    }
  }
  return data;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [employeeUser, setEmployeeUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async (sess) => {
    if (!sess?.user) { setEmployeeUser(null); setEmployee(null); return; }
    const eu = await fetchEmployee(sess.user.id, sess.user.email);
    setEmployeeUser(eu || null);
    setEmployee(eu?.employees || null);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await hydrate(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, sess) => {
      setSession(sess);
      await hydrate(sess);
    });
    return () => sub?.subscription?.unsubscribe();
  }, [hydrate]);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(), password,
    });
    if (error) {
      const m = error.message || '';
      if (/Invalid login/i.test(m)) return { error: 'E-mail ou senha incorretos.' };
      if (/not confirmed/i.test(m)) return { error: 'E-mail não confirmado. Fale com o administrador.' };
      return { error: m };
    }
    const eu = await fetchEmployee(data.user.id, data.user.email);
    if (!eu) {
      await supabase.auth.signOut();
      return { error: 'Sua conta ainda não está vinculada a um funcionário. Peça ao administrador para criar seu acesso em "Usuários do App".' };
    }
    await supabase.from('employee_users').update({ last_login: new Date().toISOString() }).eq('id', eu.id);
    return { ok: true };
  };

  const logout = async () => { await supabase.auth.signOut(); };

  const refresh = useCallback(async () => { await hydrate(session); }, [hydrate, session]);

  return (
    <AuthContext.Provider value={{ session, employeeUser, employee, loading, login, logout, refresh, isAuthenticated: !!session && !!employee }}>
      {children}
    </AuthContext.Provider>
  );
}
