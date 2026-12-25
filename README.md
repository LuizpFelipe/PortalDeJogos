# Portal de Jogos (nome provisório: Fliperama)

Site de jogos de navegador no estilo Poki: vitrine de jogos, uma conta só para o site inteiro,
ranking e estatísticas por jogo, favoritos. O primeiro jogo é o **Arena Arcana**.

## Rodar no seu PC

Precisa do Node.js 20 ou mais novo. Não tem dependências para instalar.

```
npm start
```

Abra http://localhost:3000. Para testar o servidor: `npm test`.

Variáveis de ambiente (opcionais): `PORT` (padrão 3000), `PORTAL_DATA` (pasta das contas, padrão `./data`),
`PORTAL_SECRET` (chave dos tokens; se não existir, é criada em `data/secret.key`).
A pasta `data/` guarda as contas e **não vai para o GitHub**.

## Como está organizado

```
public/                   o site (tudo que o navegador recebe)
  index.html              topo, rodapé e janela de login
  styles.css              visual em pixel art
  src/main.js             liga tudo e troca de página
  src/config.js           nome do site e anúncios (ligar/desligar)
  src/pages/              início, página do jogo, perfil, privacidade
  src/components/         cartão de jogo, avatar, ícones, janela de login
  src/services/           conta (accountService.js) e catálogo (catalog.js)
  jogos/catalogo.json     a lista de jogos: título, capa, categorias, controles...
  jogos/arena-arcana/     o jogo compilado (index.html) e a capa (capa.jpg)
server/                   o servidor (Node, sem dependências)
  index.mjs               rotas da API e arquivos do site
  security.mjs            senhas (scrypt), tokens e limite de tentativas
  storage/userStore.mjs   contas em data/users.json
  games/                  regras de resultado e ranking de cada jogo
tools/
  importarJogo.mjs        traz a versão compilada de um jogo para public/jogos/
  testServer.mjs          testes do servidor
```

As páginas usam o `#` do endereço (`#/`, `#/jogo/arena-arcana`, `#/perfil`), então o site funciona
em qualquer hospedagem.

## Atualizar o Arena Arcana dentro do portal

Com as duas pastas lado a lado (`Projetos\ArenaArcana` e `Projetos\PortalDeJogos`):

```
cd ..\ArenaArcana
npm run build
cd ..\PortalDeJogos
npm run importar-jogo -- arena-arcana
```

## Colocar um jogo novo

1. Coloque o jogo em `public/jogos/<id-do-jogo>/index.html` (com `npm run importar-jogo -- <id> caminho/do/index.html`).
2. Coloque uma capa 16:9 em `public/jogos/<id-do-jogo>/capa.jpg`.
3. Adicione o jogo em `public/jogos/catalogo.json`.
4. Se o jogo tiver ranking, crie `server/games/<nome>.mjs` (igual ao `arenaArcana.mjs`) e registre em `server/games/index.mjs`.
   O jogo manda o resultado para `POST /api/games/<id>/results` com o token da conta.

## Multiplayer do Arena Arcana

O servidor do portal também roda as partidas online do Arena Arcana (WebSocket em `/ws/arena-arcana`).
O módulo vem do jogo: `npm run importar-jogo -- arena-arcana` copia `dist/server/arenaMultiplayer.mjs` do
ArenaArcana para `server/games/arena-arcana/multiplayer.mjs`. O resultado de quem está logado é conferido e
entra no ranking do portal. Dentro do jogo, o botão **Online** aparece quando o servidor está no ar.

## Conta única

O site e os jogos guardam o token com o mesmo nome (`portal-token`), então quem entra no site já está
logado nos jogos e vice-versa. O jogo é aberto com `?portal=1`, e aí ele mostra a conta do site em vez
dos próprios botões de entrar.

| Rota | O que faz |
|---|---|
| `POST /api/auth/register` e `/api/auth/login` | criar conta / entrar (apelido + senha) |
| `GET /api/me` | perfil, estatísticas por jogo e favoritos |
| `POST /api/me/favorites` | favoritar ou desfavoritar `{ gameId, favorite }` |
| `POST /api/games/:id/results` | salva o resultado de uma partida |
| `GET /api/games/:id/leaderboard` | top 10 do jogo |
| `POST /api/matches`, `GET /api/leaderboard` | caminhos antigos do Arena Arcana (continuam valendo) |

A conta só pede apelido e senha: sem e-mail nem dados pessoais (veja a página de Privacidade do site).

## Anúncios

Os espaços de anúncio já estão reservados no layout, mas ficam desligados (`ADS_ENABLED` em
`public/src/config.js`). Para ver onde eles vão ficar, abra o site com `?anuncios=1` no endereço.
Antes de ligar, atualize a página de Privacidade.

## Próximos passos

- Nome definitivo do site (trocar `SITE_NAME` em `public/src/config.js` e o `<title>` do `index.html`).
- Mais jogos no catálogo.

## Licenças

Fonte Jersey 10: SIL Open Font License (`public/fonts/OFL-Jersey10.txt`).
