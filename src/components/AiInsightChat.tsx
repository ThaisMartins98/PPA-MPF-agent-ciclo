import { useEffect, useMemo, useRef, useState } from 'react'
import { usePortfolioFilters } from '../context/FilterContext'
import { feOrder, type FeClass, type Sku } from '../data/mock'

type ChatMsg = { id: string; role: 'user' | 'assistant'; text: string }

const SUGGESTIONS = [
  'Quais são os principais riscos do recorte?',
  'Onde cruzar saúde fraca com detratores de FE?',
  'Quais categorias concentram GMV em alerta?',
  'O que priorizar antes de desativar?',
]

function fmtMm(n: number) {
  return `R$ ${n.toFixed(1)} MM`
}

function pct(n: number, total: number) {
  if (!total) return 0
  return Math.round((n / total) * 100)
}

function topBy<T>(items: T[], key: (t: T) => number, n = 3) {
  return [...items].sort((a, b) => key(b) - key(a)).slice(0, n)
}

function buildInsight(question: string, skus: Sku[]): string {
  const q = question.toLowerCase()
  const n = skus.length
  if (!n) {
    return 'Não há SKUs no recorte atual. Limpe filtros ou amplie a seleção para eu analisar o portfólio.'
  }

  const gmv = skus.reduce((a, s) => a + s.gmv, 0)
  const feReal = skus.reduce((a, s) => a + s.fe.feReal, 0)
  const weak = skus.filter(
    (s) => s.healthClass === 'Crítico' || s.healthClass === 'Subperformante',
  )
  const detratores = skus.filter((s) => s.fe.feClass === 'Detrator')
  const alerta = skus.filter((s) => s.fe.feClass === 'Alerta')
  const saudavel = skus.filter((s) => s.fe.feClass === 'Saudável')
  const criticalQuad = skus.filter(
    (s) =>
      (s.healthClass === 'Crítico' || s.healthClass === 'Subperformante') &&
      s.fe.feClass === 'Detrator',
  )
  const protectQuad = skus.filter(
    (s) =>
      (s.healthClass === 'Exponencial' || s.healthClass === 'Consolidada') &&
      s.fe.feClass === 'Saudável',
  )
  const paradox = skus.filter(
    (s) =>
      (s.healthClass === 'Exponencial' || s.healthClass === 'Consolidada') &&
      s.fe.feClass === 'Detrator',
  )

  const byCat = [...new Set(skus.map((s) => s.category))].map((name) => {
    const list = skus.filter((s) => s.category === name)
    return {
      name,
      count: list.length,
      gmv: list.reduce((a, s) => a + s.gmv, 0),
      weak: list.filter(
        (s) => s.healthClass === 'Crítico' || s.healthClass === 'Subperformante',
      ).length,
      detrator: list.filter((s) => s.fe.feClass === 'Detrator').length,
      alerta: list.filter((s) => s.fe.feClass === 'Alerta').length,
    }
  })

  if (q.includes('risco') || q.includes('atenção') || q.includes('problema')) {
    const topRisk = topBy(byCat, (c) => c.weak + c.detrator * 1.2)
    return [
      `No recorte (${n} SKUs · ${fmtMm(gmv)}), vejo ${weak.length} com saúde fraca (${pct(weak.length, n)}%) e ${detratores.length} detratores de FE (${pct(detratores.length, n)}%).`,
      `O quadrante mais crítico — saúde fraca × FE detrator — tem ${criticalQuad.length} SKUs (${fmtMm(criticalQuad.reduce((a, s) => a + s.gmv, 0))}).`,
      topRisk.length
        ? `Categorias a abrir primeiro: ${topRisk.map((c) => `${c.name} (${c.weak} fracos · ${c.detrator} detratores)`).join('; ')}.`
        : '',
      `Sugestão: filtrar esse quadrante na matriz Saúde × FE e só então montar a fila de desativação.`,
    ]
      .filter(Boolean)
      .join('\n\n')
  }

  if (
    q.includes('cruz') ||
    q.includes('detrator') ||
    q.includes('matriz') ||
    q.includes('quadrante') ||
    q.includes('função')
  ) {
    return [
      `Cruzamento saúde × FE no recorte:`,
      `• Desativação prioritária (fraco × detrator): ${criticalQuad.length} SKUs · ${fmtMm(criticalQuad.reduce((a, s) => a + s.gmv, 0))}`,
      `• Revisar custo/preço (forte × detrator): ${paradox.length} SKUs — saúde comercial ok, FE sangrando`,
      `• Proteger/acelerar (forte × saudável): ${protectQuad.length} SKUs · ${fmtMm(protectQuad.reduce((a, s) => a + s.gmv, 0))}`,
      `Mix FE: ${pct(saudavel.length, n)}% saudável · ${pct(alerta.length, n)}% alerta · ${pct(detratores.length, n)}% detrator.`,
      `Clique no quadrante da matriz para filtrar esses pontos no gráfico de dispersão.`,
    ].join('\n')
  }

  if (q.includes('categoria') || q.includes('gmv') || q.includes('alerta') || q.includes('concentra')) {
    const topAlert = topBy(
      byCat.map((c) => ({
        ...c,
        alertGmv: skus
          .filter((s) => s.category === c.name && s.fe.feClass === 'Alerta')
          .reduce((a, s) => a + s.gmv, 0),
      })),
      (c) => c.alertGmv,
    )
    const topGmv = topBy(byCat, (c) => c.gmv)
    return [
      `Share de GMV por categoria (topo): ${topGmv.map((c) => `${c.name} ${pct(c.gmv, gmv)}%`).join(' · ')}.`,
      `Categorias com mais GMV em alerta FE: ${topAlert
        .filter((c) => c.alertGmv > 0)
        .map((c) => `${c.name} (${fmtMm(c.alertGmv)})`)
        .join('; ') || 'nenhuma relevante no recorte'}.`,
      `FE real consolidada do recorte: ${fmtMm(feReal)}. Use o comparativo por categoria para evitar distorção do consolidado GB.`,
    ].join('\n\n')
  }

  if (q.includes('desativ') || q.includes('prioriz') || q.includes('ação') || q.includes('fazer')) {
    const stock = criticalQuad.filter((s) => s.stockIndustryDays >= 150)
    return [
      `Antes de desativar, priorize nesta ordem:`,
      `1. ${criticalQuad.length} SKUs no quadrante saúde fraca × FE detrator (maior alinhamento comercial + indústria).`,
      `2. Desses, ${stock.length} têm estoque indústria ≥ 150d — timing de sell-out importa para não virar perda na DRE.`,
      `3. ${paradox.length} SKUs “ouro” com FE detrator: não desative por score sozinho — revise custo, preço e carregamento.`,
      `4. Proteja os ${protectQuad.length} do quadrante forte × saudável; são âncoras de produtividade.`,
      `No protótipo: clique no quadrante crítico na matriz e leve os SKUs para a fila de ações.`,
    ].join('\n')
  }

  // default overview
  const feLine = feOrder
    .map((cls: FeClass) => {
      const c = skus.filter((s) => s.fe.feClass === cls).length
      return `${cls} ${pct(c, n)}%`
    })
    .join(' · ')

  return [
    `Leitura rápida do recorte (${n} SKUs · ${fmtMm(gmv)} receita · FE real ${fmtMm(feReal)}):`,
    `• Saúde fraca: ${pct(weak.length, n)}% · FE: ${feLine}`,
    `• Quadrante crítico (fraco × detrator): ${criticalQuad.length} SKUs`,
    `• Paradoxo (forte × detrator): ${paradox.length} SKUs — candidatos a revisão de custo, não a corte cego`,
    `Pergunte sobre riscos, categorias, cruzamento FE×saúde ou priorização de desativação — ou use as sugestões abaixo.`,
  ].join('\n')
}

type AiInsightChatProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AiInsightChat({ open, onOpenChange }: AiInsightChatProps) {
  const { filteredSkus, hasActiveFilters, filters } = usePortfolioFilters()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Olá — sou o assistente de insights do PPA. Pergunte sobre riscos, função econômica, categorias ou o que priorizar antes de desativar. Respondo com base no recorte filtrado atual.',
    },
  ])
  const endRef = useRef<HTMLDivElement>(null)

  const msgSeq = useRef(0)

  const scopeHint = useMemo(() => {
    const parts = [
      filters.category.length ? `cat. ${filters.category.join(', ')}` : '',
      filters.brand.length ? `marca ${filters.brand.join(', ')}` : '',
      filters.parentBrand.length ? filters.parentBrand.join(', ') : '',
      filters.families.length ? `família ${filters.families.join(', ')}` : '',
      filters.strategicRole.length ? `papel ${filters.strategicRole.join(', ')}` : '',
    ].filter(Boolean)
    return hasActiveFilters
      ? `${filteredSkus.length} SKUs · ${parts.join(' · ') || 'filtros ativos'}`
      : `${filteredSkus.length} SKUs · portfólio completo do protótipo`
  }, [filteredSkus.length, filters, hasActiveFilters])

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, busy])

  function ask(question: string) {
    const trimmed = question.trim()
    if (!trimmed || busy) return
    msgSeq.current += 1
    const userId = `u-${msgSeq.current}`
    const userMsg: ChatMsg = { id: userId, role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setBusy(true)
    window.setTimeout(() => {
      const answer = buildInsight(trimmed, filteredSkus)
      msgSeq.current += 1
      setMessages((prev) => [
        ...prev,
        { id: `a-${msgSeq.current}`, role: 'assistant', text: answer },
      ])
      setBusy(false)
    }, 420 + Math.min(800, trimmed.length * 8))
  }

  return (
    <>
      <button
        type="button"
        className={`ai-fab ${open ? 'is-open' : ''}`}
        aria-label={open ? 'Fechar assistente de insights' : 'Abrir assistente de insights com IA'}
        aria-expanded={open}
        title="Conversar com a IA · insights do portfólio"
        onClick={() => onOpenChange(!open)}
      >
        {open ? (
          <span className="ai-icon-label ai-icon-label-close" aria-hidden>
            ✕
          </span>
        ) : (
          <span className="ai-icon-label" aria-hidden>
            IA
          </span>
        )}
      </button>

      {open && (
        <section className="ai-chat-panel" aria-label="Assistente de insights">
          <header className="ai-chat-head">
            <div>
              <p className="ai-chat-title">Assistente de insights</p>
              <p className="muted tiny">{scopeHint}</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onOpenChange(false)}
            >
              Fechar
            </button>
          </header>

          <div className="ai-chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`ai-bubble ai-bubble-${m.role}`}>
                {m.text.split('\n').map((line, i) => (
                  <p key={`${m.id}-${i}`}>{line || '\u00a0'}</p>
                ))}
              </div>
            ))}
            {busy && (
              <div className="ai-bubble ai-bubble-assistant ai-bubble-typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-chat-suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip-btn" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault()
              ask(input)
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre o portfólio…"
              aria-label="Pergunta para o assistente"
              disabled={busy}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !input.trim()}>
              Enviar
            </button>
          </form>
          <p className="muted tiny ai-chat-disclaimer">
            Protótipo · respostas geradas a partir dos dados do recorte (não é modelo externo).
          </p>
        </section>
      )}
    </>
  )
}
