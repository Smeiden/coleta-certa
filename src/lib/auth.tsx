import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';

import { auth, db } from './firebase';
import { registrarAcesso } from './db';
import type { Bloco, Perfil } from './types';

// O Firebase Auth exige e-mail. Como o morador se identifica por bloco e
// apartamento (RF-01), montamos um e-mail interno a partir desses dados.
// Consequência: um cadastro por apartamento.
export function emailDoApartamento(bloco: Bloco, apartamento: string) {
  return `${bloco.toLowerCase()}${apartamento.trim()}@moradores.coletacerta.app`;
}

type AuthContexto = {
  user: User | null;
  perfil: Perfil | null;
  carregando: boolean;
  entrar: (bloco: Bloco, apartamento: string, senha: string) => Promise<void>;
  cadastrar: (nome: string, bloco: Bloco, apartamento: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  alterarSenha: (senhaAtual: string, novaSenha: string) => Promise<void>;
};

const Contexto = createContext<AuthContexto | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [carregando, setCarregando] = useState(true);
  const cadastrando = useRef(false);
  const acessoRegistrado = useRef<string | null>(null);

  useEffect(() => {
    let pararPerfil: (() => void) | undefined;

    const pararAuth = onAuthStateChanged(auth, (u) => {
      pararPerfil?.();
      pararPerfil = undefined;
      setUser(u);

      if (!u) {
        setPerfil(null);
        acessoRegistrado.current = null;
        setCarregando(false);
        return;
      }

      setCarregando(true);
      pararPerfil = onSnapshot(
        doc(db, 'users', u.uid),
        (snap) => {
          if (snap.exists()) {
            const p = { uid: u.uid, ...(snap.data() as Omit<Perfil, 'uid'>) };
            setPerfil(p);
            setCarregando(false);
            // Registra um acesso por sessão do app (fluxo de dados exigido no roteiro).
            if (acessoRegistrado.current !== u.uid) {
              acessoRegistrado.current = u.uid;
              registrarAcesso(p).catch((e) => console.warn('Falha ao registrar acesso', e));
            }
          } else if (!cadastrando.current) {
            // Conta sem perfil (ex.: removida pelo administrador): encerra a sessão.
            setPerfil(null);
            signOut(auth);
          }
        },
        (erro) => {
          console.warn('Erro ao ler perfil', erro);
          setPerfil(null);
          setCarregando(false);
        },
      );
    });

    return () => {
      pararPerfil?.();
      pararAuth();
    };
  }, []);

  async function entrar(bloco: Bloco, apartamento: string, senha: string) {
    await signInWithEmailAndPassword(auth, emailDoApartamento(bloco, apartamento), senha);
  }

  async function cadastrar(nome: string, bloco: Bloco, apartamento: string, senha: string) {
    cadastrando.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        emailDoApartamento(bloco, apartamento),
        senha,
      );
      await setDoc(doc(db, 'users', cred.user.uid), {
        nome: nome.trim(),
        bloco,
        apartamento: apartamento.trim(),
        role: 'morador',
        criadoEm: serverTimestamp(),
      });
    } finally {
      cadastrando.current = false;
    }
  }

  async function sair() {
    await signOut(auth);
  }

  async function alterarSenha(senhaAtual: string, novaSenha: string) {
    const atual = auth.currentUser;
    if (!atual?.email) throw new Error('Sem sessão ativa');
    // O Firebase exige login recente para trocar a senha: confirmamos a senha atual.
    await reauthenticateWithCredential(atual, EmailAuthProvider.credential(atual.email, senhaAtual));
    await updatePassword(atual, novaSenha);
  }

  return (
    <Contexto.Provider value={{ user, perfil, carregando, entrar, cadastrar, sair, alterarSenha }}>
      {children}
    </Contexto.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}

/** Traduz os códigos de erro do Firebase para mensagens claras ao morador. */
export function mensagemDeErro(erro: unknown): string {
  const code = (erro as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Bloco, apartamento ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Este apartamento já tem cadastro. Use a tela "Entrar".';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Sem conexão com a internet. Verifique e tente de novo.';
    case 'permission-denied':
      return 'Você não tem permissão para esta ação.';
    default:
      return 'Algo deu errado. Tente novamente.';
  }
}
