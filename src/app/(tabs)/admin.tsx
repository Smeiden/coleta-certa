import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  Botao,
  COR_STATUS,
  Campo,
  Cartao,
  Escolha,
  Etiqueta,
  Mensagem,
  Subtitulo,
  Tela,
  Texto,
  Titulo,
  confirmar,
  cores,
} from '@/components/ui';
import { mensagemDeErro, useAuth } from '@/lib/auth';
import {
  adicionarAgenda,
  alterarPapel,
  alterarStatusRelato,
  criarAgendaExemplo,
  enviarComunicado,
  formatarDataHora,
  removerAgenda,
  removerComunicado,
  removerMorador,
  useAcessos,
  useAgenda,
  useComunicados,
  useMoradores,
  useTodosRelatos,
} from '@/lib/db';
import {
  BLOCOS,
  DIAS_SEMANA,
  STATUS_RELATO,
  TIPOS_COLETA,
  type BlocoAlvo,
  type TipoColeta,
} from '@/lib/types';

type Secao = 'relatos' | 'agenda' | 'comunicados' | 'moradores' | 'acessos';

const OPCOES_BLOCO_ALVO: { valor: BlocoAlvo; texto: string }[] = [
  { valor: 'Todos', texto: 'Todos' },
  ...BLOCOS.map((b) => ({ valor: b as BlocoAlvo, texto: b })),
];

export default function Admin() {
  const [secao, setSecao] = useState<Secao>('relatos');
  return (
    <Tela>
      <Titulo>Administração</Titulo>
      <Escolha
        rotulo="Seção"
        opcoes={[
          { valor: 'relatos', texto: 'Relatos' },
          { valor: 'agenda', texto: 'Agenda' },
          { valor: 'comunicados', texto: 'Comunicados' },
          { valor: 'moradores', texto: 'Moradores' },
          { valor: 'acessos', texto: 'Acessos' },
        ]}
        valor={secao}
        onChange={setSecao}
      />
      {secao === 'relatos' && <SecaoRelatos />}
      {secao === 'agenda' && <SecaoAgenda />}
      {secao === 'comunicados' && <SecaoComunicados />}
      {secao === 'moradores' && <SecaoMoradores />}
      {secao === 'acessos' && <SecaoAcessos />}
    </Tela>
  );
}

// RF-11 -----------------------------------------------------------------------
function SecaoRelatos() {
  const relatos = useTodosRelatos();
  if (relatos.carregando) return <Texto suave>Carregando…</Texto>;
  if (relatos.dados.length === 0) return <Texto suave>Nenhum relato recebido.</Texto>;
  return (
    <>
      {relatos.dados.map((r) => (
        <Cartao key={r.id}>
          <Etiqueta texto={r.status} cor={COR_STATUS[r.status]} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: cores.texto }}>
            {r.tipo === 'sugestao' ? 'Sugestão' : 'Problema'} · {r.nome} (bloco {r.bloco}, ap.{' '}
            {r.apartamento})
          </Text>
          <Texto>{r.texto}</Texto>
          <Texto suave>{formatarDataHora(r.criadoEm)}</Texto>
          <Escolha
            rotulo="Alterar status"
            opcoes={STATUS_RELATO.map((s) => ({ valor: s, texto: s }))}
            valor={r.status}
            onChange={(s) => alterarStatusRelato(r.id, s)}
          />
        </Cartao>
      ))}
    </>
  );
}

// RF-08 -----------------------------------------------------------------------
function SecaoAgenda() {
  const agenda = useAgenda();
  const [bloco, setBloco] = useState<BlocoAlvo>('Todos');
  const [dia, setDia] = useState<number>(1);
  const [tipo, setTipo] = useState<TipoColeta>('seletiva');
  const [horario, setHorario] = useState('19:00');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function adicionar() {
    setErro(null);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario.trim())) {
      return setErro('Horário no formato HH:MM, ex.: 19:00');
    }
    setEnviando(true);
    try {
      await adicionarAgenda({ bloco, diaSemana: dia, tipo, horario: horario.trim() });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  const ordenada = [...agenda.dados].sort(
    (a, b) => a.diaSemana - b.diaSemana || a.horario.localeCompare(b.horario),
  );

  return (
    <>
      <Cartao>
        <Subtitulo>Nova coleta</Subtitulo>
        <Escolha rotulo="Bloco" opcoes={OPCOES_BLOCO_ALVO} valor={bloco} onChange={setBloco} />
        <Escolha
          rotulo="Dia"
          opcoes={DIAS_SEMANA.map((d, i) => ({ valor: i, texto: d.slice(0, 3) }))}
          valor={dia}
          onChange={setDia}
        />
        <Escolha
          rotulo="Tipo"
          opcoes={(Object.keys(TIPOS_COLETA) as TipoColeta[]).map((t) => ({
            valor: t,
            texto: TIPOS_COLETA[t].nome,
          }))}
          valor={tipo}
          onChange={setTipo}
        />
        <Campo rotulo="Horário" value={horario} onChangeText={setHorario} maxLength={5} />
        <Mensagem texto={erro} />
        <Botao titulo="Adicionar à agenda" onPress={adicionar} carregando={enviando} />
      </Cartao>

      {!agenda.carregando && agenda.dados.length === 0 && (
        <Botao
          titulo="Criar agenda de exemplo"
          variante="secundario"
          dica="Cria coletas padrão para todos os blocos, que você pode ajustar depois"
          onPress={() => criarAgendaExemplo().catch((e) => setErro(mensagemDeErro(e)))}
        />
      )}

      {ordenada.map((i) => (
        <Cartao key={i.id}>
          <Texto>
            {TIPOS_COLETA[i.tipo].emoji} {DIAS_SEMANA[i.diaSemana]} às {i.horario} –{' '}
            {TIPOS_COLETA[i.tipo].nome} ({i.bloco === 'Todos' ? 'todos os blocos' : `bloco ${i.bloco}`})
          </Texto>
          <Botao
            titulo="Remover"
            variante="perigo"
            onPress={async () => {
              if (await confirmar('Remover coleta', 'Tem certeza?')) await removerAgenda(i.id);
            }}
          />
        </Cartao>
      ))}
    </>
  );
}

