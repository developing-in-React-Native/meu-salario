import { supabase } from '../lib/supabase';

export async function getPayments(employeeId) {
  const { data } = await supabase.from('payments').select('*').eq('employee_id', employeeId).order('payment_date', { ascending: false });
  return data || [];
}

export async function getWorkDays(employeeId) {
  const { data } = await supabase.from('work_days').select('*').eq('employee_id', employeeId).order('work_date', { ascending: false });
  return data || [];
}

// Resumo financeiro do funcionário.
export async function getSummary(employeeId) {
  const [wd, pay] = await Promise.all([getWorkDays(employeeId), getPayments(employeeId)]);
  const totalSalary = wd.reduce((a, w) => a + Number(w.salary || 0), 0);
  const totalAdvance = wd.reduce((a, w) => a + Number(w.advance_amount || 0), 0);
  const totalPaid = pay.reduce((a, p) => a + Number(p.amount || 0), 0);
  const remaining = totalSalary - totalPaid - totalAdvance;
  return { totalSalary, totalAdvance, totalPaid, remaining, daysWorked: wd.length, payments: pay.length, wd, pay };
}

// Série dos últimos N meses (ganho x pago).
export function monthlySeries(wd, pay, months = 6) {
  const now = new Date();
  const keys = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('pt-BR', { month: 'short' }) });
  }
  const earn = {}, paid = {};
  wd.forEach((w) => { const d = new Date(w.work_date); const k = `${d.getFullYear()}-${d.getMonth()}`; earn[k] = (earn[k] || 0) + Number(w.salary || 0); });
  pay.forEach((p) => { const d = new Date(p.payment_date); const k = `${d.getFullYear()}-${d.getMonth()}`; paid[k] = (paid[k] || 0) + Number(p.amount || 0); });
  return {
    labels: keys.map((k) => k.label),
    earn: keys.map((k) => Math.round(earn[k.key] || 0)),
    paid: keys.map((k) => Math.round(paid[k.key] || 0)),
  };
}

export async function getNotifications(employeeId) {
  const { data } = await supabase.from('employee_notifications').select('*').eq('employee_id', employeeId).order('created_at', { ascending: false }).limit(50);
  return data || [];
}

export async function getContests(employeeId) {
  const { data } = await supabase.from('salary_contests').select('*').eq('employee_id', employeeId).order('created_at', { ascending: false });
  return data || [];
}

export async function createContest({ employeeId, title, description, type = 'duvida' }) {
  const { error } = await supabase.from('salary_contests').insert({ employee_id: employeeId, title, description, type, status: 'aberta' });
  return { error: error?.message };
}
