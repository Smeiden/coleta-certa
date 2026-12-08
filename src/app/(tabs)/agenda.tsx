import { useState } from 'react';
import { Text, View } from 'react-native';

import { Cartao, Escolha, Tela, Texto, Titulo, cores } from '@/components/ui';
import { agendaDoBloco } from '@/lib/agenda';
import { useAuth } from '@/lib/auth';
import { useAgenda } from '@/lib/db';
import { BLOCOS, DIAS_SEMANA, TIPOS_COLETA, type Bloco } from '@/lib/types';

export default function Agenda() {
  const { perfil } = useAuth();
  const agenda = useAgenda();
  const [bloco, setBloco] = useState<Bloco>(perfil?.bloco ?? 'A');
  const hoje = new Date().getDay();
  const itens = agendaDoBloco(agenda.dados, bloco);

  return (
    <Tela>
      <Titulo>Agenda de coleta</Titulo>
      <Escolha
        rotulo="Bloco"
        opcoes={BLOCOS.map((b) => ({ valor: b, texto: b }))}
        valor={bloco}
        onChange={setBloco}
      />

      {agenda.carregando ? (
        <Texto suave>Carregando…</Texto>
      ) : agenda.erro ? (
        <Texto>{agenda.erro}</Texto>
      ) : (
        DIAS_SEMANA.map((nomeDia, dia) => {
          const doDia = itens.filter((i) => i.diaSemana === dia);
          const ehHoje = dia === hoje;
          return (
            <Cartao key={nomeDia} destaque={ehHoje}>
              <Text style={{ fontSize: 19, fontWeight: '700', color: cores.texto }}>
                {nomeDia}
                {ehHoje ? ' (hoje)' : ''}
              </Text>
              {doDia.length === 0 ? (
                <Texto suave>Sem coleta</Texto>
              ) : (
                doDia.map((i) => (
                  <View key={i.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <Text style={{ fontSize: 24 }} importantForAccessibility="no">
                      {TIPOS_COLETA[i.tipo].emoji}
                    </Text>
                    <Texto>
                      {i.horario} – {TIPOS_COLETA[i.tipo].nome}
                    </Texto>
                  </View>
                ))
              )}
            </Cartao>
          );
        })
      )}
    </Tela>
  );
}
