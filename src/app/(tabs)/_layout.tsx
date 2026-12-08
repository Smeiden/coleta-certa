import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { cores } from '@/components/ui';
import { useAuth } from '@/lib/auth';

function Icone({ emoji }: { emoji: string }) {
  return (
    <Text style={{ fontSize: 22 }} accessibilityElementsHidden importantForAccessibility="no">
      {emoji}
    </Text>
  );
}

export default function TabsLayout() {
  const { perfil } = useAuth();
  const ehAdmin = perfil?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSuave,
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
        tabBarStyle: { minHeight: 64 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', tabBarIcon: () => <Icone emoji="🏠" /> }}
      />
      <Tabs.Screen
        name="residuos"
        options={{ title: 'Separar', tabBarIcon: () => <Icone emoji="♻️" /> }}
      />
      <Tabs.Screen
        name="agenda"
        options={{ title: 'Agenda', tabBarIcon: () => <Icone emoji="📅" /> }}
      />
      <Tabs.Screen
        name="relatar"
        options={{ title: 'Relatar', tabBarIcon: () => <Icone emoji="💬" /> }}
      />
      {/* Tela fora da barra de abas, aberta pelo botão na tela inicial. */}
      <Tabs.Screen name="senha" options={{ href: null, title: 'Alterar senha' }} />
      <Tabs.Protected guard={ehAdmin}>
        <Tabs.Screen
          name="admin"
          options={{ title: 'Admin', tabBarIcon: () => <Icone emoji="🛠️" /> }}
        />
      </Tabs.Protected>
    </Tabs>
  );
}
