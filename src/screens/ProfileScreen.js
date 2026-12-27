import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Linking, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, brl } from '../lib/theme';
import { Card, Badge } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getSummary } from '../services/data';
import { exportPdf, exportCsv } from '../services/export';

function Row({ icon, color, title, subtitle, onPress, right }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1} disabled={!onPress}>
      <View style={[styles.rowIcon, { backgroundColor: (color || colors.primary) + '18' }]}><Ionicons name={icon} size={18} color={color || colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {right || <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { employee, employeeUser, logout } = useAuth();
  const [sum, setSum] = useState(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => { if (employee) setSum(await getSummary(employee.id)); }, [employee]);
  useEffect(() => { load(); }, [load]);

  const doExport = async (kind) => {
    if (!sum) return;
    setBusy(kind);
    try { kind === 'pdf' ? await exportPdf({ employee, summary: sum }) : await exportCsv({ employee, summary: sum }); }
    catch (e) { Alert.alert('Erro', e.message || 'Não foi possível exportar.'); }
    setBusy('');
  };

  const integ = {
    whatsapp: () => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(`Meu resumo: ganhei ${brl(sum?.totalSalary)}, recebi ${brl((sum?.totalPaid || 0) + (sum?.totalAdvance || 0))}, a receber ${brl(Math.max(0, sum?.remaining || 0))}.`)}`),
    email: () => Linking.openURL(`mailto:?subject=${encodeURIComponent('Meu Salário - Resumo')}&body=${encodeURIComponent(`Total ganho: ${brl(sum?.totalSalary)}\nRecebido: ${brl((sum?.totalPaid||0)+(sum?.totalAdvance||0))}\nA receber: ${brl(Math.max(0, sum?.remaining||0))}\nDias: ${sum?.daysWorked}`)}`),
    calendar: () => Linking.openURL('content://com.android.calendar/time/').catch(() => Linking.openURL('calshow://').catch(() => {})),
  };

  const confirmLogout = () => Alert.alert('Sair', 'Deseja sair da sua conta?', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Sair', style: 'destructive', onPress: logout }]);

  const initial = (employee?.name || 'F').charAt(0).toUpperCase();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Cabeçalho do funcionário */}
      <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
        {employee?.image_url ? (
          <Image source={{ uri: employee.image_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarText}>{initial}</Text></View>
        )}
        <Text style={styles.name}>{employee?.name || 'Funcionário'}</Text>
        <Text style={styles.email}>{employeeUser?.email}</Text>
        <View style={{ marginTop: 8 }}>
          <Badge text={employee?.status === 'paid' ? 'Pagamento em dia' : 'Pagamento pendente'} bg={employee?.status === 'paid' ? colors.greenBg : colors.amberBg} color={employee?.status === 'paid' ? colors.green : colors.amber} />
        </View>
      </Card>

      <Text style={styles.section}>Exportar dados</Text>
      <Card style={{ padding: 6 }}>
        <Row icon="document-text" color={colors.red} title="Exportar PDF" subtitle="Relatório completo de dias e pagamentos"
          onPress={() => doExport('pdf')} right={busy === 'pdf' ? <ActivityIndicator color={colors.primary} /> : undefined} />
        <View style={styles.sep} />
        <Row icon="grid" color={colors.green} title="Exportar CSV / Excel" subtitle="Planilha dos seus registros"
          onPress={() => doExport('csv')} right={busy === 'csv' ? <ActivityIndicator color={colors.primary} /> : undefined} />
      </Card>

      <Text style={styles.section}>Integrações</Text>
      <Card style={{ padding: 6 }}>
        <Row icon="logo-whatsapp" color="#25D366" title="Compartilhar no WhatsApp" subtitle="Envie seu resumo" onPress={integ.whatsapp} />
        <View style={styles.sep} />
        <Row icon="mail" color={colors.primary} title="Enviar por e-mail" subtitle="Resumo financeiro" onPress={integ.email} />
        <View style={styles.sep} />
        <Row icon="calendar" color={colors.indigo} title="Abrir calendário" subtitle="Acompanhe seus dias" onPress={integ.calendar} />
      </Card>

      <Text style={styles.section}>Conta</Text>
      <Card style={{ padding: 6 }}>
        <Row icon="information-circle" color={colors.textMuted} title="Sobre o app" subtitle="Meu Salário · v1.0.0" onPress={() => Alert.alert('Meu Salário', 'App do funcionário para acompanhar ganhos, dias trabalhados e pagamentos.\n\nSeu acesso é criado pelo administrador do estabelecimento.')} />
        <View style={styles.sep} />
        <Row icon="log-out" color={colors.red} title="Sair da conta" onPress={confirmLogout} right={<View />} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 84, height: 84, borderRadius: 42 },
  avatarFallback: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 12 },
  email: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  section: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 22, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  sep: { height: 1, backgroundColor: colors.border, marginLeft: 62 },
});
