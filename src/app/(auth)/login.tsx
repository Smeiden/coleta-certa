import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Botao, Campo, Cartao, Escolha, Mensagem, Tela, Texto, Titulo, cores } from '@/components/ui';
import { mensagemDeErro, useAuth } from '@/lib/auth';
import { BLOCOS, type Bloco } from '@/lib/types';

export default function Login() {
  const { entrar } = useAuth();
  const [bloco, setBloco] = useState<Bloco | null>(null);
  const [apartamento, setApartamento] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function aoEntrar() {
    setErro(null);
    if (!bloco) return setErro('Escolha o seu bloco.');
    if (!/^\d{1,4}$/.test(apartamento.trim())) return setErro('Digite o número do apartamento.');
    if (!senha) return setErro('Digite a sua senha.');
    setEnviando(true);
    try {
      await entrar(bloco, apartamento, senha);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <View style={{ alignItems: 'center', gap: 4, marginTop: 24 }}>
        <Text style={{ fontSize: 56 }} accessibilityElementsHidden importantForAccessibility="no">
          ♻️
        </Text>
        <Titulo>Coleta Certa</Titulo>
        <Text style={{ fontSize: 18, color: cores.textoSuave, textAlign: 'center' }}>
          Separe certo e saiba o dia de cada coleta
        </Text>
      </View>

      <Cartao>
        <Escolha
          rotulo="Bloco"
          opcoes={BLOCOS.map((b) => ({ valor: b, texto: b }))}
          valor={bloco}
          onChange={setBloco}
        />
        <Campo
          rotulo="Apartamento"
          placeholder="Ex.: 203"
          keyboardType="number-pad"
          maxLength={4}
          value={apartamento}
          onChangeText={setApartamento}
        />
        <Campo
          rotulo="Senha"
          secureTextEntry
          autoCapitalize="none"
          value={senha}
          onChangeText={setSenha}
          onSubmitEditing={aoEntrar}
        />
        <Mensagem texto={erro} />
        <Botao titulo="Entrar" onPress={aoEntrar} carregando={enviando} />
      </Cartao>

      <Texto suave>Primeira vez aqui?</Texto>
      <Botao
        titulo="Criar cadastro"
        variante="secundario"
        onPress={() => router.push('/cadastro')}
      />
    </Tela>
  );
}
