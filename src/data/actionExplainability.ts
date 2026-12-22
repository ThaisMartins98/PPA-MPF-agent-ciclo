import {
  actionFamilyOf,
  actionPlaybook,
  type RecommendedAction,
  type Sku,
} from './mock'
import { exceptionsForSku } from './exceptions'

export type EvidenceTone = 'favor' | 'contra' | 'contexto'

export type ActionEvidence = {
  id: string
  label: string
  value: string
  reading: string
  tone: EvidenceTone
}

export type ActionExplanation = {
  action: RecommendedAction
  family: string
  playbookWhen: string
  headline: string
  summary: string
  /** Por que esta ação (não outra) */
  because: string[]
  evidence: ActionEvidence[]
  tensions: string[]
  wouldChange: string[]
}

function playbookWhen(action: RecommendedAction) {
  return actionPlaybook.find((r) => r.action === action)?.when ?? ''
}

function channelSpread(sku: Sku) {
  if (!sku.channels.length) return { best: null as null | (typeof sku.channels)[0], worst: null as null | (typeof sku.channels)[0], delta: 0 }
  const sorted = [...sku.channels].sort((a, b) => b.score - a.score)
  const best = sorted[0]!
  const worst = sorted[sorted.length - 1]!
  return { best, worst, delta: best.score - worst.score }
}

function weakHealth(sku: Sku) {
  return sku.healthClass === 'Subperformante' || sku.healthClass === 'Crítico'
}

function strongHealth(sku: Sku) {
  return sku.healthClass === 'Exponencial' || sku.healthClass === 'Consolidada'
}

