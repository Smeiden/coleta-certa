// Componentes visuais compartilhados. Seguem o RNF-01 e o Desenho Universal:
// fonte grande, alto contraste, áreas de toque de no mínimo 48px e rótulos
// de acessibilidade para leitores de tela.

import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { StatusRelato } from '@/lib/types';

export const cores = {
  primaria: '#1B5E20',
  primariaClara: '#E8F5E9',
  texto: '#1A1A1A',
  textoSuave: '#4A4A4A',
  borda: '#BDBDBD',
  fundo: '#F6F7F4',
  branco: '#FFFFFF',
  perigo: '#B71C1C',
  perigoClaro: '#FFEBEE',
  aviso: '#E65100',
  avisoClaro: '#FFF3E0',
};

export const COR_STATUS: Record<StatusRelato, string> = {
  'em análise': cores.aviso,
  resolvido: cores.primaria,
  ignorado: '#616161',
};

export function Tela({ children, rolar = true }: { children: ReactNode; rolar?: boolean }) {
  const insets = useSafeAreaInsets();
  const conteudo = <View style={estilos.conteudo}>{children}</View>;
  return (
    <View style={[estilos.tela, { paddingTop: insets.top }]}>
      {rolar ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {conteudo}
        </ScrollView>
      ) : (
        conteudo
      )}
    </View>
  );
}

export function Titulo({ children }: { children: ReactNode }) {
  return (
    <Text style={estilos.titulo} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Subtitulo({ children }: { children: ReactNode }) {
  return (
    <Text style={estilos.subtitulo} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Texto({ children, suave }: { children: ReactNode; suave?: boolean }) {
  return <Text style={[estilos.texto, suave && { color: cores.textoSuave }]}>{children}</Text>;
}

type BotaoProps = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'perigo';
  carregando?: boolean;
  desabilitado?: boolean;
  dica?: string;
};

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  carregando,
  desabilitado,
  dica,
}: BotaoProps) {
  const inativo = desabilitado || carregando;
  const corFundo =
    variante === 'primario' ? cores.primaria : variante === 'perigo' ? cores.perigo : cores.branco;
  const corTexto = variante === 'secundario' ? cores.primaria : cores.branco;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityHint={dica}
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      style={({ pressed }) => [
        estilos.botao,
        { backgroundColor: corFundo, opacity: inativo ? 0.6 : pressed ? 0.85 : 1 },
        variante === 'secundario' && { borderWidth: 2, borderColor: cores.primaria },
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <Text style={[estilos.botaoTexto, { color: corTexto }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

export function Cartao({ children, destaque }: { children: ReactNode; destaque?: boolean }) {
  return (
    <View
      style={[
        estilos.cartao,
        destaque && { borderColor: cores.primaria, backgroundColor: cores.primariaClara },
      ]}
    >
      {children}
    </View>
  );
}

export function Campo({ rotulo, ...props }: { rotulo: string } & TextInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        accessibilityLabel={rotulo}
        placeholderTextColor="#757575"
        style={[estilos.campo, props.multiline && { minHeight: 120, textAlignVertical: 'top' }]}
        {...props}
      />
    </View>
  );
}

/** Grupo de opções em "pílulas" (substitui listas suspensas, mais fáceis de tocar). */
export function Escolha<T extends string | number>({
  rotulo,
  opcoes,
  valor,
  onChange,
}: {
  rotulo: string;
  opcoes: { valor: T; texto: string }[];
  valor: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <View style={{ gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View style={estilos.pilulas}>
        {opcoes.map((o) => {
          const ativo = o.valor === valor;
          return (
            <Pressable
              key={String(o.valor)}
              onPress={() => onChange(o.valor)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={`${rotulo}: ${o.texto}`}
              style={[estilos.pilula, ativo && estilos.pilulaAtiva]}
            >
              <Text style={[estilos.pilulaTexto, ativo && { color: cores.branco }]}>{o.texto}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Mensagem({ texto, tipo = 'erro' }: { texto: string | null; tipo?: 'erro' | 'sucesso' }) {
  if (!texto) return null;
  const erro = tipo === 'erro';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        estilos.mensagem,
        {
          backgroundColor: erro ? cores.perigoClaro : cores.primariaClara,
          borderColor: erro ? cores.perigo : cores.primaria,
        },
      ]}
    >
      <Text style={[estilos.texto, { color: erro ? cores.perigo : cores.primaria }]}>{texto}</Text>
    </View>
  );
}

export function Etiqueta({ texto, cor }: { texto: string; cor: string }) {
  return (
    <View style={[estilos.etiqueta, { backgroundColor: cor }]}>
      <Text style={estilos.etiquetaTexto}>{texto}</Text>
    </View>
  );
}

export function Carregando() {
  return (
    <View style={[estilos.tela, { alignItems: 'center', justifyContent: 'center' }]}>
      <ActivityIndicator size="large" color={cores.primaria} accessibilityLabel="Carregando" />
    </View>
  );
}

/** Confirmação que funciona no celular e no navegador (Alert não funciona na web). */
export function confirmar(titulo: string, mensagem: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(globalThis.confirm?.(`${titulo}\n\n${mensagem}`) ?? false);
  }
  return new Promise((resolve) =>
    Alert.alert(titulo, mensagem, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Confirmar', style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: 20,
    gap: 16,
  },
  titulo: { fontSize: 28, fontWeight: '700', color: cores.texto },
  subtitulo: { fontSize: 21, fontWeight: '700', color: cores.texto, marginTop: 8 },
  texto: { fontSize: 18, lineHeight: 26, color: cores.texto },
  rotulo: { fontSize: 17, fontWeight: '600', color: cores.texto },
  botao: {
    minHeight: 54,
    borderRadius: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoTexto: { fontSize: 18, fontWeight: '700' },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
    gap: 8,
  },
  campo: {
    minHeight: 54,
    borderWidth: 2,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: cores.texto,
    backgroundColor: cores.branco,
  },
  pilulas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pilula: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.branco,
  },
  pilulaAtiva: { backgroundColor: cores.primaria },
  pilulaTexto: { fontSize: 17, fontWeight: '600', color: cores.primaria },
  mensagem: { borderWidth: 1, borderRadius: 12, padding: 12 },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  etiquetaTexto: { color: cores.branco, fontSize: 15, fontWeight: '700' },
});
