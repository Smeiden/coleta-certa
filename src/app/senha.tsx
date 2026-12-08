import { router } from 'expo-router';
import { useState } from 'react';

import { Botao, Campo, Cartao, Mensagem, Tela, Texto, Titulo } from '@/components/ui';
import { mensagemDeErro, useAuth } from '@/lib/auth';

export default function AlterarSenha() {
  const { alterarSenha } = useAuth();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    setErro(null);
    setSucesso(null);
    if (!atual) return setErro('Digite a sua senha atual.');
    if (nova.length < 6) return setErro('A nova senha precisa ter pelo menos 6 caracteres.');
    if (nova !== confirmacao) return setErro('As novas senhas não são iguais.');
    if (nova === atual) return setErro('A nova senha precisa ser diferente da atual.');
    setEnviando(true);
    try {
      await alterarSenha(atual, nova);
      setAtual('');
      setNova('');
      setConfirmacao('');
      setSucesso('Senha alterada! Use a nova senha no próximo acesso.');
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setErro(
        code === 'auth/invalid-credential' || code === 'auth/wrong-password'
          ? 'A senha atual está incorreta.'
          : mensagemDeErro(e),
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Titulo>Alterar senha</Titulo>
      <Cartao>
        <Campo
          rotulo="Senha atual"
          secureTextEntry
          autoCapitalize="none"
          value={atual}
          onChangeText={setAtual}
        />
        <Campo
          rotulo="Nova senha (mínimo 6 caracteres)"
          secureTextEntry
          autoCapitalize="none"
          value={nova}
          onChangeText={setNova}
        />
        <Campo
          rotulo="Repita a nova senha"
          secureTextEntry
          autoCapitalize="none"
          value={confirmacao}
          onChangeText={setConfirmacao}
          onSubmitEditing={salvar}
        />
        <Mensagem texto={erro} />
        <Mensagem texto={sucesso} tipo="sucesso" />
        <Botao titulo="Salvar nova senha" onPress={salvar} carregando={enviando} />
      </Cartao>
      <Texto suave>Dica: evite datas de aniversário e sequências como 123456.</Texto>
      <Botao titulo="Voltar" variante="secundario" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </Tela>
  );
}
