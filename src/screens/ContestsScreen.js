import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, RefreshControl, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fmtDate } from '../lib/theme';
import { Card, Loading, Empty, Badge } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getContests, createContest } from '../services/data';

const STATUS = { aberta: { label: 'Aberta', bg: colors.amberBg, color: colors.amber }, respondida: { label: 'Respondida', bg: '#DBEAFE', color: colors.primary }, resolvida: { label: 'Resolvida', bg: colors.greenBg, color: colors.green } };

export default function ContestsScreen() {
  const { employee } = useAuth();
  const [rows, setRows] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', type: 'duvida' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => { if (employee) setRows(await getContests(employee.id)); }, [employee]);
  useEffect(() => { load(); }, [load]);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const submit = async () => {
    if (!form.title.trim()) { Alert.alert('Atenção', 'Informe um título.'); return; }
    setSaving(true);
    const { error } = await createContest({ employeeId: employee.id, ...form });
    setSaving(false);
    if (error) { Alert.alert('Erro', error); return; }
    setOpen(false); setForm({ title: '', description: '', type: 'duvida' }); load();
  };

  if (!rows) return <Loading />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={rows} keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={<Empty icon={<Ionicons name="chatbubbles-outline" size={42} color={colors.border} />} title="Nenhuma contestação" subtitle="Tem uma dúvida sobre um pagamento? Abra uma contestação." />}
        renderItem={({ item }) => {
          const s = STATUS[item.status] || STATUS.aberta;
          return (
            <Card style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={styles.title}>{item.title}</Text>
                <Badge text={s.label} bg={s.bg} color={s.color} />
              </View>
              {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
              {item.admin_response ? <View style={styles.answer}><Text style={styles.answerLabel}>Resposta do admin</Text><Text style={styles.answerText}>{item.admin_response}</Text></View> : null}
              <Text style={styles.date}>{fmtDate(item.created_at)}</Text>
            </Card>
          );
        }}
      />
      <TouchableOpacity style={styles.fab} onPress={() => setOpen(true)} activeOpacity={0.85}><Ionicons name="add" size={28} color="#fff" /></TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView style={styles.modalWrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modal}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>Nova contestação</Text>
              <TouchableOpacity onPress={() => setOpen(false)}><Ionicons name="close" size={24} color={colors.textMuted} /></TouchableOpacity>
            </View>
            <Text style={styles.label}>Tipo</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[['duvida', 'Dúvida'], ['erro', 'Erro'], ['outro', 'Outro']].map(([v, l]) => (
                <TouchableOpacity key={v} onPress={() => setForm({ ...form, type: v })} style={[styles.chip, form.type === v && styles.chipActive]}>
                  <Text style={[styles.chipText, form.type === v && { color: '#fff' }]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Título</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={(t) => setForm({ ...form, title: t })} placeholder="Ex.: Pagamento do dia 10" placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>Descrição</Text>
            <TextInput style={[styles.input, { height: 96, textAlignVertical: 'top' }]} value={form.description} onChangeText={(t) => setForm({ ...form, description: t })} placeholder="Explique sua dúvida ou o problema…" placeholderTextColor="#94a3b8" multiline />
            <TouchableOpacity style={styles.send} onPress={submit} disabled={saving}><Text style={styles.sendText}>{saving ? 'Enviando…' : 'Enviar'}</Text></TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '700', color: colors.text, flex: 1, marginRight: 8 },
  desc: { fontSize: 13, color: colors.textMuted, marginTop: 6 },
  answer: { backgroundColor: '#EFF6FF', borderRadius: 10, padding: 10, marginTop: 10 },
  answerLabel: { fontSize: 11, fontWeight: '700', color: colors.primary },
  answerText: { fontSize: 13, color: colors.text, marginTop: 2 },
  date: { fontSize: 11, color: colors.textMuted, marginTop: 8 },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  modal: { backgroundColor: colors.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingBottom: 34 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: colors.bg, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12, fontSize: 15, color: colors.text },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text, fontWeight: '600' },
  send: { backgroundColor: colors.primary, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  sendText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