/** Monta a narrativa de explicabilidade a partir dos sinais do SKU + regra do playbook. */
export function buildActionExplanation(
  sku: Sku,
  action: RecommendedAction = sku.recommendedAction,
): ActionExplanation {
  const family = actionFamilyOf[action]
  const when = playbookWhen(action)
  const exceptions = exceptionsForSku(sku)
  const { best, worst, delta } = channelSpread(sku)
  const substitutes = sku.substituteCount

  const evidence: ActionEvidence[] = [
    {
      id: 'saude',
      label: 'Score de saúde',
      value: `${sku.healthScore} · ${sku.healthClass}`,
      reading: weakHealth(sku)
        ? 'Performance relativa fraca no peer group — pressiona ação de recuperar ou sair.'
        : strongHealth(sku)
          ? 'Saúde forte — favorece acelerar / proteger em vez de corte.'
          : 'Saúde intermediária — ação tende a recuperar ou reconfigurar assortment.',
      tone: weakHealth(sku) ? 'favor' : strongHealth(sku) ? 'favor' : 'contexto',
    },
    {
      id: 'curva',
      label: 'Curva / rótulo',
      value: `${sku.label} · ABC ${sku.abc}`,
      reading: sku.label.startsWith('Ouro')
        ? 'Ouro: corte exige justificativa forte; preferir recuperar ou justificar manutenção.'
        : sku.label.startsWith('Subperformante')
          ? 'Subperformante: entra na lista de partida do corte — ainda assim é ponto de partida.'
          : 'Prata / intermediário: avaliar papel e canal antes de face-out.',
      tone: 'contexto',
    },
    {
      id: 'ciclo',
      label: 'Ciclo de vida',
      value:
        sku.lifecycleStage +
        (sku.declineInCycles != null ? ` · ~${sku.declineInCycles} ciclos` : ''),
      reading:
        sku.lifecycleStage === 'Rampeamento'
          ? 'Volume ainda se formando — não tratar queda recente como subperformance estrutural.'
          : sku.lifecycleStage === 'Declínio' || sku.lifecycleStage === 'Post Mortem'
            ? 'Ciclo avançado — favorece saída controlada, sucessor ou pausa de produção.'
            : sku.lifecycleStage === 'Declínio previsto'
              ? 'Declínio no horizonte — timing de estoque e migração importam mais que corte imediato.'
              : 'Ciclo maduro/estável — priorizar preço, canal e claims.',
      tone:
        sku.lifecycleStage === 'Declínio' || sku.lifecycleStage === 'Post Mortem'
          ? 'favor'
          : 'contexto',
    },
    {
      id: 'fe',
      label: 'Função econômica',
      value: `${sku.fe.feClass} · índice ${sku.fe.feIndex}`,
      reading:
        sku.fe.feClass === 'Detrator'
          ? 'FE detratora: custo/perda pressiona — reforça sair com controle ou pausar produção.'
          : sku.fe.feClass === 'Alerta'
            ? 'FE em alerta: vigiar carregamento e margem no run-out.'
            : 'FE saudável: saúde mercadológica fraca não basta sozinha para desativar.',
      tone: sku.fe.feClass === 'Detrator' ? 'favor' : sku.fe.feClass === 'Saudável' && weakHealth(sku) ? 'contra' : 'contexto',
    },
    {
      id: 'uniq',
      label: 'Uniqueness',
      value: `${sku.uniqueness} · ${sku.uniquenessLevel}`,
      reading:
        sku.uniqueness >= 85
          ? 'Alta uniqueness — lacuna de oferta se cortar; favorece justificar manutenção.'
          : sku.uniqueness <= 40
            ? 'Baixa uniqueness + substitutos — menor risco de lacuna ao sair.'
            : 'Uniqueness moderada — olhar peer group e papel estratégico juntos.',
      tone: sku.uniqueness >= 85 ? 'contra' : sku.uniqueness <= 40 ? 'favor' : 'contexto',
    },
    {
      id: 'estoque',
      label: 'Estoque indústria',
      value: `${sku.stockIndustryDays} dias`,
      reading:
        sku.stockIndustryDays >= 150
          ? 'Alcance longo: desativar agora vira descarte — revisar timing antes do face-out.'
          : sku.stockIndustryDays <= 60
            ? 'Alcance curto: janela favorável para saída controlada se a decisão for cortar.'
            : 'Alcance moderado — cruzar com data de lote/pedido.',
      tone: sku.stockIndustryDays >= 150 ? 'contra' : 'contexto',
    },
    {
      id: 'canal',
      label: 'Dispersão entre canais',
      value: best && worst ? `${best.model} ${best.score} vs ${worst.model} ${worst.score}` : '—',
      reading:
        delta >= 25
          ? 'Canais divergem: redistribuir canal pode ser melhor que desativar o SKU inteiro.'
          : 'Canais alinhados — decisão mais homogênea entre modelos de negócio.',
      tone: delta >= 25 ? 'favor' : 'contexto',
    },
    {
      id: 'margem-desc',
      label: 'Margem · desconto',
      value: `MC ${sku.margin}% · desc. ${sku.discount}% · YoY ${sku.trendYoY > 0 ? '+' : ''}${sku.trendYoY}%`,
      reading:
        sku.discount >= 35
          ? 'Desconto B2C alto pressiona score — testar racionalizar promoção antes de cortar.'
          : sku.margin < 45 && sku.trendYoY < 0
            ? 'Margem fraca + tendência negativa — recupera (preço/reformulação) ou sai.'
            : 'Leitura financeira complementar ao score de saúde.',
      tone: sku.discount >= 35 || (sku.margin < 45 && sku.trendYoY < 0) ? 'favor' : 'contexto',
    },
  ]

  const because = buildBecause(sku, action, { substitutes, delta, exceptions: exceptions.map((e) => e.rule) })
  const tensions = buildTensions(sku, action, exceptions.map((e) => e.rule))
  const wouldChange = buildWouldChange(sku, action)

  // Ajustar tom das evidências conforme a família da ação
  const tuned = evidence.map((e) => tuneEvidenceTone(e, action, sku))

  return {
    action,
    family,
    playbookWhen: when,
    headline: `Por que recomendamos “${action}”`,
    summary: sku.actionRationale,
    because,
    evidence: tuned,
    tensions,
    wouldChange,
  }
}

