# Colocar o Fliperama no ar

O portal é um único programa Node (sem dependências) que serve o site, as contas, o ranking e o
multiplayer do Arena Arcana (WebSocket em `/ws/arena-arcana`). Para hospedar, precisa de:

1. **Node 20 ou mais novo** (ou Docker, com o `Dockerfile` que já está no projeto);
2. **WebSocket** liberado (para o multiplayer);
3. **um disco que não apaga** (volume) para a pasta de dados: as contas ficam em `users.json` e a chave
   dos logins em `secret.key`. Sem volume, todo mundo perde a conta a cada atualização do site.

> Preços conferidos em dezembro de 2026. Eles mudam: confira na página de cada empresa antes de assinar.

## Opção recomendada para começar: Railway

- Plano **Hobby: US$ 5 por mês**, e esse valor já conta como uso (um site pequeno costuma caber nele).
  Volume custa US$ 0,15 por GB por mês (o `users.json` ocupa poucos KB).
- O plano grátis "dorme" quando ninguém está usando: serve para testar, não para deixar o site no ar.

Passo a passo:

1. Crie a conta em railway.com e escolha **New Project → Deploy from GitHub repo → PortalDeJogos**.
   Ele acha o `Dockerfile` sozinho.
2. No serviço, abra **Variables** e crie:
   - `PORTAL_SECRET` = uma frase longa e aleatória (é a chave dos logins; não mostre para ninguém)
   - `TRUST_PROXY` = `1` (já vem no Dockerfile, mas não custa deixar claro)
3. Em **Settings → Volumes**, adicione um volume com o caminho **`/data`**.
4. Em **Settings → Networking**, clique em **Generate Domain** (gera um endereço `.up.railway.app`)
   ou ligue o seu domínio.
5. Abra o endereço: o site, o login e o botão **Online** do Arena Arcana já funcionam.

Cada `git push` na `main` publica sozinho a versão nova.

## Outra opção: Render

- O **Free** não aceita disco (as contas se perdem) e dorme sem uso: não serve para o portal.
- **Starter: US$ 7 por mês** + disco a US$ 0,25 por GB por mês.
- Crie um **Web Service** a partir do repositório (ele usa o `Dockerfile`), adicione um **Disk** montado
  em `/data` e as mesmas variáveis `PORTAL_SECRET` e `TRUST_PROXY=1`.

## Num computador ou servidor próprio

```bash
docker build -t fliperama .
docker run -d --name fliperama -p 3000:3000 -v fliperama-dados:/data -e PORTAL_SECRET="troque-isto" fliperama
```

Sem Docker: `PORTAL_SECRET="troque-isto" PORTAL_DATA=./data npm start` (porta 3000).
Se houver um proxy na frente (Nginx, Caddy, Cloudflare), use `TRUST_PROXY=1` e libere WebSocket nele.

## Depois que estiver no ar

- **Backup**: copie o `users.json` do volume de vez em quando.
- **App instalável**: no endereço https, o Chrome mostra o botão **Instalar app** no topo; no iPhone é
  pelo menu Compartilhar → **Adicionar à Tela de Início**.
- **Atualizar o Arena Arcana**: no repositório do portal, `npm run importar-jogo -- arena-arcana ../ArenaArcana/dist/index.html`,
  depois commit e push.
- **Anúncios** (AdSense e parecidos) só entram com domínio próprio e páginas de privacidade, que o site já tem.
