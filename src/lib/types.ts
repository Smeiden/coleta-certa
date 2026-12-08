import type { Timestamp } from 'firebase/firestore';

export const BLOCOS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export type Bloco = (typeof BLOCOS)[number];
export type BlocoAlvo = Bloco | 'Todos';

export type Papel = 'morador' | 'admin';

export type Perfil = {
  uid: string;
  nome: string;
  bloco: Bloco;
  apartamento: string;
  role: Papel;
};

export type TipoColeta = 'seletiva' | 'organica';

export const TIPOS_COLETA: Record<TipoColeta, { nome: string; descricao: string; emoji: string }> = {
  seletiva: {
    nome: 'Coleta seletiva',
    descricao: 'Recicláveis secos: papel, plástico, metal e vidro',
    emoji: '♻️',
  },
  organica: {
    nome: 'Coleta orgânica',
    descricao: 'Restos de comida e rejeitos (lixo úmido)',
    emoji: '🍂',
  },
};

export const DIAS_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const;

export type ItemAgenda = {
  id: string;
  bloco: BlocoAlvo;
  diaSemana: number; // 0 = domingo ... 6 = sábado
  tipo: TipoColeta;
  horario: string; // ex.: "19:00"
};

export type TipoRelato = 'irregularidade' | 'sugestao';
export type StatusRelato = 'em análise' | 'resolvido' | 'ignorado';
export const STATUS_RELATO: StatusRelato[] = ['em análise', 'resolvido', 'ignorado'];

export type Relato = {
  id: string;
  uid: string;
  nome: string;
  bloco: Bloco;
  apartamento: string;
  tipo: TipoRelato;
  texto: string;
  status: StatusRelato;
  criadoEm: Timestamp | null;
};

export type Comunicado = {
  id: string;
  titulo: string;
  texto: string;
  bloco: BlocoAlvo;
  criadoEm: Timestamp | null;
};

export type Acesso = {
  id: string;
  uid: string;
  nome: string;
  bloco: Bloco;
  apartamento: string;
  plataforma: string;
  data: Timestamp | null;
};

export type Morador = Perfil & { criadoEm: Timestamp | null };