function buildBecause(
  sku: Sku,
  action: RecommendedAction,
  ctx: { substitutes: number; delta: number; exceptions: string[] },
): string[] {
  const lines: string[] = []
  const when = playbookWhen(action)
  if (when) lines.push(`Regra do playbook: ${when}`)

  switch (action) {
    case 'Manter e acelerar':
      lines.push(
        `Saúde ${sku.healthClass} (${sku.healthScore}) com rótulo ${sku.label} — prioridade é empurrar exposição, não abrir face-out.`,
      )
      break
    case 'Proteger e monitorar':
      lines.push(
        `Papel ${sku.strategicRole} / uniqueness ${sku.uniqueness}: mexer na fórmula ou cortar gera risco desproporcional ao GMV (${sku.gmv} MM).`,
      )
      break
    case 'Expandir distribuição':
      lines.push(
        `Saúde ok, mas penetração/canal abaixo do potencial — ganho vem de distribuição, não de novo SKU.`,
      )
      break
    case 'Repack / claims':
      lines.push(
        `Tendência ${sku.trendYoY}% com papel ainda relevante (${sku.strategicRole}) — pack/claim datado explica parte da queda.`,
      )
      break
    case 'Relançamento':
      lines.push(
        `Uniqueness ${sku.uniquenessLevel} (${sku.uniqueness}) sustenta renovar sem inflar size of line líquido.`,
      )
      break
    case 'Refixação de preço':
      lines.push(
        `ABC ${sku.abc} com margem ${sku.margin}% e índice de preço vs peer sob pressão — demanda existe; preço está desalinhado.`,
      )
      break
    case 'Racionalizar promoção':
      lines.push(
        `Desconto B2C em ${sku.discount}% puxa o score para baixo — testar menos promo antes de tratar como subperformante estrutural.`,
      )
      break
    case 'Reformular produto':
      lines.push(
        `Peer group “${sku.peerGroup}” mudou e o SKU ficou para trás (${sku.healthClass}, YoY ${sku.trendYoY}%).`,
      )
      break
    case 'Redistribuir canal':
      lines.push(
        ctx.delta >= 20
          ? `Scores entre canais divergem (~${ctx.delta} pts) — o problema é de modelo de negócio, não do SKU inteiro.`
          : `Há assimetria de papel entre canais; redistribuir evita corte nacional prematuro.`,
      )
      break
    case 'Regionalizar oferta':
      lines.push(
        `Demanda concentrada no papel/nicho (${sku.strategicRole}) — reduzir cobertura nacional preserva o benefício sem meta de size falsa.`,
      )
      break
    case 'Consolidar gramaturas':
      lines.push(
        `${ctx.substitutes || 'Vários'} itens com overlap no peer “${sku.peerGroup}” — unificar libera espaço sem perder o papel.`,
      )
      break
    case 'Migrar para sucessor':
      lines.push(
        sku.hasBriefing
          ? 'Há briefing/repack em aberto que pode herdar o GMV — planejar ponte de estoque e comunicação.'
          : `Ciclo ${sku.lifecycleStage} com sucessão natural no portfólio — migrar é menos destrutivo que corte seco.`,
      )
      break
    case 'Justificar manutenção':
      lines.push(
        `Score ${sku.healthClass} (${sku.healthScore}), porém uniqueness ${sku.uniqueness} e/ou papel ${sku.strategicRole} tornam o corte estruturalmente caro.`,
      )
      if (ctx.exceptions.length) {
        lines.push(`Exceções ativas: ${ctx.exceptions.join(', ')}.`)
      }
      break
    case 'Pausar produção':
      lines.push(
        `Estoque indústria ${sku.stockIndustryDays}d + tendência ${sku.trendYoY}% — parar fábrica antes de abrir briefing de saída limita descarte.`,
      )
      break
    case 'Revisar timing de estoque':
      lines.push(
        `Subperformance com alcance ${sku.stockIndustryDays}d: a data certa depende de lote/pedido, não só do score.`,
      )
      break
    case 'Sinalizar desativação':
      lines.push(
        `Saúde ${sku.healthClass} (${sku.healthScore}) + uniqueness ${sku.uniquenessLevel} (${sku.uniqueness}) + ${ctx.substitutes} substituto(s) — menor risco de lacuna.`,
      )
      lines.push(
        `FE ${sku.fe.feClass} e ciclo ${sku.lifecycleStage} reforçam saída controlada com data de indústria.`,
      )
      break
    default:
      lines.push(sku.actionRationale)
  }

  return lines
}

