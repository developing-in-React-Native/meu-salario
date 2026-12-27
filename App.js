import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { colors } from './src/lib/theme';
import { Loading } from './src/components/ui';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import WorkDaysScreen from './src/screens/WorkDaysScreen';
import PaymentsScreen from './src/screens/PaymentsScreen';
import ChartsScreen from './src/screens/ChartsScreen';
import ContestsScreen from './src/screens/ContestsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const ICONS = {
  Início: 'home',
  Dias: 'calendar',
  Pagamentos: 'wallet',
  Gráficos: 'stats-chart',
  Contestar: 'chatbubbles',
  Perfil: 'person',
};

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, card: '#fff', text: colors.text, border: colors.border, primary: colors.primary } };

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.card, borderBottomColor: colors.border },
        headerTitleStyle: { fontWeight: '800', color: colors.text },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: colors.border, height: 62, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons name={focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Início" component={HomeScreen} options={{ title: 'Meu Salário' }} />
      <Tab.Screen name="Dias" component={WorkDaysScreen} options={{ title: 'Dias trabalhados' }} />
      <Tab.Screen name="Pagamentos" component={PaymentsScreen} />
      <Tab.Screen name="Gráficos" component={ChartsScreen} />
      <Tab.Screen name="Contestar" component={ContestsScreen} options={{ title: 'Contestações' }} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { loading, isAuthenticated } = useAuth();
  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg }}><Loading text="Carregando…" /></View>;
  return isAuthenticated ? <Tabs /> : <LoginScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <Root />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
