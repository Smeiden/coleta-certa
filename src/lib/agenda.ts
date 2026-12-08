import type { Bloco, ItemAgenda } from './types';

/** Itens da agenda que valem para o bloco (os do bloco + os marcados "Todos"). */
export function agendaDoBloco(agenda: ItemAgenda[], bloco: Bloco): ItemAgenda[] {
  return agenda
    .filter((i) => i.bloco === 'Todos' || i.bloco === bloco)
    .sort((a, b) => a.diaSemana - b.diaSemana || a.horario.localeCompare(b.horario));
}

export type ColetaPrevista = { item: ItemAgenda; data: Date; diasAte: number };

/** Coletas dos próximos `dias` dias (hoje incluído), em ordem cronológica. */
export function proximasColetas(
  agenda: ItemAgenda[],
  bloco: Bloco,
  hoje = new Date(),
  dias = 7,
): ColetaPrevista[] {
  const doBloco = agendaDoBloco(agenda, bloco);
  const resultado: ColetaPrevista[] = [];
  for (let n = 0; n < dias; n++) {
    const data = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n);
    for (const item of doBloco) {
      if (item.diaSemana === data.getDay()) resultado.push({ item, data, diasAte: n });
    }
  }
  return resultado;
}

export function quandoTexto(diasAte: number, nomeDia: string) {
  if (diasAte === 0) return 'Hoje';
  if (diasAte === 1) return 'Amanhã';
  return nomeDia;
}
