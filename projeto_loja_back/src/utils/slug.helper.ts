/**
 * Gera um slug a partir de um texto
 * Regras: minúsculas, remove acentuação, substitui espaços por traços
 * @param texto - Texto para gerar o slug
 * @returns Slug gerado
 */
export function gerarSlug(texto: string): string {
  if (!texto) return '';

  return texto
    .toLowerCase()
    .normalize('NFD') // Normaliza caracteres Unicode
    .replace(/[\u0300-\u036f]/g, '') // Remove acentuação
    .replace(/[^a-z0-9]+/g, '-') // Substitui caracteres não alfanuméricos por traço
    .replace(/(^-|-$)/g, ''); // Remove traços no início e fim
}

