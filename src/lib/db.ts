import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Query,
} from 'firebase/firestore';

import { db } from './firebase';
import type {
  Acesso,
  BlocoAlvo,
  Comunicado,
  ItemAgenda,
  Morador,
  Papel,
  Perfil,
  Relato,
  StatusRelato,
  TipoColeta,
  TipoRelato,
} from './types';

// ---------------------------------------------------------------------------
// Leitura em tempo real
// ---------------------------------------------------------------------------

type Estado<T> = { dados: T[]; carregando: boolean; erro: string | null };

/**
 * Assina uma consulta do Firestore e devolve os documentos atualizados em
 * tempo real. `chave` deve mudar sempre que a consulta mudar.
 */
function useColecao<T>(criarConsulta: () => Query | null, chave: string): Estado<T> {
  const [estado, setEstado] = useState<Estado<T>>({ dados: [], carregando: true, erro: null });

  useEffect(() => {
    const q = criarConsulta();
    if (!q) {
      setEstado({ dados: [], carregando: false, erro: null });
      return;
    }
    setEstado((e) => ({ ...e, carregando: true }));
    return onSnapshot(
      q,
      (snap) =>
        setEstado({
          dados: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T),
          carregando: false,
          erro: null,
        }),
      (erro) => {
        console.warn(`Erro na consulta "${chave}"`, erro);
        setEstado({ dados: [], carregando: false, erro: 'Não foi possível carregar os dados.' });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  return estado;
}

export function useAgenda() {
  return useColecao<ItemAgenda>(() => collection(db, 'agenda'), 'agenda');
}

export function useComunicados() {
  return useColecao<Comunicado>(
    () => query(collection(db, 'comunicados'), orderBy('criadoEm', 'desc'), limit(30)),
    'comunicados',
  );
}

/** Relatos do próprio morador (ordenados no app para dispensar índice composto). */
export function useMeusRelatos(uid: string) {
  const estado = useColecao<Relato>(
    () => query(collection(db, 'relatos'), where('uid', '==', uid)),
    `relatos-${uid}`,
  );
  return { ...estado, dados: [...estado.dados].sort(porDataDesc('criadoEm')) };
}

export function useTodosRelatos() {
  return useColecao<Relato>(
    () => query(collection(db, 'relatos'), orderBy('criadoEm', 'desc')),
    'relatos-todos',
  );
}

export function useAcessos() {
  return useColecao<Acesso>(
    () => query(collection(db, 'acessos'), orderBy('data', 'desc'), limit(300)),
    'acessos',
  );
}

export function useMoradores() {
  const estado = useColecao<Morador>(() => collection(db, 'users'), 'moradores');
  const dados = estado.dados
    .map((m) => ({ ...m, uid: (m as unknown as { id: string }).id }))
    .sort((a, b) =>
      a.bloco === b.bloco
        ? a.apartamento.localeCompare(b.apartamento, 'pt-BR', { numeric: true })
        : a.bloco.localeCompare(b.bloco),
    );
  return { ...estado, dados };
}

function porDataDesc<K extends string>(campo: K) {
  return (a: Record<K, unknown>, b: Record<K, unknown>) =>
    millis(b[campo]) - millis(a[campo]);
}

function millis(valor: unknown): number {
  const v = valor as { toMillis?: () => number } | null;
  // Documento recém-criado ainda sem data do servidor: trata como "agora".
  return v?.toMillis ? v.toMillis() : Date.now();
}

// ---------------------------------------------------------------------------
// Escrita
// ---------------------------------------------------------------------------

export async function registrarAcesso(perfil: Perfil) {
  await addDoc(collection(db, 'acessos'), {
    uid: perfil.uid,
    nome: perfil.nome,
    bloco: perfil.bloco,
    apartamento: perfil.apartamento,
    plataforma: Platform.OS,
    data: serverTimestamp(),
  });
}

export async function criarRelato(perfil: Perfil, tipo: TipoRelato, texto: string) {
  await addDoc(collection(db, 'relatos'), {
    uid: perfil.uid,
    nome: perfil.nome,
    bloco: perfil.bloco,
    apartamento: perfil.apartamento,
    tipo,
    texto: texto.trim(),
    status: 'em análise' satisfies StatusRelato,
    criadoEm: serverTimestamp(),
  });
}

export async function alterarStatusRelato(id: string, status: StatusRelato) {
  await updateDoc(doc(db, 'relatos', id), { status });
}

export async function adicionarAgenda(item: Omit<ItemAgenda, 'id'>) {
  await addDoc(collection(db, 'agenda'), item);
}

export async function removerAgenda(id: string) {
  await deleteDoc(doc(db, 'agenda', id));
}

/** Agenda de exemplo para começar; o administrador ajusta depois. */
export async function criarAgendaExemplo() {
  const exemplo: { diaSemana: number; tipo: TipoColeta; horario: string }[] = [
    { diaSemana: 1, tipo: 'organica', horario: '19:00' },
    { diaSemana: 2, tipo: 'seletiva', horario: '19:00' },
    { diaSemana: 3, tipo: 'organica', horario: '19:00' },
    { diaSemana: 5, tipo: 'seletiva', horario: '19:00' },
    { diaSemana: 6, tipo: 'organica', horario: '19:00' },
  ];
  const lote = writeBatch(db);
  for (const item of exemplo) {
    lote.set(doc(collection(db, 'agenda')), { bloco: 'Todos' satisfies BlocoAlvo, ...item });
  }
  await lote.commit();
}

export async function enviarComunicado(titulo: string, texto: string, bloco: BlocoAlvo) {
  await addDoc(collection(db, 'comunicados'), {
    titulo: titulo.trim(),
    texto: texto.trim(),
    bloco,
    criadoEm: serverTimestamp(),
  });
}

export async function removerComunicado(id: string) {
  await deleteDoc(doc(db, 'comunicados', id));
}

export async function alterarPapel(uid: string, role: Papel) {
  await updateDoc(doc(db, 'users', uid), { role });
}

/**
 * Remove o perfil do morador. A conta de login continua no Firebase Auth,
 * mas sem perfil o app encerra a sessão automaticamente.
 */
export async function removerMorador(uid: string) {
  await deleteDoc(doc(db, 'users', uid));
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

export function formatarDataHora(valor: { toDate?: () => Date } | null | undefined): string {
  if (!valor?.toDate) return 'agora';
  const d = valor.toDate();
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} às ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}
