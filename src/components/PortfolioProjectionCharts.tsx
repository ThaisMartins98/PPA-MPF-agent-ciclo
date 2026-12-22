import { useState } from 'react'
import { FloraCard } from './dsgb/FloraCard'
import { FloraSectionHead } from './dsgb/FloraSectionHead'
import { FloraTag } from './dsgb/FloraTag'

const nf = (n: number) => n.toLocaleString('pt-BR')

const EVOLUTION_BASE = [
  { year: '2023', value: 3095, actual: true },
  { year: '2024', value: 2930, actual: true },
  { year: '2025', value: 2621, actual: true },
  { year: '2026', value: 2598, actual: false },
  { year: '2027', value: 2401, actual: false },
  { year: '2028', value: 2416, actual: false },
  { year: '2029', value: 2044, actual: false },
]

type WaterfallStep = {
  label: string
  kind: 'actual' | 'launch' | 'exit' | 'projected'
  value: number
  from: number
  to: number
}

const WATERFALL_BASE: WaterfallStep[] = [
  { label: '2025', kind: 'actual', value: 2621, from: 0, to: 2621 },
  { label: "Lanç. '26", kind: 'launch', value: 314, from: 2621, to: 2935 },
  { label: "Desc. '26", kind: 'exit', value: -337, from: 2935, to: 2598 },
  { label: '2026', kind: 'projected', value: 2598, from: 0, to: 2598 },
  { label: "Lanç. '27", kind: 'launch', value: 353, from: 2598, to: 2951 },
  { label: "Desc. '27", kind: 'exit', value: -550, from: 2951, to: 2401 },
  { label: '2027', kind: 'projected', value: 2401, from: 0, to: 2401 },
  { label: "Lanç. '28", kind: 'launch', value: 327, from: 2401, to: 2728 },
  { label: "Desc. '28", kind: 'exit', value: -312, from: 2728, to: 2416 },
  { label: '2028', kind: 'projected', value: 2416, from: 0, to: 2416 },
  { label: "Lanç. '29", kind: 'launch', value: 290, from: 2416, to: 2706 },
  { label: "Desc. '29", kind: 'exit', value: -662, from: 2706, to: 2044 },
  { label: '2029', kind: 'projected', value: 2044, from: 0, to: 2044 },
]

function pctDelta(from: number, to: number) {
  if (!from) return '0%'
  const p = Math.round(((to - from) / from) * 100)
  return `${p > 0 ? '+' : ''}${p}%`
}