// RF-09 -----------------------------------------------------------------------
function SecaoComunicados() {
  const comunicados = useComunicados();
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [bloco, setBloco] = useState<BlocoAlvo>('Todos');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setErro(null);
    setSucesso(null);
    if (!titulo.trim() || !texto.trim()) return setErro('Preencha o título e a mensagem.');
    setEnviando(true);
    try {
      await enviarComunicado(titulo, texto, bloco);
      setTitulo('');
      setTexto('');
      setSucesso('Comunicado publicado.');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <Cartao>
        <Subtitulo>Novo comunicado</Subtitulo>
        <Campo rotulo="Título" value={titulo} onChangeText={setTitulo} maxLength={80} />
        <Campo rotulo="Mensagem" multiline value={texto} onChangeText={setTexto} maxLength={600} />
        <Escolha rotulo="Para" opcoes={OPCOES_BLOCO_ALVO} valor={bloco} onChange={setBloco} />
        <Mensagem texto={erro} />
        <Mensagem texto={sucesso} tipo="sucesso" />
        <Botao titulo="Publicar" onPress={enviar} carregando={enviando} />
      </Cartao>

      {comunicados.dados.map((c) => (
        <Cartao key={c.id}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: cores.texto }}>{c.titulo}</Text>
          <Texto>{c.texto}</Texto>
          <Texto suave>
            {c.bloco === 'Todos' ? 'Todos os blocos' : `Bloco ${c.bloco}`} ·{' '}
            {formatarDataHora(c.criadoEm)}
          </Texto>
          <Botao
            titulo="Remover"
            variante="perigo"
            onPress={async () => {
              if (await confirmar('Remover comunicado', 'Tem certeza?')) {
                await removerComunicado(c.id);
              }
            }}
          />
        </Cartao>
      ))}
    </>
  );
}

// RF-07 -----------------------------------------------------------------------
function SecaoMoradores() {
  const { perfil } = useAuth();
  const moradores = useMoradores();
  if (moradores.carregando) return <Texto suave>Carregando…</Texto>;
  return (
    <>
      <Texto suave>{moradores.dados.length} cadastro(s)</Texto>
      {moradores.dados.map((m) => {
        const souEu = m.uid === perfil?.uid;
        return (
          <Cartao key={m.uid}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: cores.texto }}>
              {m.nome} {souEu ? '(você)' : ''}
            </Text>
            <Texto>
              Bloco {m.bloco} · Apartamento {m.apartamento}
            </Texto>
            <Texto suave>Cadastrado em {formatarDataHora(m.criadoEm)}</Texto>
            {!souEu && (
              <>
                <Escolha
                  rotulo="Perfil"
                  opcoes={[
                    { valor: 'morador', texto: 'Morador' },
                    { valor: 'admin', texto: 'Administrador' },
                  ]}
                  valor={m.role}
                  onChange={(r) => alterarPapel(m.uid, r)}
                />
                <Botao
                  titulo="Remover cadastro"
                  variante="perigo"
                  onPress={async () => {
                    if (await confirmar('Remover morador', `Remover o cadastro de ${m.nome}?`)) {
                      await removerMorador(m.uid);
                    }
                  }}
                />
              </>
            )}
          </Cartao>
        );
      })}
    </>
  );
}

// Fluxo de dados (evidência exigida pelo roteiro da Atividade IV) ------------
function SecaoAcessos() {
  const acessos = useAcessos();
  if (acessos.carregando) return <Texto suave>Carregando…</Texto>;
  const pessoas = new Set(acessos.dados.map((a) => a.uid)).size;
  return (
    <>
      <Cartao destaque>
        <Texto>
          {acessos.dados.length} acesso(s) de {pessoas} morador(es)
        </Texto>
      </Cartao>
      {acessos.dados.map((a) => (
        <View
          key={a.id}
          style={{
            borderBottomWidth: 1,
            borderColor: cores.borda,
            paddingVertical: 10,
            gap: 2,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: '700', color: cores.texto }}>
            {a.nome} – bloco {a.bloco}, ap. {a.apartamento}
          </Text>
          <Texto suave>
            {formatarDataHora(a.data)} · {a.plataforma === 'web' ? 'navegador' : a.plataforma}
          </Texto>
        </View>
      ))}
    </>
  );
}
