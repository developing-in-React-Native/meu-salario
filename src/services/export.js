import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { brl, fmtDate } from '../lib/theme';

// Gera e compartilha um relatório PDF profissional dos dados do funcionário.
export async function exportPdf({ employee, summary }) {
  const rowsWd = summary.wd.map((w) => `<tr><td>${fmtDate(w.work_date)}</td><td>${w.shift || '—'}</td><td>${Number(w.advance_amount) > 0 ? brl(w.advance_amount) : '—'}</td><td style="text-align:right">${brl(w.salary)}</td></tr>`).join('');
  const rowsPay = summary.pay.map((p) => `<tr><td>${fmtDate(p.payment_date)}</td><td>${p.payment_method || '—'}</td><td>${p.payment_type || '—'}</td><td style="text-align:right">${brl(p.amount)}</td></tr>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Segoe UI,Roboto,Arial;color:#0f172a;padding:24px;}
    h1{font-size:22px;margin:0 0 2px;} .muted{color:#64748b;font-size:13px;}
    .head{background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;padding:20px;border-radius:14px;margin-bottom:18px;}
    .head h1{color:#fff;} .head .muted{color:rgba(255,255,255,.85);}
    .cards{display:flex;gap:10px;margin:14px 0;} .card{flex:1;border:1px solid #e2e8f0;border-radius:12px;padding:12px;}
    .card .v{font-size:18px;font-weight:800;} .card .l{font-size:11px;color:#64748b;}
    h2{font-size:15px;margin:20px 0 8px;} table{width:100%;border-collapse:collapse;font-size:12px;}
    th{text-align:left;color:#64748b;font-weight:600;border-bottom:1px solid #e2e8f0;padding:6px 8px;}
    td{padding:6px 8px;border-bottom:1px solid #f1f5f9;}
    .footer{margin-top:24px;color:#94a3b8;font-size:11px;text-align:center;}
  </style></head><body>
    <div class="head"><h1>Relatório — ${employee?.name || 'Funcionário'}</h1><div class="muted">Gerado em ${new Date().toLocaleString('pt-BR')}</div></div>
    <div class="cards">
      <div class="card"><div class="v">${brl(summary.totalSalary)}</div><div class="l">Total ganho</div></div>
      <div class="card"><div class="v" style="color:#059669">${brl(summary.totalPaid + summary.totalAdvance)}</div><div class="l">Recebido</div></div>
      <div class="card"><div class="v" style="color:#d97706">${brl(Math.max(0, summary.remaining))}</div><div class="l">A receber</div></div>
      <div class="card"><div class="v">${summary.daysWorked}</div><div class="l">Dias</div></div>
    </div>
    <h2>Dias trabalhados</h2>
    <table><thead><tr><th>Data</th><th>Turno</th><th>Vale</th><th style="text-align:right">Valor</th></tr></thead><tbody>${rowsWd || '<tr><td colspan="4" class="muted">Sem registros</td></tr>'}</tbody></table>
    <h2>Pagamentos</h2>
    <table><thead><tr><th>Data</th><th>Método</th><th>Tipo</th><th style="text-align:right">Valor</th></tr></thead><tbody>${rowsPay || '<tr><td colspan="4" class="muted">Sem registros</td></tr>'}</tbody></table>
    <div class="footer">Meu Salário · app do funcionário</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Compartilhar relatório' });
  }
  return uri;
}

// Exporta os dados em CSV e compartilha.
export async function exportCsv({ employee, summary }) {
  const lines = ['tipo,data,descricao,valor'];
  summary.wd.forEach((w) => lines.push(`dia,${w.work_date},${(w.shift || 'diaria').replace(/,/g, ' ')},${w.salary}`));
  summary.pay.forEach((p) => lines.push(`pagamento,${p.payment_date},${(p.payment_method || '').replace(/,/g, ' ')},${p.amount}`));
  const csv = lines.join('\n');
  const uri = FileSystem.cacheDirectory + `meu-salario-${employee?.name || 'dados'}.csv`;
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: 'Exportar CSV' });
  return uri;
}
