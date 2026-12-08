import { useState } from 'react';
import { Text } from 'react-native';

import {
  Botao,
  Campo,
  Cartao,
  Escolha,
  Etiqueta,
  Mensagem,
  Subtitulo,
  Tela,
  Texto,
  Titulo,
  COR_STATUS,
  cores,
} from '@/components/ui';
import { mensagemDeErro, useAuth } from '@/lib/auth';
import { criarRelato, formatarDataHora, useMeusRelatos } from '@/lib/db';
import type { TipoRelato } from '@/lib/types';

export default function Relatar() {
  const { perfil } = useAuth();
  const meus = useMeusRelatos(perfil?.uid ?? '');
  const [tipo, setTipo] = useState<TipoRelato>('irregularidade');
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  if (!perfil) return null;

  async function enviar() {
    setErro(null);
    setSucesso(null);
    if (texto.trim().length < 5) return setErro('Escreva um pouco mais sobre o que aconteceu.');
    setEnviando(true);
    try {
      await criarRelato(perfil!, tipo, texto);
      setTexto('');
      setSucesso('Enviado! O administrador vai analisar.');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Titulo>Relatar ou sugerir</Titulo>
      <Texto suave>Ex.: "A lixeira de vidro do bloco D está cheia".</Texto>

      <Cartao>
        <Escolha
          rotulo="Tipo"
          opcoes={[
            { valor: 'irregularidade', texto: 'Problema' },
            { valor: 'sugestao', texto: 'Sugestão' },
          ]}
          valor={tipo}
          onChange={setTipo}
        />
        <Campo
          rotulo="Descreva"
          multiline
          maxLength={500}
          value={texto}
          onChangeText={setTexto}
        />
        <Mensagem texto={erro} />
        <Mensagem texto={sucesso} tipo="sucesso" />
        <Botao titulo="Enviar" onPress={enviar} carregando={enviando} />
      </Cartao>

      <Subtitulo>Meus envios</Subtitulo>
      {meus.carregando ? (
        <Texto suave>Carregando…</Texto>
      ) : meus.dados.length === 0 ? (
        <Texto suave>Você ainda não enviou nada.</Texto>
      ) : (
        meus.dados.map((r) => (
          <Cartao key={r.id}>
            <Etiqueta texto={r.status} cor={COR_STATUS[r.status]} />
            <Text style={{ fontSize: 17, fontWeight: '700', color: cores.texto }}>
              {r.tipo === 'sugestao' ? 'Sugestão' : 'Problema'}
            </Text>
            <Texto>{r.texto}</Texto>
            <Texto suave>{formatarDataHora(r.criadoEm)}</Texto>
          </Cartao>
        ))
      )}
    </Tela>
  );
}
