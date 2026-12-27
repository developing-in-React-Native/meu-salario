import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, brl, fmtDate } from '../lib/theme';
import { Card, Loading, Empty, Badge } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getPayments } from '../services/data';

const METHOD = { pix: { icon: 'qr-code', label: 'PIX' }, dinheiro: { icon: 'cash', label: 'Dinheiro' }, cartao: { icon: 'card', label: 'Cartão' }, transferencia: { icon: 'swap-horizontal', label: 'Transferência' } };

export default function PaymentsScreen() {
  const { employee } = useAuth();
  const [rows, setRows] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => { if (employee) setRows(await getPayments(employee.id)); }, [employee]);
  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (!rows) return <Loading />;
  const total = rows.reduce((a, p) => a + Number(p.amount || 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>{rows.length} pagamentos · total recebido</Text>
        <Text style={styles.summaryValue}>{brl(total)}</Text>
      </View>
      <FlatList
        data={rows} keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingTop: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<Empty icon={<Ionicons name="wallet-outline" size={42} color={colors.border} />} title="Nenhum pagamento" subtitle="Seus pagamentos aparecem aqui." />}
        renderItem={({ item }) => {
          const m = METHOD[item.payment_method] || { icon: 'wallet', label: item.payment_method || 'Pagamento' };
          return (
            <Card style={styles.item}>
              <View style={styles.icon}><Ionicons name={m.icon} size={18} color={colors.green} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{fmtDate(item.payment_date)}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                  <Badge text={m.label} bg="#EFF6FF" color={colors.primary} />
                  {item.payment_type ? <Badge text={item.payment_type} bg={colors.bg} color={colors.textMuted} /> : null}
                </View>
                {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
              </View>
              <Text style={styles.itemValue}>{brl(item.amount)}</Text>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { padding: 16, paddingBottom: 8 },
  summaryLabel: { color: colors.textMuted, fontSize: 13 },
  summaryValue: { color: colors.green, fontSize: 26, fontWeight: '800', marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.greenBg, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  notes: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  itemValue: { fontSize: 15, fontWeight: '800', color: colors.green },
});
