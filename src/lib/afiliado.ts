/** Domínios tratados como link de afiliado (Mercado Livre e Amazon). */
const DOMINIOS = ['meli.la', 'mercadolivre.com.br', 'amazon.com.br', 'amzn.to'];

export const REL_AFILIADO = 'sponsored nofollow noopener';

export function ehLinkAfiliado(href: string): boolean {
  try {
    const host = new URL(href).hostname.toLowerCase();
    if (host.includes('produto.mercadolivre')) return true;
    return DOMINIOS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}
