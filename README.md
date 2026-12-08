# Coleta Certa ♻️

Aplicativo para orientar moradores de condomínio na **separação correta de resíduos** e
informar os **dias de coleta seletiva e orgânica**.

Projeto da disciplina **Atividade Extensionista IV – Tecnologia Aplicada à Inclusão Digital
(Implementação)**, curso de Engenharia da Computação, Centro Universitário Internacional
UNINTER. Ele dá continuidade à análise feita na Atividade Extensionista III e é aplicado
com moradores do Residencial Porto Planalto, em Porto Alegre (RS).

**ODS atendidos:** 3 – Saúde e bem-estar · 11 – Cidades e comunidades sustentáveis.

## Funcionalidades

| Requisito | Funcionalidade | Situação |
|---|---|---|
| RF-01 | Cadastro e login por bloco, apartamento e senha | ✅ |
| RF-02 | Guia de separação por categoria, com busca por item | ✅ |
| RF-03 | Agenda de coleta por bloco e tipo de resíduo | ✅ |
| RF-04 | Lembrete da próxima coleta na tela inicial | ✅ (no app; notificação push fica como evolução) |
| RF-05 | Relato de problemas e envio de sugestões | ✅ |
| RF-07 | Admin: lista moradores, altera perfil e remove cadastro | ✅ |
| RF-08 | Admin: gerencia a agenda de coleta | ✅ |
| RF-09 | Admin: publica comunicados para todos ou para um bloco | ✅ |
| RF-11 | Admin: muda o status dos relatos (em análise, resolvido, ignorado) | ✅ |
| — | Admin: registro de acessos (nome, bloco, data, hora e plataforma) | ✅ |
| RF-06 / RF-10 | Estatísticas e exportação | Evolução futura |

**Acessibilidade (RNF-01 e Desenho Universal):** fonte de 18px ou mais, alto contraste,
botões com área de toque de 48px ou mais, opções em botões grandes no lugar de listas
suspensas, rótulos para leitores de tela e mensagens de erro em linguagem simples.

## Tecnologias

- **React Native + Expo (SDK 58)** com **Expo Router**: um único código para Android, iOS e web (RNF-04).
- **Firebase Authentication e Cloud Firestore**: login seguro, dados em tempo real e regras de acesso (RNF-03, RNF-05).
- **Firebase Hosting**: publica a versão web, que os moradores abrem por um link.

## Estrutura

```
src/
  app/                 telas (Expo Router)
    (auth)/            login e cadastro
    (tabs)/            início, separar, agenda, relatar e admin
  components/ui.tsx    componentes visuais acessíveis
  data/residuos.ts     conteúdo do guia de separação
  lib/                 Firebase, autenticação, acesso a dados e tipos
firestore.rules        regras de segurança do banco
```

## Como rodar

Pré-requisito: **Node.js 22 ou superior**.

### 1. Criar o projeto no Firebase

1. Acesse <https://console.firebase.google.com> e crie um projeto. O Google Analytics é opcional.
2. Em **Authentication → Método de login**, ative **E-mail/senha**.
3. Em **Firestore Database**, crie o banco em **modo de produção**. Para a região, use `southamerica-east1` (São Paulo).
4. Na aba **Regras** do Firestore, cole o conteúdo de `firestore.rules` e publique.
5. Em **Configurações do projeto → Seus apps**, adicione um **app da Web** e copie os valores de `firebaseConfig`.

### 2. Configurar e iniciar

```bash
cp .env.example .env      # preencha com os valores do passo 1.5
npm install
npx expo start            # pressione "w" para web ou leia o QR code com o app Expo Go
```

### 3. Tornar-se administrador

1. Crie o seu cadastro pelo próprio app.
2. No console do Firebase, abra **Firestore → users → (seu documento)**.
3. Mude o campo `role` de `morador` para `admin`. A aba **Admin** aparece na hora.
4. Em **Admin → Agenda**, use **Criar agenda de exemplo** ou cadastre as coletas reais.

### 4. Publicar a versão web

```bash
npx firebase-tools login
npx firebase-tools use --add   # escolha o projeto criado no passo 1
npm run deploy                 # gera a pasta dist/ e publica hosting + regras
```

O link fica no formato `https://<id-do-projeto>.web.app`.

## Observações de projeto

- O Firebase Auth exige e-mail. Para o morador entrar só com bloco e apartamento, o app gera
  um e-mail interno (ex.: `a203@moradores.coletacerta.app`). Por isso há **um cadastro por
  apartamento**.
- Remover um morador apaga o perfil dele no Firestore. Se ele tentar entrar de novo, o app
  encerra a sessão. A conta de login pode ser apagada no console do Firebase.
