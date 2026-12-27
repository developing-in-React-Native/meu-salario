import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../lib/theme';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(''); setLoading(true);
    if (!email || !password) { setError('Preencha e-mail e senha.'); setLoading(false); return; }
    const r = await login(email, password);
    if (r.error) setError(r.error);
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}><Ionicons name="wallet" size={34} color="#fff" /></View>
        <Text style={styles.title}>Meu Salário</Text>
        <Text style={styles.subtitle}>Acompanhe seus ganhos, dias trabalhados e pagamentos</Text>

        <View style={styles.card}>
          {error ? (
            <View style={styles.errorBox}><Ionicons name="alert-circle" size={18} color={colors.red} /><Text style={styles.errorText}>{error}</Text></View>
          ) : null}

          <Text style={styles.label}>E-mail</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
            <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="seu@email.com" placeholderTextColor="#94a3b8" autoCapitalize="none" keyboardType="email-address" />
          </View>

          <Text style={styles.label}>Senha</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
            <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Sua senha" placeholderTextColor="#94a3b8" secureTextEntry={!show} />
            <TouchableOpacity onPress={() => setShow(!show)}><Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} /></TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.btn} onPress={submit} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Entrar</Text>}
          </TouchableOpacity>
        </View>

        <Text style={styles.help}>
          Não consegue entrar? Seu acesso é criado pelo administrador do estabelecimento na opção
          <Text style={{ fontWeight: '700' }}> "Usuários do App"</Text>.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { width: 68, height: 68, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 14 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 6, marginBottom: 24 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 12 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bg, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, height: 50 },
  input: { flex: 1, fontSize: 15, color: colors.text },
  btn: { backgroundColor: colors.primary, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  errorBox: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.redBg, borderRadius: 12, padding: 12, marginBottom: 4 },
  errorText: { flex: 1, color: colors.red, fontSize: 13 },
  help: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 22, lineHeight: 18 },
});
