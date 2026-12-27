# Colocar o Fliperama no ar

O portal é um único programa Node (sem dependências) que serve o site, as contas, o ranking e o
multiplayer do Arena Arcana (WebSocket em `/ws/arena-arcana`). Para hospedar, precisa de:

1. **Node 20 ou mais novo** (ou Docker, com o `Dockerfile` que já está no projeto);
2. **WebSocket** liberado (para o multiplayer);
3. **um lugar que não apaga** para as contas: um banco Postgres (variável `DATABASE_URL`) ou um disco
   (volume) para a pasta de dados. Sem nenhum dos dois, todo mundo perde a conta a cada atualização do site.

> Preços conferidos em dezembro de 2026. Eles mudam: confira na página de cada empresa antes de assinar.

## De graça: Render + banco do Neon (recomendado para começar)

O plano grátis do Render apaga os arquivos quando o servidor reinicia, por isso as contas ficam no
banco grátis do **Neon** (sem cartão de crédito; 1 GB de banco, que dá para muitas milhares de contas).

O que esperar do grátis:
- o site **dorme depois de 15 minutos sem ninguém**; quem entra primeiro espera uns segundos ele acordar;
- o Render grátis tem **5 GB de tráfego por mês** (o Arena Arcana tem 580 KB: uns 8 mil carregamentos);
- quando o site crescer, é só mudar para um plano pago, sem mexer no código.

Passo a passo:

1. **Banco**: crie a conta em neon.com (pode entrar com o GitHub) → **New Project** (nome `fliperama`,
   região mais perto do Brasil que aparecer, ex.: São Paulo ou EUA Leste) → botão **Connect** → copie o
   endereço que começa com `postgresql://` (é a senha do banco: não mostre para ninguém).
2. **Site**: crie a conta em render.com (entre com o GitHub) → **New → Blueprint** → escolha o repositório
   **PortalDeJogos**. Ele lê o `render.yaml` sozinho.
3. Quando ele pedir **DATABASE_URL**, cole o endereço do Neon e clique em **Apply**.
4. Espere o primeiro deploy (uns 2 minutos). O endereço do site aparece no topo, terminando em `.onrender.com`.

O portal cria a tabela no banco sozinho na primeira vez. A chave dos logins (`PORTAL_SECRET`) o Render
gera sozinho. Cada `git push` na `main` publica a versão nova.

## Pago e sempre ligado: Railway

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

- **Backup**: no Neon, a tabela `portal_store` tem tudo (aba Tables); com arquivo, copie o `users.json`.
- **App instalável**: no endereço https, o Chrome mostra o botão **Instalar app** no topo; no iPhone é
  pelo menu Compartilhar → **Adicionar à Tela de Início**.
- **Atualizar o Arena Arcana**: no repositório do portal, `npm run importar-jogo -- arena-arcana ../ArenaArcana/dist/index.html`,
  depois commit e push.
- **Anúncios** (AdSense e parecidos) só entram com domínio próprio e páginas de privacidade, que o site já tem.