export function PortfolioProjectionCharts({
  scale = 1,
  scopeLabel = '19 categorias',
}: {
  /** Fator proporcional quando há filtros ativos (1 = portfólio completo). */
  scale?: number
  scopeLabel?: string
}) {
  const [hoverEvo, setHoverEvo] = useState<number | null>(null)
  const [hoverWf, setHoverWf] = useState<number | null>(null)

  const evoData = EVOLUTION_BASE.map((d) => ({
    ...d,
    value: Math.max(1, Math.round(d.value * scale)),
  }))

  const wfData = WATERFALL_BASE.map((d) => ({
    ...d,
    value: Math.round(d.value * scale),
    from: Math.round(d.from * scale),
    to: Math.round(d.to * scale),
  }))

  // Dimensões do Gráfico 1 (Evolução 2023–2029)
  const evoW = 920
  const evoH = 320
  const evoPad = { top: 76, right: 24, bottom: 42, left: 56 }
  const evoPlotW = evoW - evoPad.left - evoPad.right
  const evoPlotH = evoH - evoPad.top - evoPad.bottom
  const evoMax = Math.max(10, Math.ceil((evoData[0]!.value * 1.15) / 100) * 100)
  const evoSlot = evoPlotW / evoData.length
  const evoBarW = Math.min(88, evoSlot * 0.68)
  const evoY = (v: number) => evoPad.top + evoPlotH - (v / evoMax) * evoPlotH
  const evoX = (i: number) => evoPad.left + i * evoSlot + evoSlot / 2

  const evoTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(evoMax * t))

  // Dimensões do Gráfico 2 (Waterfall 2025 → 2029)
  const wfW = 960
  const wfH = 330
  const wfPad = { top: 64, right: 20, bottom: 48, left: 56 }
  const wfPlotW = wfW - wfPad.left - wfPad.right
  const wfPlotH = wfH - wfPad.top - wfPad.bottom
  const wfMax = Math.max(
    10,
    Math.ceil((Math.max(...wfData.map((d) => Math.max(d.from, d.to))) * 1.12) / 100) * 100,
  )
  const wfSlot = wfPlotW / wfData.length
  const wfBarW = Math.min(54, wfSlot * 0.72)
  const wfY = (v: number) => wfPad.top + wfPlotH - (v / wfMax) * wfPlotH
  const wfX = (i: number) => wfPad.left + i * wfSlot + wfSlot / 2
  const wfTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(wfMax * t))

  const d23to29 = pctDelta(evoData[0]!.value, evoData[6]!.value)
  const d25to28 = pctDelta(evoData[2]!.value, evoData[5]!.value)
  const d28to29 = pctDelta(evoData[5]!.value, evoData[6]!.value)
  const dWf25to29 = pctDelta(wfData[0]!.value, wfData[12]!.value)

  return (
    <div className="proj-charts-stack">
      {/* Gráfico 1: Evolução de Portfólio 2023–2029 */}
      <FloraCard className="proj-chart-card">
        <FloraSectionHead
          as="h3"
          title={`Evolução de Portfólio 2023–2029 · ${scopeLabel}`}
          description="Realizado (2023–2025) e projetado até 2029."
          actions={
            <div className="proj-legend" aria-label="Legenda">
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--navy" />
                Realizado
              </span>
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--gray" />
                Projetado
              </span>
            </div>
          }
        />

        <div className="proj-chart-wrap">
          <svg
            viewBox={`0 0 ${evoW} ${evoH}`}
            className="proj-svg"
            role="img"
            aria-label={`Evolução de portfólio de 2023 a 2029 (${d23to29})`}
          >
            {/* Linhas de grade horizontais */}
            {evoTicks.map((tick) => {
              const y = evoY(tick)
              return (
                <g key={tick}>
                  <line
                    x1={evoPad.left}
                    x2={evoW - evoPad.right}
                    y1={y}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={evoPad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#6b7280"
                  >
                    {nf(tick)}
                  </text>
                </g>
              )
            })}

            {/* Colchetes de variação (-34%, -8%, -15%) */}
            <g stroke="#374151" strokeWidth="1.25" fill="none">
              {/* 2023 -> 2029 */}
              <path
                d={`M ${evoX(0)} ${evoY(evoData[0]!.value) - 24} L ${evoX(0)} 22 L ${evoX(6)} 22 L ${evoX(6)} ${evoY(evoData[6]!.value) - 24}`}
              />
              {/* 2025 -> 2028 */}
              <path
                d={`M ${evoX(2)} ${evoY(evoData[2]!.value) - 24} L ${evoX(2)} 46 L ${evoX(5)} 46 L ${evoX(5)} ${evoY(evoData[5]!.value) - 24}`}
              />
              {/* 2028 -> 2029 */}
              <path
                d={`M ${evoX(5)} ${evoY(evoData[5]!.value) - 24} L ${evoX(5)} 66 L ${evoX(6)} 66`}
              />
            </g>

            {/* Rótulos dos colchetes */}
            <g
              fontWeight="700"
              fontSize="13"
              fill="var(--flora-color-feedback-negative)"
              textAnchor="middle"
            >
              <rect x={(evoX(0) + evoX(6)) / 2 - 24} y="10" width="48" height="20" rx="4" fill="#ffffff" />
              <text x={(evoX(0) + evoX(6)) / 2} y="25">
                {d23to29}
              </text>

              <rect x={(evoX(2) + evoX(5)) / 2 - 20} y="34" width="40" height="20" rx="4" fill="#ffffff" />
              <text x={(evoX(2) + evoX(5)) / 2} y="49">
                {d25to28}
              </text>

              <rect x={(evoX(5) + evoX(6)) / 2 - 22} y="54" width="44" height="20" rx="4" fill="#ffffff" />
              <text x={(evoX(5) + evoX(6)) / 2} y="69">
                {d28to29}
              </text>
            </g>

            {/* Barras */}
            {evoData.map((d, i) => {
              const cx = evoX(i)
              const top = evoY(d.value)
              const h = evoPad.top + evoPlotH - top
              const isHover = hoverEvo === i
              return (
                <g
                  key={d.year}
                  className="proj-bar-group"
                  onMouseEnter={() => setHoverEvo(i)}
                  onMouseLeave={() => setHoverEvo(null)}
                >
                  <rect
                    x={cx - evoBarW / 2}
                    y={top}
                    width={evoBarW}
                    height={Math.max(2, h)}
                    rx="4"
                    fill={d.actual ? 'var(--flora-color-brand-primary)' : '#9ca3af'}
                    opacity={hoverEvo == null || isHover ? 1 : 0.65}
                  />
                  <text
                    x={cx}
                    y={top - 8}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isHover ? '700' : '600'}
                    fill="#1f2937"
                  >
                    {nf(d.value)}
                  </text>
                  <text
                    x={cx}
                    y={evoH - 16}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={isHover ? '700' : '500'}
                    fill="#4b5563"
                  >
                    {d.year}
                  </text>
                </g>
              )
            })}
          </svg>

          {hoverEvo != null ? (
            <div className="proj-hover-strip" aria-live="polite">
              <FloraTag tone={evoData[hoverEvo]!.actual ? 'info' : 'neutral'}>
                {evoData[hoverEvo]!.year} · {evoData[hoverEvo]!.actual ? 'Realizado' : 'Projetado'}
              </FloraTag>
              <span>
                <strong>{nf(evoData[hoverEvo]!.value)} SKUs ativos</strong>
                {hoverEvo > 0
                  ? ` (${pctDelta(evoData[hoverEvo - 1]!.value, evoData[hoverEvo]!.value)} vs ${evoData[hoverEvo - 1]!.year})`
                  : ''}
              </span>
            </div>
          ) : null}
        </div>
      </FloraCard>

      {/* Gráfico 2: Projeção de Portfólio (Waterfall 2025 → 2029) */}
      <FloraCard className="proj-chart-card">
        <FloraSectionHead
          as="h3"
          title={`Projeção de Portfólio · ${scopeLabel}`}
          description="Lançamentos e descontinuações por ano."
          actions={
            <div className="proj-legend" aria-label="Legenda">
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--navy" />
                Realizado
              </span>
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--blue" />
                Lançamentos (+)
              </span>
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--red" />
                Descontinuações (-)
              </span>
              <span className="proj-legend-item">
                <span className="proj-dot proj-dot--gray" />
                Projetado
              </span>
            </div>
          }
        />

        <div className="proj-chart-wrap">
          <svg
            viewBox={`0 0 ${wfW} ${wfH}`}
            className="proj-svg"
            role="img"
            aria-label={`Projeção de portfólio em cascata de 2025 a 2029 (${dWf25to29})`}
          >
            {/* Grade horizontal */}
            {wfTicks.map((tick) => {
              const y = wfY(tick)
              return (
                <g key={tick}>
                  <line
                    x1={wfPad.left}
                    x2={wfW - wfPad.right}
                    y1={y}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={wfPad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#6b7280"
                  >
                    {nf(tick)}
                  </text>
                </g>
              )
            })}

            {/* Colchete superior 2025 -> 2029 (-22%) */}
            <path
              d={`M ${wfX(0)} ${wfY(wfData[0]!.to) - 22} L ${wfX(0)} 24 L ${wfX(12)} 24 L ${wfX(12)} ${wfY(wfData[12]!.to) - 22}`}
              stroke="#374151"
              strokeWidth="1.25"
              fill="none"
            />
            <rect
              x={(wfX(0) + wfX(12)) / 2 - 24}
              y="12"
              width="48"
              height="20"
              rx="4"
              fill="#ffffff"
            />
            <text
              x={(wfX(0) + wfX(12)) / 2}
              y="27"
              textAnchor="middle"
              fontWeight="700"
              fontSize="13"
              fill="var(--flora-color-feedback-negative)"
            >
              {dWf25to29}
            </text>

            {/* Barras em cascata */}
            {wfData.map((d, i) => {
              const cx = wfX(i)
              const yTop = wfY(Math.max(d.from, d.to))
              const yBot = wfY(Math.min(d.from, d.to))
              const h = Math.max(3, yBot - yTop)
              const isHover = hoverWf === i
              const fill =
                d.kind === 'actual'
                  ? 'var(--flora-color-brand-primary)'
                  : d.kind === 'launch'
                    ? 'var(--flora-color-action-primary)'
                    : d.kind === 'exit'
                      ? 'var(--flora-color-feedback-negative)'
                      : '#9ca3af'

              const labelVal =
                d.kind === 'launch'
                  ? `+${nf(d.value)}`
                  : d.kind === 'exit'
                    ? nf(d.value)
                    : nf(d.value)

              return (
                <g
                  key={d.label}
                  className="proj-bar-group"
                  onMouseEnter={() => setHoverWf(i)}
                  onMouseLeave={() => setHoverWf(null)}
                >
                  <rect
                    x={cx - wfBarW / 2}
                    y={yTop}
                    width={wfBarW}
                    height={h}
                    rx="3"
                    fill={fill}
                    opacity={hoverWf == null || isHover ? 1 : 0.65}
                  />
                  <text
                    x={cx}
                    y={yTop - 7}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isHover ? '700' : '600'}
                    fill={
                      d.kind === 'launch'
                        ? 'var(--flora-color-action-primary)'
                        : d.kind === 'exit'
                          ? 'var(--flora-color-feedback-negative)'
                          : 'var(--flora-color-typography-primary)'
                    }
                  >
                    {labelVal}
                  </text>
                  <text
                    x={cx}
                    y={wfH - 18}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isHover ? '700' : '500'}
                    fill="#4b5563"
                  >
                    {d.label}
                  </text>
                </g>
              )
            })}
          </svg>

          {hoverWf != null ? (
            <div className="proj-hover-strip" aria-live="polite">
              <FloraTag
                tone={
                  wfData[hoverWf]!.kind === 'launch'
                    ? 'info'
                    : wfData[hoverWf]!.kind === 'exit'
                      ? 'negative'
                      : 'neutral'
                }
              >
                {wfData[hoverWf]!.label}
              </FloraTag>
              <span>
                {wfData[hoverWf]!.kind === 'launch' ? (
                  <>
                    <strong>+{nf(wfData[hoverWf]!.value)} lançamentos</strong> ({nf(wfData[hoverWf]!.from)}{' '}
                    → {nf(wfData[hoverWf]!.to)} SKUs)
                  </>
                ) : wfData[hoverWf]!.kind === 'exit' ? (
                  <>
                    <strong>{nf(wfData[hoverWf]!.value)} descontinuações</strong> ({nf(wfData[hoverWf]!.from)}{' '}
                    → {nf(wfData[hoverWf]!.to)} SKUs)
                  </>
                ) : (
                  <>
                    <strong>{nf(wfData[hoverWf]!.value)} SKUs ativos</strong> no fechamento do ano
                  </>
                )}
              </span>
            </div>
          ) : null}
        </div>
      </FloraCard>
    </div>
  )
}
