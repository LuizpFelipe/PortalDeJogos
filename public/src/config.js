// Configurações gerais do portal. O nome ainda é provisório: trocar aqui troca no site todo.

export const SITE_NAME = "Fliperama";
export const SITE_TAGLINE = "Jogos de navegador grátis, direto no PC ou no celular";

// Espaços de anúncio: ficam desligados até existir uma conta de anúncios aprovada.
// Para ver onde eles vão ficar, abra o site com ?anuncios=1 no endereço.
export const ADS_ENABLED = false;
export const SHOW_AD_PLACEHOLDERS = new URLSearchParams(location.search).get("anuncios") === "1";
