import type { Sku } from './mock'

/**
 * Fotos reais de produtos do Grupo Boticário (CDN gbmedia, salvas em public/skus).
 * SKUs gerados recebem a foto do produto da mesma marca e formato mais próximo —
 * é ilustrativa, não o SKU exato.
 */
type Rule = [RegExp, string]

const BRAND_RULES: Record<string, { rules: Rule[]; fallback: string }> = {
  'nativa spa': {
    rules: [
      [/ameixa.*200ml|200ml.*ameixa/, 'nativa-ameixa-locao-200'],
      [/ameixa.*locao|locao.*400/, 'nativa-ameixa-locao-400'],
      [/oleo/, 'nativa-oleo'],
      [/sabonete/, 'nativa-sabonete'],
      [/splash/, 'nativa-splash'],
      [/locao/, 'nativa-ameixa-locao-200'],
    ],
    fallback: 'nativa-ameixa-locao-400',
  },
  'cuide-se bem': {
    rules: [
      [/creme|noite/, 'cuide-creme'],
      [/sabonete/, 'cuide-sabonete'],
      [/desodorante/, 'cuide-desodorante'],
      [/splash/, 'cuide-splash'],
    ],
    fallback: 'cuide-locao',
  },
  malbec: {
    rules: [
      [/black/, 'malbec-black'],
      [/club/, 'malbec-club'],
      [/refil/, 'malbec-refil'],
    ],
    fallback: 'malbec-perfume',
  },
  lily: {
    rules: [
      [/splash/, 'lily-splash'],
      [/hidratante/, 'lily-hidratante'],
    ],
    fallback: 'lily-perfume',
  },
  coffee: { rules: [[/splash/, 'coffee-woman']], fallback: 'coffee-perfume' },
  match: {
    rules: [
      [/condicionador/, 'match-condicionador'],
      [/creme/, 'match-creme'],
      [/oleo|spray/, 'match-oleo'],
    ],
    fallback: 'match-shampoo',
  },
  botik: {
    rules: [
      [/hialuronico/, 'botik-serum-ah'],
      [/serum/, 'botik-serum-c'],
      [/gel/, 'botik-gel'],
      [/micelar/, 'botik-micelar'],
      [/protetor/, 'botik-protetor'],
      [/creme/, 'botik-creme'],
    ],
    fallback: 'botik-serum-c',
  },
  'neo dermo': { rules: [[/creme/, 'neodermo-creme']], fallback: 'neodermo-serum' },
  vult: {
    rules: [
      [/base/, 'vult-base'],
      [/corretivo/, 'vult-corretivo'],
      [/po compacto/, 'vult-po'],
      [/sombra/, 'vult-sombra'],
      [/mascara/, 'vult-mascara'],
    ],
    fallback: 'vult-batom',
  },
  rouge: {
    rules: [
      [/batom/, 'rouge-batom'],
      [/blush/, 'rouge-blush'],
      [/iluminador/, 'rouge-iluminador'],
    ],
    fallback: 'rouge-paleta',
  },
  intense: { rules: [[/splash|locao/, 'intense-splash']], fallback: 'intense-desodorante' },
  'dr botica': {
    rules: [
      [/shampoo/, 'drbotica-shampoo'],
      [/colonia/, 'drbotica-colonia'],
    ],
    fallback: 'drbotica-sabonete',
  },
  quasar: { rules: [], fallback: 'quasar-perfume' },
  floratta: { rules: [[/splash/, 'floratta-splash']], fallback: 'floratta-perfume' },
  instance: { rules: [[/oleo/, 'instance-oleo']], fallback: 'instance-locao' },
  siage: {
    rules: [
      [/condicionador/, 'siage-condicionador'],
      [/mascara/, 'siage-mascara'],
      [/leave/, 'siage-leavein'],
      [/shampoo/, 'siage-shampoo'],
      [/oleo/, 'siage-oleo'],
    ],
    fallback: 'siage-shampoo',
  },
  'quem disse berenice': { rules: [], fallback: 'qdb-primer' },
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.,?!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function skuPhotoUrl(sku: Pick<Sku, 'name' | 'brand'>): string | null {
  const entry = BRAND_RULES[normalize(sku.brand)]
  if (!entry) return null
  const name = normalize(sku.name)
  const hit = entry.rules.find(([re]) => re.test(name))
  return `${import.meta.env.BASE_URL}skus/${hit ? hit[1] : entry.fallback}.webp`
}
