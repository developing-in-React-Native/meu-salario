import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { colors, brl } from '../lib/theme';
import { Card, StatCard, Loading } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getSummary, monthlySeries } from '../services/data';

const W = Dimensions.get('window').width;

export default function HomeScreen() {
  const { employee } = useAuth();
  const [sum, setSum] = useState(null);
  const [series, setSeries] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!employee) return;
    const s = await getSummary(employee.id);
    setSum(s);
    setSeries(monthlySeries(s.wd, s.pay, 6));
  }, [employee]);

  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (!sum) return <Loading text="Carregando seus dados…" />;

  const emDia = sum.remaining <= 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>

      {/* Saldo a receber */}
      <Card style={styles.hero}>
        <Text style={styles.heroLabel}>A receber</Text>
        <Text style={styles.heroValue}>{brl(Math.max(0, sum.remaining))}</Text>
        <View style={styles.heroRow}>
          <View><Text style={styles.heroSmallLabel}>Total ganho</Text><Text style={styles.heroSmall}>{brl(sum.totalSalary)}</Text></View>
          <View style={styles.heroDivider} />
          <View><Text style={styles.heroSmallLabel}>Já recebido</Text><Text style={styles.heroSmall}>{brl(sum.totalPaid + sum.totalAdvance)}</Text></View>
        </View>
      </Card>

      {/* KPIs */}
      <View style={styles.kpis}>
        <StatCard label="Dias trabalhados" value={sum.daysWorked} icon={<Ionicons name="calendar" size={18} color={colors.primary} />} />
        <StatCard label="Pagamentos" value={sum.payments} color={colors.green} icon={<Ionicons name="wallet" size={18} color={colors.green} />} />
        <StatCard label="Vales" value={brl(sum.totalAdvance)} color={colors.amber} icon={<Ionicons name="cash" size={18} color={colors.amber} />} />
      </View>

      {/* Gráfico */}
      <Text style={styles.section}>Ganhos x Recebidos (6 meses)</Text>
      <Card style={{ paddingHorizontal: 4, paddingVertical: 12 }}>
        {series && series.earn.some((v) => v > 0) ? (
          <LineChart
            data={{ labels: series.labels, datasets: [
              { data: series.earn, color: () => colors.primary, strokeWidth: 3 },
              { data: series.paid, color: () => colors.green, strokeWidth: 3 },
            ], legend: ['Ganho', 'Recebido'] }}
            width={W - 40} height={210} withInnerLines={false}
            chartConfig={{
              backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', decimalPlaces: 0,
              color: (o = 1) => `rgba(37,99,235,${o})`, labelColor: () => colors.textMuted,
              propsForDots: { r: '4' },
            }}
            bezier style={{ borderRadius: 12 }} formatYLabel={(y) => (y >= 1000 ? `${Math.round(y / 1000)}k` : y)} />
        ) : (
          <Text style={{ color: colors.textMuted, textAlign: 'center', padding: 24 }}>Ainda não há dados suficientes para o gráfico.</Text>
        )}
      </Card>

      {/* Status */}
      <Text style={styles.section}>Seu status</Text>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={[styles.statusIcon, { backgroundColor: emDia ? colors.greenBg : colors.amberBg }]}>
          <Ionicons name={emDia ? 'checkmark-circle' : 'time'} size={26} color={emDia ? colors.green : colors.amber} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{emDia ? 'Pagamento em dia!' : 'Pagamento pendente'}</Text>
          <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>{emDia ? 'Você não tem valores pendentes.' : `Você tem ${brl(sum.remaining)} a receber.`}</Text>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primary, borderColor: colors.primary },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  heroValue: { color: '#fff', fontSize: 36, fontWeight: '800', marginTop: 4 },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  heroDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.25)', marginHorizontal: 18 },
  heroSmallLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  heroSmall: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 2 },
  kpis: { flexDirection: 'row', gap: 10, marginTop: 14 },
  section: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 22, marginBottom: 10 },
  statusIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