function buildTensions(
  sku: Sku,
  action: RecommendedAction,
  exceptionRules: string[],
): string[] {
  const out: string[] = []
  const exitLike =
    action === 'Sinalizar desativação' ||
    action === 'Pausar produção' ||
    action === 'Migrar para sucessor'

  if (exitLike && exceptionRules.length) {
    out.push(
      `Exceção ativa (${exceptionRules.join(', ')}) — a recomendação de saída pode ser override com justificativa.`,
    )
  }
  if (exitLike && sku.uniqueness >= 85) {
    out.push('Uniqueness alta tensiona o corte: falta de substituto real na carta.')
  }
  if (exitLike && sku.label.startsWith('Ouro')) {
    out.push('SKU Ouro na lista de partida: corte precisa de aceite explícito da categoria.')
  }
  if (exitLike && sku.stockIndustryDays >= 150) {
    out.push('Estoque longo: menor perda ≠ ordem — olhar data alternativa e perda assumida.')
  }
  if (exitLike && sku.fe.feClass === 'Saudável') {
    out.push('FE saudável: saúde mercadológica fraca sozinha não fecha o caso de desativação.')
  }
  if (
    (action === 'Manter e acelerar' || action === 'Proteger e monitorar') &&
    weakHealth(sku)
  ) {
    out.push('Saúde fraca tensiona acelerar/proteger — monitorar se não é inércia de marca.')
  }
  if (action === 'Justificar manutenção' && sku.fe.feClass === 'Detrator') {
    out.push('Manutenção com FE detratora: documentar o custo que a categoria aceita carregar.')
  }
  return out
}

function buildWouldChange(sku: Sku, action: RecommendedAction): string[] {
  const out: string[] = []
  if (action === 'Sinalizar desativação') {
    out.push('Se uniqueness ou régua de tom/complementaridade forem confirmadas → Justificar manutenção.')
    out.push('Se estoque/lote alongar a vida → Revisar timing de estoque (não cancelar a intenção).')
    out.push('Se um canal carregar o GMV → Redistribuir canal em vez de face-out total.')
  } else if (action === 'Justificar manutenção' || action === 'Proteger e monitorar') {
    out.push('Se surgir sucessor claro com overlap alto → Migrar para sucessor.')
    out.push('Se FE virar detratora e estoque cair → Pausar produção / sinalizar desativação.')
  } else if (action === 'Racionalizar promoção' || action === 'Refixação de preço') {
    out.push('Se preço/promo não recuperar tendência em 2–3 ciclos → Reformular ou migrar.')
  } else if (action === 'Redistribuir canal') {
    out.push('Se todos os canais convergirem para fraco → Sinalizar desativação com timing de estoque.')
  } else {
    out.push('Se a categoria registrar override com regra de ouro → atualizar a alavanca e a justificativa no fórum.')
    out.push(
      `Mudança material em score (hoje ${sku.healthScore}), FE (${sku.fe.feClass}) ou estoque (${sku.stockIndustryDays}d) recalibra a recomendação.`,
    )
  }
  return out
}

function tuneEvidenceTone(e: ActionEvidence, action: RecommendedAction, sku: Sku): ActionEvidence {
  // Para ações de saída, uniqueness alta e estoque longo são "contra"; para manutenção, o inverso
  const exitLike =
    action === 'Sinalizar desativação' ||
    action === 'Pausar produção' ||
    action === 'Revisar timing de estoque'

  if (e.id === 'uniq') {
    if (exitLike) return { ...e, tone: sku.uniqueness >= 85 ? 'contra' : sku.uniqueness <= 40 ? 'favor' : 'contexto' }
    if (action === 'Justificar manutenção') {
      return { ...e, tone: sku.uniqueness >= 70 ? 'favor' : 'contra' }
    }
  }
  if (e.id === 'estoque' && action === 'Revisar timing de estoque') {
    return { ...e, tone: sku.stockIndustryDays >= 120 ? 'favor' : 'contexto' }
  }
  if (e.id === 'saude' && exitLike) {
    return { ...e, tone: weakHealth(sku) ? 'favor' : 'contra' }
  }
  return e
}

/** Resumo de 1 linha para tabelas / fila */
export function actionWhyOneLiner(sku: Sku): string {
  const exp = buildActionExplanation(sku)
  return exp.because[1] ?? exp.because[0] ?? exp.summary
}
