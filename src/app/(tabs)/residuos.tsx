import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Campo, Cartao, Etiqueta, Tela, Texto, Titulo, cores } from '@/components/ui';
import { CATEGORIAS, DESTINOS, buscarResiduo, type Categoria } from '@/data/residuos';

export default function Residuos() {
  const [busca, setBusca] = useState('');
  const [aberta, setAberta] = useState<string | null>(null);
  const resultados = buscarResiduo(busca);

  return (
    <Tela>
      <Titulo>Como separar</Titulo>
      <Texto suave>Digite um item ou toque em uma categoria.</Texto>

      <Campo
        rotulo="O que você quer descartar?"
        placeholder="Ex.: caixa de leite, pilha, vidro"
        value={busca}
        onChangeText={setBusca}
        returnKeyType="search"
        autoCorrect={false}
      />

      {busca.trim() ? (
        resultados.length === 0 ? (
          <Cartao>
            <Texto>Não encontramos "{busca}". Tente outra palavra ou veja as categorias abaixo.</Texto>
          </Cartao>
        ) : (
          resultados.map((r) => {
            const destino = DESTINOS[r.categoria.destino];
            return (
              <Cartao key={`${r.categoria.id}-${r.item}-${r.vai}`}>
                <Text style={{ fontSize: 19, fontWeight: '700', color: cores.texto }}>
                  {r.categoria.emoji} {r.item}
                </Text>
                {r.vai ? (
                  <Etiqueta texto={destino.titulo} cor={destino.cor} />
                ) : (
                  <>
                    <Etiqueta texto={`Não vai em ${r.categoria.nome.toLowerCase()}`} cor={cores.perigo} />
                    <Texto suave>Veja as dicas da categoria para saber o destino certo.</Texto>
                  </>
                )}
              </Cartao>
            );
          })
        )
      ) : null}

      <Cartao destaque>
        <Text style={{ fontSize: 20, fontWeight: '700', color: cores.texto }}>
          Embalagem suja de comida?
        </Text>
        <Texto>• Dá para tirar os restos (pote, lata, garrafa): limpe e coloque na coleta seletiva.</Texto>
        <Texto>• Não dá para limpar (caixa de pizza engordurada): coloque no orgânico e rejeito.</Texto>
      </Cartao>

      {CATEGORIAS.map((c) => (
        <CartaoCategoria
          key={c.id}
          categoria={c}
          aberta={aberta === c.id}
          alternar={() => setAberta(aberta === c.id ? null : c.id)}
        />
      ))}
    </Tela>
  );
}

function CartaoCategoria({
  categoria,
  aberta,
  alternar,
}: {
  categoria: Categoria;
  aberta: boolean;
  alternar: () => void;
}) {
  const destino = DESTINOS[categoria.destino];
  return (
    <Cartao>
      <Pressable
        onPress={alternar}
        accessibilityRole="button"
        accessibilityState={{ expanded: aberta }}
        accessibilityLabel={`${categoria.nome}. ${aberta ? 'Toque para fechar' : 'Toque para ver detalhes'}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
      >
        <Text style={{ fontSize: 34 }} importantForAccessibility="no">
          {categoria.emoji}
        </Text>
        <Text style={{ flex: 1, fontSize: 20, fontWeight: '700', color: cores.texto }}>
          {categoria.nome}
        </Text>
        <Text style={{ fontSize: 22, color: cores.primaria }} importantForAccessibility="no">
          {aberta ? '▲' : '▼'}
        </Text>
      </Pressable>
      <Etiqueta texto={destino.titulo} cor={destino.cor} />

      {aberta && (
        <View style={{ gap: 10, marginTop: 4 }}>
          <Lista titulo="✅ Pode descartar" itens={categoria.vai} />
          <Lista titulo="❌ Não descarte aqui" itens={categoria.naoVai} />
          <Lista titulo="💡 Dicas" itens={categoria.dicas} />
        </View>
      )}
    </Cartao>
  );
}

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: cores.texto }}>{titulo}</Text>
      {itens.map((i) => (
        <Texto key={i}>• {i}</Texto>
      ))}
    </View>
  );
}
