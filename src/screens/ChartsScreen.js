import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { BarChart, ProgressChart } from 'react-native-chart-kit';
import { colors, brl } from '../lib/theme';
import { Card, Loading } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getSummary, monthlySeries } from '../services/data';

const W = Dimensions.get('window').width;
const cfg = { backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', decimalPlaces: 0, color: (o = 1) => `rgba(37,99,235,${o})`, labelColor: () => colors.textMuted };

export default function ChartsScreen() {
  const { employee } = useAuth();
  const [sum, setSum] = useState(null);
  const [series, setSeries] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!employee) return;
    const s = await getSummary(employee.id);
    setSum(s); setSeries(monthlySeries(s.wd, s.pay, 6));
  }, [employee]);
  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (!sum) return <Loading />;
  const pct = sum.totalSalary > 0 ? Math.min(1, (sum.totalPaid + sum.totalAdvance) / sum.totalSalary) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>

      <Text style={styles.section}>Quanto você já recebeu</Text>
      <Card style={{ alignItems: 'center' }}>
        <ProgressChart data={{ data: [pct] }} width={W - 64} height={170} strokeWidth={16} radius={56} hideLegend
          chartConfig={{ ...cfg, color: (o = 1) => `rgba(5,150,105,${o})` }} />
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.green, marginTop: -8 }}>{Math.round(pct * 100)}%</Text>
        <Text style={{ color: colors.textMuted, fontSize: 13 }}>{brl(sum.totalPaid + sum.totalAdvance)} de {brl(sum.totalSalary)}</Text>
      </Card>

      <Text style={styles.section}>Ganhos por mês</Text>
      <Card style={{ paddingHorizontal: 0 }}>
        <BarChart data={{ labels: series.labels, datasets: [{ data: series.earn }] }} width={W - 32} height={220}
          fromZero showValuesOnTopOfBars yAxisLabel="R$" chartConfig={{ ...cfg, barPercentage: 0.6 }} style={{ borderRadius: 12 }} formatYLabel={(y) => (y >= 1000 ? `${Math.round(y / 1000)}k` : y)} />
      </Card>

      <Text style={styles.section}>Recebido por mês</Text>
      <Card style={{ paddingHorizontal: 0 }}>
        <BarChart data={{ labels: series.labels, datasets: [{ data: series.paid }] }} width={W - 32} height={220}
          fromZero showValuesOnTopOfBars yAxisLabel="R$" chartConfig={{ ...cfg, color: (o = 1) => `rgba(5,150,105,${o})`, barPercentage: 0.6 }} style={{ borderRadius: 12 }} formatYLabel={(y) => (y >= 1000 ? `${Math.round(y / 1000)}k` : y)} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 18, marginBottom: 10 },
});
