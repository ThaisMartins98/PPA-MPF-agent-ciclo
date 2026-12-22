import type { Sku } from './mock'
import type { ExceptionRule } from './ppaJourney'
import { exceptionRuleHints } from './ppaJourney'

export type SkuException = {
  rule: ExceptionRule
  hint: string
  strength: 'Forte' | 'Moderada'
}

/** Atribui exceções de forma determinística a partir do papel/estratégia do SKU. */
export function exceptionsForSku(sku: Sku): SkuException[] {
  const out: SkuException[] = []
  const push = (rule: ExceptionRule, strength: 'Forte' | 'Moderada' = 'Forte') => {
    if (!out.some((e) => e.rule === rule)) {
      out.push({ rule, strength, hint: exceptionRuleHints[rule] })
    }
  }

  if (sku.strategicRole === 'Régua de cores') push('Régua de tom', 'Forte')
  if (sku.strategicRole === 'Top receita' || sku.uniqueness >= 85) push('Família herói', 'Forte')
  if (sku.strategicRole === 'Complemento' || sku.strategicRole === 'Atratividade') {
    push('Complementaridade', 'Forte')
    push('Cobertura de nicho', 'Moderada')
  }
  if (sku.hasBriefing || sku.recommendedAction === 'Repack / claims') {
    push('Repack em curso', 'Moderada')
  }
  if (sku.parentBrand === 'Botik' || sku.brand.toLowerCase().includes('botik')) {
    push('Marca estratégica', 'Forte')
  }
  if (sku.label.includes('Ouro') && sku.healthClass === 'Subperformante') {
    push('Família herói', 'Moderada')
  }
  // Edição limitada mal classificada — mock para SKUs com nome sugerindo LE
  if (/mini|kit|ed\.|ediç/i.test(sku.name) && sku.healthClass === 'Crítico') {
    push('Edição limitada', 'Forte')
  }

  return out
}

export function shouldKeepDespiteScore(sku: Sku) {
  const ex = exceptionsForSku(sku)
  const weak =
    sku.healthClass === 'Subperformante' ||
    sku.healthClass === 'Crítico' ||
    sku.recommendedAction === 'Sinalizar desativação'
  return weak && ex.length > 0
}
