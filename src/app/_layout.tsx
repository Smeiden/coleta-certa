import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Carregando, Tela, Texto, Titulo } from '@/components/ui';
import { AuthProvider, useAuth } from '@/lib/auth';
import { firebaseConfigurado } from '@/lib/firebase';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {firebaseConfigurado ? (
        <AuthProvider>
          <Navegacao />
        </AuthProvider>
      ) : (
        <ConfiguracaoFaltando />
      )}
    </SafeAreaProvider>
  );
}

function Navegacao() {
  const { user, perfil, carregando } = useAuth();
  if (carregando) return <Carregando />;
  const logado = Boolean(user && perfil);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={logado}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="senha" />
      </Stack.Protected>
      <Stack.Protected guard={!logado}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

function ConfiguracaoFaltando() {
  return (
    <Tela>
      <Titulo>Configuração pendente</Titulo>
      <Texto>
        As chaves do Firebase não foram encontradas. Copie o arquivo .env.example para .env,
        preencha com os dados do seu projeto Firebase e reinicie com "npx expo start --clear".
      </Texto>
    </Tela>
  );
}
