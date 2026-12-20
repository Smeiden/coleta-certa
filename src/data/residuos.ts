// Guia de separação (RF-02). Conteúdo fixo no app: não depende de internet.
// Segue a divisão usada em Porto Alegre: coleta seletiva (recicláveis secos),
// coleta domiciliar (orgânico e rejeito) e pontos de entrega para resíduos especiais.

export type Destino = 'seletiva' | 'organica' | 'ponto';

export const DESTINOS: Record<Destino, { titulo: string; cor: string }> = {
  seletiva: { titulo: 'Coleta seletiva (recicláveis secos)', cor: '#1565C0' },
  organica: { titulo: 'Coleta orgânica (lixo úmido e rejeito)', cor: '#6D4C41' },
  ponto: { titulo: 'Ponto de entrega especial – não vai no lixo comum', cor: '#B71C1C' },
};

export type Categoria = {
  id: string;
  nome: string;
  emoji: string;
  destino: Destino;
  vai: string[];
  naoVai: string[];
  dicas: string[];
};

export const CATEGORIAS: Categoria[] = [
  {
    id: 'papel',
    nome: 'Papel e papelão',
    emoji: '📦',
    destino: 'seletiva',
    vai: [
      'Jornais e revistas',
      'Folhas de caderno e de impressão',
      'Caixas de papelão',
      'Envelopes',
      'Embalagens longa vida (caixa de leite e suco)',
      'Rolos de papel higiênico (só o tubo)',
    ],
    naoVai: [
      'Papel higiênico, guardanapo ou lenço usados',
      'Papel engordurado (ex.: caixa de pizza suja)',
      'Fotografias',
      'Papel carbono e etiquetas adesivas',
    ],
    dicas: [
      'Desmonte as caixas para ocupar menos espaço.',
      'Mantenha o papel seco: papel molhado perde o valor de reciclagem.',
      'Retire os restos das caixas de leite e suco antes de descartar.',
      'Papel engordurado não tem limpeza: vai no orgânico e rejeito. A parte limpa da caixa de pizza pode ir na seletiva.',
    ],
  },
  {
    id: 'plastico',
    nome: 'Plástico',
    emoji: '🧴',
    destino: 'seletiva',
    vai: [
      'Garrafas PET',
      'Embalagens de produtos de limpeza e higiene',
      'Potes e tampas',
      'Embalagens de comida sem restos',
      'Sacolas e sacos plásticos',
      'Copos descartáveis',
      'Canos e tubos de PVC',
    ],
    naoVai: [
      'Embalagens com restos de comida (retire os restos antes)',
      'Esponjas de cozinha',
      'Cabos de panela',
      'Fraldas descartáveis',
    ],
    dicas: [
      'Embalagem suja: retire os restos com um guardanapo usado ou dê uma enxaguada rápida. Não precisa lavar com sabão.',
      'Se não der para tirar os restos, descarte no orgânico e rejeito.',
      'Amasse as garrafas para economizar espaço.',
      'Feche as garrafas com a tampa.',
    ],
  },
  {
    id: 'metal',
    nome: 'Metal',
    emoji: '🥫',
    destino: 'seletiva',
    vai: [
      'Latas de refrigerante e cerveja',
      'Latas de conserva e de leite em pó',
      'Tampas metálicas',
      'Papel alumínio limpo',
      'Panelas sem cabo',
    ],
    naoVai: [
      'Latas de tinta ou de solvente',
      'Aerossóis com conteúdo',
      'Pilhas e baterias (veja Resíduos especiais)',
    ],
    dicas: [
      'Amasse as latas de alumínio.',
      'Cuidado com as bordas cortantes das latas de conserva: dobre a tampa para dentro.',
    ],
  },
  {
    id: 'vidro',
    nome: 'Vidro',
    emoji: '🍾',
    destino: 'seletiva',
    vai: ['Garrafas', 'Potes de conserva', 'Frascos de perfume e remédio (vazios)', 'Copos de vidro'],
    naoVai: [
      'Espelhos',
      'Lâmpadas (veja Resíduos especiais)',
      'Cerâmica e porcelana',
      'Vidro temperado e de forno (refratário)',
    ],
    dicas: [
      'Embrulhe vidro quebrado em jornal ou caixa e escreva "VIDRO" para proteger os coletores.',
      'Retire as tampas e descarte-as separadamente.',
    ],
  },
  {
    id: 'organico',
    nome: 'Orgânico e rejeito',
    emoji: '🍂',
    destino: 'organica',
    vai: [
      'Restos de comida',
      'Cascas de frutas, verduras e ovos',
      'Borra de café e saquinhos de chá',
      'Papel higiênico e guardanapos usados',
      'Papel engordurado (ex.: caixa de pizza suja)',
      'Embalagem suja que não dá para limpar',
      'Fraldas e absorventes',
      'Esponjas e bitucas de cigarro',
    ],
    naoVai: ['Recicláveis limpos (vão na coleta seletiva)', 'Óleo de cozinha', 'Pilhas e remédios'],
    dicas: [
      'Escorra o excesso de líquido antes de fechar o saco.',
      'Feche bem o saco para evitar insetos e mau cheiro.',
      'Cascas e borra de café podem virar adubo em uma composteira.',
    ],
  },
  {
    id: 'especiais',
    nome: 'Resíduos especiais',
    emoji: '🔋',
    destino: 'ponto',
    vai: [
      'Pilhas e baterias',
      'Eletrônicos e celulares velhos',
      'Lâmpadas',
      'Óleo de cozinha usado',
      'Remédios vencidos',
      'Latas de tinta',
      'Roupas e tecidos velhos',
    ],
    naoVai: ['Nada disso vai na coleta seletiva nem na orgânica'],
    dicas: [
      'Óleo de cozinha: espere esfriar e guarde em garrafa PET fechada.',
      'Remédios vencidos: muitas farmácias recebem.',
      'Pilhas e baterias: supermercados e lojas de eletrônicos costumam ter coletores.',
      'Eletrônicos: leve a um posto de entrega da prefeitura. Informe-se pelo telefone 156.',
      'Lâmpadas fluorescentes: os ecopontos não aceitam. Pergunte na loja onde comprou ou ligue 156.',
      'Roupas e tecidos: doe o que estiver em bom estado. Para o restante, ligue 156.',
    ],
  },
  {
    // Sugestão de moradora (dez/2026). Lista conforme a página dos Ecopontos do DMLU.
    id: 'obras',
    nome: 'Obras, madeira e móveis',
    emoji: '🧱',
    destino: 'ponto',
    vai: [
      'Entulho e caliça (restos de construção)',
      'Cerâmica',
      'Gesso e drywall',
      'Terra',
      'Madeira',
      'Móveis velhos',
      'Colchões',
      'Eletrodomésticos',
      'Sucata de ferro',
      'Galhos e restos de poda',
    ],
    naoVai: ['Lixo orgânico', 'Lâmpadas fluorescentes', 'Remédios vencidos'],
    dicas: [
      'Leve a um Ecoponto da prefeitura: a entrega é gratuita.',
      'Gesso: só alguns Ecopontos recebem, com limite de 1 m³ por pessoa.',
      'Ligue 156 para saber o Ecoponto mais próximo e o horário.',
    ],
  },
];

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export type ResultadoBusca = { item: string; categoria: Categoria; vai: boolean };

/** Busca um item em todas as categorias, sem diferenciar acentos e maiúsculas. */
export function buscarResiduo(termo: string): ResultadoBusca[] {
  const t = normalizar(termo.trim());
  if (!t) return [];
  const resultados: ResultadoBusca[] = [];
  for (const categoria of CATEGORIAS) {
    const nomeCategoriaBate = normalizar(categoria.nome).includes(t);
    for (const item of categoria.vai) {
      if (nomeCategoriaBate || normalizar(item).includes(t)) {
        resultados.push({ item, categoria, vai: true });
      }
    }
    for (const item of categoria.naoVai) {
      if (normalizar(item).includes(t)) resultados.push({ item, categoria, vai: false });
    }
  }
  return resultados;
}
