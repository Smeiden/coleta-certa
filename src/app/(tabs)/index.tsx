import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Botao, Cartao, Etiqueta, Subtitulo, Tela, Texto, Titulo, cores } from '@/components/ui';
import { proximasColetas, quandoTexto } from '@/lib/agenda';
import { useAuth } from '@/lib/auth';
import { formatarDataHora, useAgenda, useComunicados } from '@/lib/db';
import { DIAS_SEMANA, TIPOS_COLETA } from '@/lib/types';

const LINK_AVALIACAO = process.env.EXPO_PUBLIC_FEEDBACK_URL;

export default function Inicio() {
  const { perfil, sair } = useAuth();
  const agenda = useAgenda();
  const comunicados = useComunicados();
  if (!perfil) return null;

  const proximas = proximasColetas(agenda.dados, perfil.bloco).slice(0, 4);
  const avisos = comunicados.dados.filter((c) => c.bloco === 'Todos' || c.bloco === perfil.bloco);
  const primeiroNome = perfil.nome.split(' ')[0];

  return (
    <Tela>
      <Titulo>Olá, {primeiroNome}!</Titulo>
      <Texto suave>
        Bloco {perfil.bloco} · Apartamento {perfil.apartamento}
      </Texto>

      <Subtitulo>Próximas coletas</Subtitulo>
      {agenda.carregando ? (
        <Texto suave>Carregando agenda…</Texto>
      ) : proximas.length === 0 ? (
        <Cartao>
          <Texto>A agenda de coleta ainda não foi cadastrada.</Texto>
        </Cartao>
      ) : (
        proximas.map(({ item, diasAte, data }) => {
          const tipo = TIPOS_COLETA[item.tipo];
          const urgente = diasAte <= 1;
          return (
            <Cartao key={`${item.id}-${data.toISOString()}`} destaque={urgente}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontSize: 34 }} importantForAccessibility="no">
                  {tipo.emoji}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: cores.texto }}>
                    {quandoTexto(diasAte, DIAS_SEMANA[item.diaSemana])} · {item.horario}
                  </Text>
                  <Texto>{tipo.nome}</Texto>
                  <Texto suave>{tipo.descricao}</Texto>
                </View>
              </View>
              {diasAte === 1 && (
                <Texto>🔔 Lembrete: deixe o lixo separado ainda hoje à noite.</Texto>
              )}
            </Cartao>
          );
        })
      )}

      <Subtitulo>Comunicados</Subtitulo>
      {avisos.length === 0 ? (
        <Texto suave>Nenhum comunicado no momento.</Texto>
      ) : (
        avisos.map((c) => (
          <Cartao key={c.id}>
            <Etiqueta
              texto={c.bloco === 'Todos' ? 'Todos os blocos' : `Bloco ${c.bloco}`}
              cor={cores.primaria}
            />
            <Text style={{ fontSize: 19, fontWeight: '700', color: cores.texto }}>{c.titulo}</Text>
            <Texto>{c.texto}</Texto>
            <Texto suave>{formatarDataHora(c.criadoEm)}</Texto>
          </Cartao>
        ))
      )}

      {LINK_AVALIACAO ? (
        <>
          <Subtitulo>Sua opinião</Subtitulo>
          <Texto suave>Conte o que achou do app. Leva menos de 2 minutos.</Texto>
          <Botao
            titulo="Avaliar o aplicativo"
            variante="secundario"
            dica="Abre um formulário no navegador"
            onPress={() => Linking.openURL(LINK_AVALIACAO)}
          />
        </>
      ) : null}

      <View style={{ marginTop: 16, gap: 12 }}>
        <Botao
          titulo="Alterar senha"
          variante="secundario"
          onPress={() => router.navigate('/senha')}
        />
        <Botao titulo="Sair da conta" variante="secundario" onPress={sair} />
      </View>
    </Tela>
  );
}
