import { router } from 'expo-router';
import { useState } from 'react';

import { Botao, Campo, Cartao, Escolha, Mensagem, Tela, Texto, Titulo } from '@/components/ui';
import { mensagemDeErro, useAuth } from '@/lib/auth';
import { BLOCOS, type Bloco } from '@/lib/types';

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState('');
  const [bloco, setBloco] = useState<Bloco | null>(null);
  const [apartamento, setApartamento] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function aoCadastrar() {
    setErro(null);
    if (nome.trim().length < 2) return setErro('Digite o seu nome.');
    if (!bloco) return setErro('Escolha o seu bloco.');
    if (!/^\d{1,4}$/.test(apartamento.trim())) return setErro('Digite o número do apartamento.');
    if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.');
    if (senha !== confirmacao) return setErro('As senhas não são iguais.');
    setEnviando(true);
    try {
      await cadastrar(nome, bloco, apartamento, senha);
      // Ao concluir, o layout raiz leva o morador para a tela inicial.
    } catch (e) {
      setErro(mensagemDeErro(e));
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Titulo>Criar cadastro</Titulo>
      <Texto suave>Use o seu bloco e apartamento para entrar no app.</Texto>

      <Cartao>
        <Campo
          rotulo="Seu nome"
          placeholder="Ex.: Maria"
          autoCapitalize="words"
          value={nome}
          onChangeText={setNome}
        />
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
          rotulo="Crie uma senha (mínimo 6 caracteres)"
          secureTextEntry
          autoCapitalize="none"
          value={senha}
          onChangeText={setSenha}
        />
        <Campo
          rotulo="Repita a senha"
          secureTextEntry
          autoCapitalize="none"
          value={confirmacao}
          onChangeText={setConfirmacao}
          onSubmitEditing={aoCadastrar}
        />
        <Mensagem texto={erro} />
        <Botao titulo="Cadastrar" onPress={aoCadastrar} carregando={enviando} />
      </Cartao>

      <Botao titulo="Voltar para entrar" variante="secundario" onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))} />
    </Tela>
  );
}
