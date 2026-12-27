import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, brl, fmtDate } from '../lib/theme';
import { Card, Loading, Empty } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getWorkDays } from '../services/data';

export default function WorkDaysScreen() {
  const { employee } = useAuth();
  const [rows, setRows] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => { if (employee) setRows(await getWorkDays(employee.id)); }, [employee]);
  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (!rows) return <Loading />;
  const total = rows.reduce((a, w) => a + Number(w.salary || 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>{rows.length} dias trabalhados · total</Text>
        <Text style={styles.summaryValue}>{brl(total)}</Text>
      </View>
      <FlatList
        data={rows} keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingTop: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<Empty icon={<Ionicons name="calendar-outline" size={42} color={colors.border} />} title="Nenhum dia registrado" subtitle="Os dias trabalhados aparecem aqui." />}
        renderItem={({ item }) => (
          <Card style={styles.item}>
            <View style={styles.dateBox}><Ionicons name="calendar" size={18} color={colors.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{fmtDate(item.work_date)}</Text>
              <Text style={styles.itemSub}>
                {item.shift ? `${item.shift} · ` : ''}{item.start_time && item.end_time ? `${item.start_time}–${item.end_time}` : 'Diária'}
                {Number(item.advance_amount) > 0 ? ` · Vale ${brl(item.advance_amount)}` : ''}
              </Text>
            </View>
            <Text style={styles.itemValue}>{brl(item.salary)}</Text>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { padding: 16, paddingBottom: 8 },
  summaryLabel: { color: colors.textMuted, fontSize: 13 },
  summaryValue: { color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  dateBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  itemSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  itemValue: { fontSize: 15, fontWeight: '800', color: colors.green },
});
