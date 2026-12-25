// Página de privacidade: o que o site guarda e o que não guarda.
// Quando os anúncios forem ligados, este texto precisa ser atualizado (cookies de anúncios).

import { SITE_NAME } from "../config.js";
import { escapeHtml } from "../components/common.js";

export function renderPrivacy({ root }) {
  root.innerHTML = `
    <article class="panel prose">
      <h1>Privacidade</h1>
      <p>O ${escapeHtml(SITE_NAME)} foi feito para guardar o mínimo possível.</p>
      <h2>O que guardamos quando você cria uma conta</h2>
      <ul>
        <li>O apelido que você escolher. Não use seu nome completo nem dados pessoais.</li>
        <li>A sua senha protegida (embaralhada com scrypt). Nem quem cuida do site consegue ver a senha.</li>
        <li>As estatísticas dos jogos (partidas, vitórias, abates…) e os jogos que você favoritou.</li>
      </ul>
      <h2>O que não pedimos</h2>
      <ul>
        <li>Não pedimos e-mail, telefone, nome verdadeiro, idade nem endereço.</li>
      </ul>
      <h2>No seu navegador</h2>
      <ul>
        <li>Fica guardado um código de acesso (para você não precisar entrar toda vez) e a lista dos últimos jogos abertos neste navegador.</li>
        <li>Ao clicar em “Sair da conta”, o código de acesso é apagado.</li>
      </ul>
      <h2>Anúncios</h2>
      <p>No momento o site não mostra anúncios. Se isso mudar, esta página será atualizada antes.</p>
      <h2>Apagar a conta</h2>
      <p>Peça para o responsável pelo site apagar a sua conta e tudo será removido.</p>
    </article>`;
  return () => {};
}
