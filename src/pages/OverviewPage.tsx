import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  channelHealthClass,
  feOrder,
  meta2029,
  strategicPapers,
  type FeClass,
  type HealthClass,
  type LifecycleStage,
  type Sku,
} from '../data/mock'
import { usePortfolioFilters } from '../context/FilterContext'
import { JourneyStrip } from '../components/JourneyStrip'
import { SkuThumb } from '../components/SkuThumb'

function formatMm(value: number) {
  return `R$ ${value.toFixed(1)} MM`
}

function formatBrlCompact(valueMm: number) {
  const reais = valueMm * 1_000_000
  if (reais >= 1_000_000) return `R$ ${(reais / 1_000_000).toFixed(1)}M`
  if (reais >= 1_000) return `R$ ${(reais / 1_000).toFixed(0)}k`
  return `R$ ${reais.toFixed(0)}`
}

/** Ordem de leitura nos chips / breakdowns */
const healthOrder: HealthClass[] = [
  'Exponencial',
  'Consolidada',
  'Sensível',
  'Subperformante',
  'Crítico',
]

/** Eixo X crescente de performance (esquerda = pior) */
const healthAxis: HealthClass[] = [
  'Crítico',
  'Subperformante',
  'Sensível',
  'Consolidada',
  'Exponencial',
]

const lifeOrder: LifecycleStage[] = [
  'Rampeamento',
  'Estável',
  'Amadurecimento',
  'Declínio previsto',
  'Declínio',
  'Post Mortem',
]

/** Eixo X ciclo: esquerda = mais crítico / fim de vida → direita = mais novo */
const lifeAxis: LifecycleStage[] = [
  'Post Mortem',
  'Declínio',
  'Declínio previsto',
  'Amadurecimento',
  'Estável',
  'Rampeamento',
]

/** Dimensões de envelhecimento que o workshop quer enxergar */
const declineDims: LifecycleStage[] = [
  'Amadurecimento',
  'Declínio previsto',
  'Declínio',
  'Post Mortem',
]

const healthSegClass: Record<HealthClass, string> = {
  Exponencial: 'seg-exp',
  Consolidada: 'seg-cons',
  Sensível: 'seg-sens',
  Subperformante: 'seg-sub',
  Crítico: 'seg-crit',
  'Sem Dados': 'seg-na',
}

const feSegClass: Record<FeClass, string> = {
  Saudável: 'seg-fe-ok',
  Alerta: 'seg-fe-warn',
  Detrator: 'seg-fe-bad',
}

const fePalette: Record<FeClass, string> = {
  Saudável: '#3d7a5a',
  Alerta: '#c9a227',
  Detrator: '#9b3d4a',
}

/** Eixo X FE: esquerda = detrator → direita = saudável */
const feAxis: FeClass[] = ['Detrator', 'Alerta', 'Saudável']

const FE_SCORE_BREAKS = [
  { at: 30, label: '30' },
  { at: 55, label: '55' },
] as const

const categoryPalette = [
  '#5c6b3a',
  '#e08a2e',
  '#6b4c9a',
  '#6b7280',
  '#2aa8b8',
  '#1f2937',
  '#1e3a5f',
  '#c9a227',
  '#9b3d4a',
  '#3d7a5a',
]

const REVENUE_ALERT_MM = 0.6

/** Limiares do score 0–100 (alinhados à classificação de saúde) */
const HEALTH_SCORE_BREAKS = [
  { at: 25, label: '25' },
  { at: 45, label: '45' },
  { at: 65, label: '65' },
  { at: 80, label: '80' },
] as const

const SCORE_TICKS = [0, 25, 45, 65, 80, 100] as const

/** Faixas contínuas do ciclo no eixo 0–100 (esquerda = fim de vida) */
const LIFE_SCORE_BANDS: { stage: LifecycleStage; from: number; to: number }[] = [
  { stage: 'Post Mortem', from: 0, to: 16 },
  { stage: 'Declínio', from: 16, to: 33 },
  { stage: 'Declínio previsto', from: 33, to: 50 },
  { stage: 'Amadurecimento', from: 50, to: 67 },
  { stage: 'Estável', from: 67, to: 84 },
  { stage: 'Rampeamento', from: 84, to: 100 },
]

function shortLifeLabel(stage: LifecycleStage) {
  if (stage === 'Declínio previsto') return 'Decl. prev.'
  if (stage === 'Amadurecimento') return 'Amadurec.'
  if (stage === 'Post Mortem') return 'Post Mort.'
  if (stage === 'Rampeamento') return 'Rampeam.'
  return stage
}

function scoreToX(score: number) {
  return Math.min(98, Math.max(2, score))
}

function lifeContinuousX(sku: Sku, seed: string) {
  const band = LIFE_SCORE_BANDS.find((b) => b.stage === sku.lifecycleStage) ?? LIFE_SCORE_BANDS[0]!
  const j = jitter(seed, 1)
  // Espalha dentro da faixa usando o score de saúde (0–100 → posição relativa)
  const t = clamp01((sku.healthScore + j.x * 4) / 100)
  const score = band.from + t * (band.to - band.from)
  return scoreToX(score)
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

type CrossDim = 'saude' | 'ciclo' | 'fe'
/** Eixo Y: receita (log), índice FE ou score de saúde */
type YAxisDim = 'receita' | 'fe' | 'saude'
type ColorDim = 'categoria' | 'marca' | 'canal' | 'papel' | 'fe'
type CompareMode = 'categorias' | 'canais' | 'marcas'

type ScatterPoint = {
  id: string
  sku: Sku
  colorKey: string
  gmv: number
  facetLabel: string
}

const colorDimOptions: { id: ColorDim; label: string; hint: string }[] = [
  { id: 'categoria', label: 'Categoria', hint: 'UN / categoria do SKU' },
  { id: 'marca', label: 'Marca', hint: 'Submarca / brand' },
  { id: 'canal', label: 'Canal', hint: 'B2C, B2B, B2P, BLZ — um ponto por canal' },
  { id: 'papel', label: 'Papel estratégico', hint: 'Papel do SKU no portfólio' },
  {
    id: 'fe',
    label: 'Função econômica',
    hint: 'Clusters FP&A: Saudável · Alerta · Detrator',
  },
]

const yAxisOptions: { id: YAxisDim; label: string; hint: string }[] = [
  { id: 'receita', label: 'Receita', hint: 'GMV em R$ (escala log)' },
  { id: 'fe', label: 'Função econômica', hint: 'Índice FE 0–100 (RF% · visão indústria)' },
  { id: 'saude', label: 'Score de saúde', hint: 'Score mercadológico 0–100' },
]

function colorKeyOf(sku: Sku, dim: ColorDim): string {
  if (dim === 'categoria') return sku.category
  if (dim === 'marca') return sku.brand
  if (dim === 'papel') return sku.strategicRole
  if (dim === 'fe') return sku.fe.feClass
  const top = [...sku.channels].sort((a, b) => b.gmv - a.gmv)[0]
  return top?.model ?? '—'
}

function yMetricOf(sku: Sku, yAxis: YAxisDim, gmv: number) {
  if (yAxis === 'fe') return sku.fe.feIndex
  if (yAxis === 'saude') return sku.healthScore
  return gmv
}

function feScopeShares(list: Sku[]) {
  const counts = feOrder.map((cls) => list.filter((s) => s.fe.feClass === cls).length)
  const [saudavel = 0, alerta = 0, detrator = 0] = pctShares(counts)
  return { saudavel, alerta, detrator }
}

function chainQuadrant(health: HealthClass, fe: FeClass): string {
  const healthWeak = health === 'Crítico' || health === 'Subperformante'
  const healthStrong = health === 'Exponencial' || health === 'Consolidada'
  if (healthStrong && fe === 'Saudável') return 'Proteger / acelerar'
  if (healthStrong && fe === 'Detrator') return 'Revisar custo / preço'
  if (healthWeak && fe === 'Saudável') return 'Recuperar demand'
  if (healthWeak && fe === 'Detrator') return 'Desativação prioritária'
  if (fe === 'Alerta') return 'Monitorar cadeia'
  return 'Atuar seletivo'
}

type BrandPoint = {
  key: string
  brand: string
  parentBrand: string
  category: string
  skus: Sku[]
  count: number
  gmv: number
  margin: number
  healthScore: number
  dominantHealth: HealthClass
  dominantLife: LifecycleStage
  healthMix: Record<string, number>
  lifeMix: Record<string, number>
  declineShare: number
  matureShare: number
}

function weakShare(list: Sku[]) {
  if (!list.length) return 0
  return Math.round(
    (list.filter((s) => s.healthClass === 'Subperformante' || s.healthClass === 'Crítico').length /
      list.length) *
      100,
  )
}

function avgMargin(list: Sku[]) {
  const rev = list.reduce((a, s) => a + s.gmv, 0)
  if (!rev) return 0
  return list.reduce((a, s) => a + s.gmv * s.margin, 0) / rev
}

/** Partes percentuais inteiras que somam exatamente 100 (método do maior resto). */
function pctShares(weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + b, 0)
  if (!total) return weights.map(() => 0)
  const raw = weights.map((w) => (w / total) * 100)
  const floors = raw.map((r) => Math.floor(r))
  let remaining = 100 - floors.reduce((a, b) => a + b, 0)
  const order = raw
    .map((r, i) => ({ i, frac: r - floors[i]! }))
    .sort((a, b) => b.frac - a.frac)
  const result = [...floors]
  for (let k = 0; k < remaining; k++) {
    const idx = order[k]?.i
    if (idx !== undefined) result[idx] = (result[idx] ?? 0) + 1
  }
  return result
}

/** Fracos + fortes = 100% dos SKUs da categoria (Sensível/Sem Dados entram em fracos). */
function healthScopeShares(list: Sku[]) {
  const strongN = list.filter(
    (s) => s.healthClass === 'Exponencial' || s.healthClass === 'Consolidada',
  ).length
  const weakN = list.length - strongN
  const [weak = 0, strong = 0] = pctShares([weakN, strongN])
  return { weak, strong }
}

/**
 * Ciclo em 3 faixas exclusivas que cobrem 100% dos SKUs:
 * Amadurec.* = Rampeamento + Estável + Amadurecimento
 * Declínio = Declínio previsto + Declínio
 * Post Mortem
 */
function lifecycleScopeShares(list: Sku[]) {
  const matureN = list.filter((s) =>
    ['Rampeamento', 'Estável', 'Amadurecimento'].includes(s.lifecycleStage),
  ).length
  const declineN = list.filter((s) =>
    ['Declínio previsto', 'Declínio'].includes(s.lifecycleStage),
  ).length
  const postMortemN = list.filter((s) => s.lifecycleStage === 'Post Mortem').length
  const [mature = 0, decline = 0, postMortem = 0] = pctShares([matureN, declineN, postMortemN])
  return { mature, decline, postMortem }
}

function avgConsumer(list: Sku[], key: 'newCpfIndex' | 'frequencyIndex') {
  const withConsumer = list.filter((s) => s.consumer)
  if (!withConsumer.length) return null
  return Math.round(
    withConsumer.reduce((a, s) => a + (s.consumer?.[key] ?? 0), 0) / withConsumer.length,
  )
}

function modeOf<T extends string>(items: T[]): T {
  const counts = new Map<T, number>()
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1)
  let best = items[0]
  let bestN = 0
  for (const [k, n] of counts) {
    if (n > bestN) {
      best = k
      bestN = n
    }
  }
  return best
}

function mixCount<T extends string>(items: T[], keys: T[]) {
  return Object.fromEntries(keys.map((k) => [k, items.filter((i) => i === k).length])) as Record<
    string,
    number
  >
}

function logPos(valueMm: number, minMm: number, maxMm: number) {
  const min = Math.log10(Math.max(minMm, 0.00025) * 1_000_000)
  const max = Math.log10(Math.max(maxMm, minMm * 1.1) * 1_000_000)
  const v = Math.log10(Math.max(valueMm, 0.00025) * 1_000_000)
  return ((v - min) / (max - min)) * 100
}

function jitter(seed: string, amount = 2.2) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const x = ((h % 1000) / 1000 - 0.5) * amount
  const y = (((h >> 9) % 1000) / 1000 - 0.5) * amount
  return { x, y }
}

const compareModes: { id: CompareMode; label: string }[] = [
  { id: 'categorias', label: 'Categorias' },
  { id: 'canais', label: 'Canais' },
  { id: 'marcas', label: 'Marcas' },
]

export function OverviewPage() {
  const { filteredSkus, toggleFilter, filters } = usePortfolioFilters()
  const [crossDim, setCrossDim] = useState<CrossDim>('saude')
  const [yAxis, setYAxis] = useState<YAxisDim>('receita')
  const [colorDim, setColorDim] = useState<ColorDim>('categoria')
  const [healthFocus, setHealthFocus] = useState<HealthClass | 'Todas'>('Todas')
  const [lifeFocus, setLifeFocus] = useState<LifecycleStage | 'Todas'>('Todas')
  const [feFocus, setFeFocus] = useState<FeClass | 'Todas'>('Todas')
  const [matrixFilter, setMatrixFilter] = useState<{
    health: HealthClass
    fe: FeClass
  } | null>(null)
  const [compareMode, setCompareMode] = useState<CompareMode>('categorias')
  const [hoverPointId, setHoverPointId] = useState<string | null>(null)
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null)

  function clearMatrixFilter() {
    setMatrixFilter(null)
  }

  function selectMatrixCell(health: HealthClass, fe: FeClass) {
    const same = matrixFilter?.health === health && matrixFilter?.fe === fe
    if (same) {
      setMatrixFilter(null)
      return
    }
    setMatrixFilter({ health, fe })
    setHealthFocus('Todas')
    setFeFocus('Todas')
    setLifeFocus('Todas')
    setCrossDim('saude')
    setYAxis('fe')
    setColorDim('fe')
    setSelectedPointId(null)
    requestAnimationFrame(() => {
      document.getElementById('scatter-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const revenue = filteredSkus.reduce((acc, s) => acc + s.gmv, 0)
  const marginYtd =
    revenue > 0
      ? filteredSkus.reduce((acc, s) => acc + s.gmv * s.margin, 0) / revenue
      : 0
  const weakPct = weakShare(filteredSkus)
  const gap2029 = meta2029.currentActiveSkus - meta2029.targetActiveSkus
  const activeSkus = filteredSkus.length
  const hasFilters = Boolean(
    filters.parentBrand.length ||
      filters.category.length ||
      filters.brand.length ||
      filters.sku.trim() ||
      filters.strategicRole.length ||
      filters.families.length,
  )
  const headlineSkus = hasFilters ? activeSkus : meta2029.currentActiveSkus
  const headlineRevenue = hasFilters ? revenue : meta2029.ytdRevenueMm
  const headlineMargin = hasFilters ? marginYtd : meta2029.ytdMarginPct
  const productivity = headlineSkus ? headlineRevenue / headlineSkus : 0

  const categories = useMemo(
    () => [...new Set(filteredSkus.map((s) => s.category))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [filteredSkus],
  )

  const brandPoints = useMemo<BrandPoint[]>(() => {
    const brands = [...new Set(filteredSkus.map((s) => s.brand))]
    return brands.map((brand) => {
      const skus = filteredSkus.filter((s) => s.brand === brand)
      const healths = skus.map((s) => s.healthClass)
      const lives = skus.map((s) => s.lifecycleStage)
      const declineN = skus.filter((s) =>
        ['Declínio previsto', 'Declínio', 'Post Mortem'].includes(s.lifecycleStage),
      ).length
      const matureN = skus.filter((s) => s.lifecycleStage === 'Amadurecimento').length
      return {
        key: `${skus[0]?.parentBrand ?? ''}::${brand}`,
        brand,
        parentBrand: skus[0]?.parentBrand ?? '—',
        category: modeOf(skus.map((s) => s.category)),
        skus,
        count: skus.length,
        gmv: skus.reduce((a, s) => a + s.gmv, 0),
        margin: avgMargin(skus),
        healthScore: Math.round(skus.reduce((a, s) => a + s.healthScore, 0) / skus.length),
        dominantHealth: modeOf(healths),
        dominantLife: modeOf(lives),
        healthMix: mixCount(healths, healthOrder),
        lifeMix: mixCount(lives, lifeOrder),
        declineShare: Math.round((declineN / skus.length) * 100),
        matureShare: Math.round((matureN / skus.length) * 100),
      }
    })
  }, [filteredSkus])

  const focusedSkus = useMemo(() => {
    return filteredSkus.filter((s) => {
      if (matrixFilter) {
        return s.healthClass === matrixFilter.health && s.fe.feClass === matrixFilter.fe
      }
      if (crossDim === 'saude' && healthFocus !== 'Todas') return s.healthClass === healthFocus
      if (crossDim === 'ciclo' && lifeFocus !== 'Todas') return s.lifecycleStage === lifeFocus
      if (crossDim === 'fe' && feFocus !== 'Todas') return s.fe.feClass === feFocus
      return true
    })
  }, [filteredSkus, crossDim, healthFocus, lifeFocus, feFocus, matrixFilter])

  const scatterPoints = useMemo<ScatterPoint[]>(() => {
    if (colorDim === 'canal') {
      return focusedSkus.flatMap((sku) => {
        const channels = sku.channels.length
          ? sku.channels
          : [{ model: '—', score: 0, gmv: sku.gmv }]
        return channels.map((c) => ({
          id: `${sku.id}::${c.model}`,
          sku,
          colorKey: c.model,
          gmv: Math.max(c.gmv, 0.05),
          facetLabel: c.model,
        }))
      })
    }
    return focusedSkus.map((sku) => ({
      id: sku.id,
      sku,
      colorKey: colorKeyOf(sku, colorDim),
      gmv: sku.gmv,
      facetLabel: colorKeyOf(sku, colorDim),
    }))
  }, [focusedSkus, colorDim])

  const groupKeys = useMemo(() => {
    if (colorDim === 'papel') {
      return strategicPapers.map((p) => p.role).filter((role) =>
        scatterPoints.some((p) => p.colorKey === role),
      )
    }
    if (colorDim === 'canal') {
      const order = ['B2C', 'B2B', 'B2P', 'BLZ', '—']
      const present = [...new Set(scatterPoints.map((p) => p.colorKey))]
      return [
        ...order.filter((k) => present.includes(k)),
        ...present.filter((k) => !order.includes(k)).sort((a, b) => a.localeCompare(b, 'pt-BR')),
      ]
    }
    if (colorDim === 'fe') {
      return feOrder.filter((k) => scatterPoints.some((p) => p.colorKey === k))
    }
    return [...new Set(scatterPoints.map((p) => p.colorKey))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    )
  }, [scatterPoints, colorDim])

  const groupColor = useMemo(() => {
    const map = new Map<string, string>()
    groupKeys.forEach((key, i) => {
      if (colorDim === 'fe' && key in fePalette) {
        map.set(key, fePalette[key as FeClass])
      } else {
        map.set(key, categoryPalette[i % categoryPalette.length]!)
      }
    })
    return map
  }, [groupKeys, colorDim])

  const colorDimLabel = colorDimOptions.find((o) => o.id === colorDim)?.label ?? 'Categoria'
  const yAxisLabel = yAxisOptions.find((o) => o.id === yAxis)?.label ?? 'Receita'

  const scatterMeta = useMemo(() => {
    if (yAxis === 'receita') {
      const gmvValues = (scatterPoints.length ? scatterPoints : [{ gmv: 0.1 }, { gmv: 1 }]).map(
        (p) => p.gmv,
      )
      return {
        mode: 'log' as const,
        min: Math.min(...gmvValues, 0.1),
        max: Math.max(...gmvValues, 1),
      }
    }
    const values = scatterPoints.length
      ? scatterPoints.map((p) => yMetricOf(p.sku, yAxis, p.gmv))
      : [0, 100]
    return {
      mode: 'linear' as const,
      min: 0,
      max: 100,
      dataMin: Math.min(...values),
      dataMax: Math.max(...values),
    }
  }, [scatterPoints, yAxis])

  /** Concentração da granularidade escolhida no foco atual */
  const groupPresence = useMemo(() => {
    const total = Math.max(1, scatterPoints.length)
    return groupKeys
      .map((name) => {
        const pts = scatterPoints.filter((p) => p.colorKey === name)
        if (!pts.length) return null
        return {
          name,
          count: pts.length,
          share: Math.round((pts.length / total) * 100),
          gmv: pts.reduce((a, p) => a + p.gmv, 0),
        }
      })
      .filter(Boolean) as { name: string; count: number; share: number; gmv: number }[]
  }, [groupKeys, scatterPoints])

  const declineBreakdown = useMemo(() => {
    return declineDims.map((stage) => {
      const skus = filteredSkus.filter((s) => s.lifecycleStage === stage)
      const byGroup = groupKeys
        .map((name) => ({
          name,
          count: skus.filter((s) => {
            if (colorDim === 'canal') return s.channels.some((c) => c.model === name)
            return colorKeyOf(s, colorDim) === name
          }).length,
        }))
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count)
      return {
        stage,
        count: skus.length,
        brands: new Set(skus.map((s) => s.brand)).size,
        topGroups: byGroup.slice(0, 3),
      }
    })
  }, [filteredSkus, groupKeys, colorDim])

  const healthBreakdown = useMemo(() => {
    return (['Crítico', 'Exponencial', 'Subperformante', 'Consolidada'] as HealthClass[]).map(
      (health) => {
        const skus = filteredSkus.filter((s) => s.healthClass === health)
        const byGroup = groupKeys
          .map((name) => ({
            name,
            count: skus.filter((s) => {
              if (colorDim === 'canal') return s.channels.some((c) => c.model === name)
              return colorKeyOf(s, colorDim) === name
            }).length,
          }))
          .filter((c) => c.count > 0)
          .sort((a, b) => b.count - a.count)
        return { health, count: skus.length, topGroups: byGroup.slice(0, 3) }
      },
    )
  }, [filteredSkus, groupKeys, colorDim])

  const categoryCompare = useMemo(() => {
    const rows = categories
      .map((name) => {
        const skus = filteredSkus.filter((s) => s.category === name)
        const gmv = skus.reduce((a, s) => a + s.gmv, 0)
        const health = healthScopeShares(skus)
        const life = lifecycleScopeShares(skus)
        const fe = feScopeShares(skus)
        return {
          name,
          count: skus.length,
          gmv,
          weak: health.weak,
          strong: health.strong,
          mature: life.mature,
          decline: life.decline,
          postMortem: life.postMortem,
          feSaudavel: fe.saudavel,
          feAlerta: fe.alerta,
          feDetrator: fe.detrator,
          newCpf: avgConsumer(skus, 'newCpfIndex'),
          criticality: health.weak * 0.4 + fe.detrator * 0.35 + life.postMortem * 0.25,
        }
      })
      .filter((r) => r.count > 0)

    const gmvShares = pctShares(rows.map((r) => r.gmv))
    return rows
      .map((row, i) => ({ ...row, gmvShare: gmvShares[i] ?? 0 }))
      .sort((a, b) => b.criticality - a.criticality)
  }, [categories, filteredSkus])

  /** Matriz Saúde × Função Econômica (segmentação de cadeia) */
  const feHealthMatrix = useMemo(() => {
    const healthBands: HealthClass[] = [
      'Exponencial',
      'Consolidada',
      'Sensível',
      'Subperformante',
      'Crítico',
    ]
    return healthBands.map((health) => ({
      health,
      cells: feOrder.map((fe) => {
        const items = filteredSkus.filter(
          (s) => s.healthClass === health && s.fe.feClass === fe,
        )
        return {
          fe,
          count: items.length,
          gmv: items.reduce((a, s) => a + s.gmv, 0),
          feReal: items.reduce((a, s) => a + s.fe.feReal, 0),
          action: chainQuadrant(health, fe),
        }
      }),
    }))
  }, [filteredSkus])

  const channelCompare = useMemo(() => {
    const models = ['B2C', 'B2B', 'B2P', 'BLZ'] as const
    return models
      .map((model) => {
        const entries = filteredSkus.flatMap((s) =>
          s.channels.filter((c) => c.model === model).map((c) => ({ sku: s, channel: c })),
        )
        if (!entries.length) return null
        const gmv = entries.reduce((a, e) => a + e.channel.gmv, 0)
        const avgScore =
          entries.reduce((a, e) => a + e.channel.score, 0) / Math.max(1, entries.length)
        const weak = Math.round(
          (entries.filter((e) => e.channel.score < 45).length / entries.length) * 100,
        )
        const heroes = entries.filter((e) => e.channel.score >= 80).length
        return {
          model,
          skuCount: new Set(entries.map((e) => e.sku.id)).size,
          gmv,
          avgScore: Math.round(avgScore),
          health: channelHealthClass(avgScore),
          weak,
          heroes,
        }
      })
      .filter(Boolean) as {
      model: string
      skuCount: number
      gmv: number
      avgScore: number
      health: HealthClass
      weak: number
      heroes: number
    }[]
  }, [filteredSkus])

  const brandCompare = useMemo(() => {
    return [...brandPoints]
      .map((b) => ({
        name: b.brand,
        parent: b.parentBrand,
        count: b.count,
        gmv: b.gmv,
        newCpf: avgConsumer(b.skus, 'newCpfIndex') ?? 0,
        frequency: avgConsumer(b.skus, 'frequencyIndex') ?? 0,
        weak: weakShare(b.skus),
        margin: b.margin,
        decline: b.declineShare,
      }))
      .sort((a, b) => b.newCpf - a.newCpf || b.frequency - a.frequency)
  }, [brandPoints])

  const macroSignals = useMemo(() => {
    return categoryCompare
      .filter((c) => c.criticality >= 35 || ((c.newCpf ?? 100) < 40 && c.postMortem >= 20))
      .slice(0, 3)
      .map((c) => ({
        name: c.name,
        reading:
          c.postMortem >= 25 && (c.newCpf ?? 100) < 45
            ? `Baixa atratividade (CPF ${c.newCpf ?? '—'}) e ${c.postMortem}% em Post Mortem — discussão macro de desativação.`
            : c.weak >= 40
              ? `${c.weak}% sub/crítico · ${c.decline}% em declínio — priorizar drill-down antes de cortar.`
              : `${c.mature}% amadurecimento · ${c.decline}% declínio — mapear canais e papel.`,
      }))
  }, [categoryCompare])

  const priorities = useMemo(() => {
    const items = [
      {
        id: 'regua',
        title: 'Régua com saúde fraca',
        count: filteredSkus.filter(
          (s) =>
            s.strategicRole === 'Régua de cores' &&
            (s.healthClass === 'Subperformante' || s.healthClass === 'Crítico'),
        ).length,
        reading: 'Substituir tom/base — não matar a carta.',
        to: '/mapa',
      },
      {
        id: 'freq',
        title: 'Frequência com margem baixa',
        count: filteredSkus.filter((s) => s.strategicRole === 'Frequência' && s.margin < 32).length,
        reading: 'Manter o papel de recompra com outro SKU.',
        to: '/acoes',
      },
      {
        id: 'stock',
        title: 'Estoque longo na DRE',
        count: filteredSkus.filter((s) => s.stockIndustryDays >= 150).length,
        reading: 'Corte seco vira perda/descarte — timing importa.',
        to: '/acoes',
      },
    ].filter((p) => p.count > 0)
    return items.slice(0, 3)
  }, [filteredSkus])

  const attention = [...filteredSkus].sort((a, b) => a.healthScore - b.healthScore).slice(0, 4)

  const categoryColor = useMemo(() => {
    const map = new Map<string, string>()
    categories.forEach((c, i) => map.set(c, categoryPalette[i % categoryPalette.length]))
    return map
  }, [categories])

  const xOfPoint = (point: ScatterPoint) => {
    const j = jitter(point.id + colorDim, 1.2)
    if (crossDim === 'saude') {
      return Math.min(98, Math.max(2, scoreToX(point.sku.healthScore) + j.x * 0.35))
    }
    if (crossDim === 'fe') {
      return Math.min(98, Math.max(2, scoreToX(point.sku.fe.feIndex) + j.x * 0.35))
    }
    return lifeContinuousX(point.sku, point.id + colorDim)
  }

  const yOfPoint = (point: ScatterPoint) => {
    const j = jitter(point.id + yAxis, 2.8)
    const metric = yMetricOf(point.sku, yAxis, point.gmv)
    if (scatterMeta.mode === 'log') {
      return Math.min(96, Math.max(4, logPos(metric, scatterMeta.min, scatterMeta.max) + j.y))
    }
    return Math.min(96, Math.max(4, metric + j.y * 0.4))
  }

  const hovered = scatterPoints.find((p) => p.id === hoverPointId) ?? null
  const selectedPoint = scatterPoints.find((p) => p.id === selectedPointId) ?? null
  const selected = selectedPoint?.sku ?? null
  const selectedBrandPeers = selected
    ? filteredSkus.filter((s) => s.brand === selected.brand && s.id !== selected.id)
    : []
  const pinPoint = selectedPoint ?? hovered

  const focusLabel = matrixFilter
    ? `${matrixFilter.health} × FE ${matrixFilter.fe}`
    : crossDim === 'saude'
      ? healthFocus === 'Todas'
        ? 'todas as classes de saúde'
        : healthFocus
      : crossDim === 'fe'
        ? feFocus === 'Todas'
          ? 'todos os clusters de FE'
          : feFocus
        : lifeFocus === 'Todas'
          ? 'todas as fases de ciclo'
          : lifeFocus

  const alertCount =
    crossDim === 'saude'
      ? filteredSkus.filter((s) => s.healthClass === 'Crítico' || s.healthClass === 'Subperformante')
          .length
      : crossDim === 'fe'
        ? filteredSkus.filter((s) => s.fe.feClass === 'Detrator').length
        : filteredSkus.filter((s) =>
            ['Declínio previsto', 'Declínio', 'Post Mortem'].includes(s.lifecycleStage),
          ).length

  const xAxisCaption =
    crossDim === 'saude'
      ? 'score de saúde 0–100 (visão mercadológica / consumidor)'
      : crossDim === 'fe'
        ? 'função econômica 0–100 (visão indústria / FP&A · RF%)'
        : 'ciclo de vida (faixas contínuas · post mortem → rampeamento)'

  const yAxisCaption =
    yAxis === 'receita'
      ? colorDim === 'canal'
        ? 'Receita no canal (R$)'
        : 'Receita (R$)'
      : yAxis === 'fe'
        ? 'Função econômica (índice)'
        : 'Score de saúde'

  return (
    <div className="page page-wide stack-lg overview-page">
      <header className="exec-hero">
        <div>
          <p className="eyebrow">Visão executiva</p>
          <h2 className="page-title">Como está o portfólio neste recorte?</h2>
          <p className="lede">
            Cruze score de saúde, ciclo de vida ou função econômica (visão indústria/FP&A) com a
            granularidade que quiser. Alterne o eixo Y entre receita, FE e saúde — base da
            segmentação de cadeia.
          </p>
        </div>
        <div className="exec-hero-links">
          <Link className="btn btn-ghost btn-sm" to="/ciclo-vida">
            Ciclo de vida
          </Link>
          <Link className="btn btn-ghost btn-sm" to="/mapa">
            Mapa
          </Link>
          <Link className="btn btn-primary btn-sm" to="/acoes">
            Fila de ações
          </Link>
        </div>
      </header>

      <JourneyStrip />

      <section className="kpi-row kpi-row-exec" aria-label="Indicadores YTD do portfólio">
        <article className="panel kpi-card kpi-card-hero">
          <p className="muted tiny">SKUs ativos</p>
          <p className="metric-xl">{headlineSkus.toLocaleString('pt-BR')}</p>
          <p className="muted">
            {hasFilters
              ? `No recorte · ${weakPct}% sub/crítico`
              : `Portfólio YTD · meta 2029 ${meta2029.targetActiveSkus.toLocaleString('pt-BR')} · gap ${gap2029.toLocaleString('pt-BR')}`}
          </p>
        </article>
        <article className="panel kpi-card kpi-card-hero">
          <p className="muted tiny">Receita YTD</p>
          <p className="metric-xl">{formatMm(headlineRevenue)}</p>
          <p className="muted">
            {hasFilters
              ? `Recorte filtrado · ${formatMm(productivity)} / SKU`
              : `Visão corporativa · ${formatMm(productivity)} / SKU`}
          </p>
        </article>
        <article className="panel kpi-card kpi-card-hero">
          <p className="muted tiny">Margem YTD</p>
          <p className="metric-xl">{headlineMargin.toFixed(1)}%</p>
          <p className="muted">
            {weakPct >= 40
              ? 'Saúde fraca concentrada — cruzar papel antes de cortar'
              : weakPct >= 20
                ? 'Há bolsões de risco no cruzamento abaixo'
                : 'Recorte relativamente saudável'}
          </p>
        </article>
      </section>

      <section id="scatter-panel" className="panel exec-chart-panel scatter-panel">
        <div className="panel-head exec-chart-head">
          <div>
            <h3>
              Diagnóstico cruzado · dispersão do portfólio (
              {scatterPoints.length.toLocaleString('pt-BR')} pontos · #
              {alertCount.toLocaleString('pt-BR')} no radar)
            </h3>
            <p className="muted tiny">
              Eixo X = {xAxisCaption} · eixo Y = {yAxisLabel.toLowerCase()} · cor ={' '}
              {colorDimLabel.toLowerCase()}. Clique no ponto para identificar o SKU.
            </p>
            {matrixFilter && (
              <p className="matrix-filter-banner">
                Filtrado pela matriz:{' '}
                <strong>
                  {matrixFilter.health} × FE {matrixFilter.fe}
                </strong>{' '}
                ({focusedSkus.length} SKUs)
                <button type="button" className="text-link" onClick={clearMatrixFilter}>
                  Limpar filtro
                </button>
              </p>
            )}
          </div>
          <div className="scatter-controls">
            <div className="seg-control" role="tablist" aria-label="Eixo X">
              <button
                type="button"
                role="tab"
                aria-selected={crossDim === 'saude'}
                className={`seg-btn ${crossDim === 'saude' ? 'is-active' : ''}`}
                onClick={() => {
                  clearMatrixFilter()
                  setCrossDim('saude')
                  setSelectedPointId(null)
                }}
              >
                Saúde
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={crossDim === 'fe'}
                className={`seg-btn ${crossDim === 'fe' ? 'is-active' : ''}`}
                title="Função econômica · visão indústria/FP&A"
                onClick={() => {
                  clearMatrixFilter()
                  setCrossDim('fe')
                  setSelectedPointId(null)
                }}
              >
                Função econômica
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={crossDim === 'ciclo'}
                className={`seg-btn ${crossDim === 'ciclo' ? 'is-active' : ''}`}
                onClick={() => {
                  clearMatrixFilter()
                  setCrossDim('ciclo')
                  setSelectedPointId(null)
                }}
              >
                Ciclo · declínios
              </button>
            </div>
            <div className="seg-control" role="tablist" aria-label="Eixo Y">
              {yAxisOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={yAxis === opt.id}
                  className={`seg-btn ${yAxis === opt.id ? 'is-active' : ''}`}
                  title={opt.hint}
                  onClick={() => {
                    setYAxis(opt.id)
                    setSelectedPointId(null)
                  }}
                >
                  Y · {opt.label}
                </button>
              ))}
            </div>
            <div className="seg-control" role="tablist" aria-label="Granularidade da cor">
              {colorDimOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={colorDim === opt.id}
                  className={`seg-btn ${colorDim === opt.id ? 'is-active' : ''}`}
                  title={opt.hint}
                  onClick={() => {
                    setColorDim(opt.id)
                    setSelectedPointId(null)
                    setHoverPointId(null)
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="focus-chips" role="group" aria-label="Filtro do diagnóstico">
          {matrixFilter ? (
            <>
              <button type="button" className="chip-btn is-active" onClick={clearMatrixFilter}>
                Matriz · {matrixFilter.health} × {matrixFilter.fe}
              </button>
              <button type="button" className="chip-btn" onClick={clearMatrixFilter}>
                Limpar quadrante
              </button>
            </>
          ) : crossDim === 'saude' ? (
            <>
              <button
                type="button"
                className={`chip-btn ${healthFocus === 'Todas' ? 'is-active' : ''}`}
                onClick={() => setHealthFocus('Todas')}
              >
                Todas
              </button>
              {healthOrder.map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`chip-btn ${healthFocus === h ? 'is-active' : ''}`}
                  onClick={() => setHealthFocus(h)}
                >
                  <i className={`stack-dot ${healthSegClass[h]}`} />
                  {h}
                </button>
              ))}
            </>
          ) : crossDim === 'fe' ? (
            <>
              <button
                type="button"
                className={`chip-btn ${feFocus === 'Todas' ? 'is-active' : ''}`}
                onClick={() => setFeFocus('Todas')}
              >
                Todas
              </button>
              {feOrder.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  className={`chip-btn ${feFocus === cls ? 'is-active' : ''}`}
                  onClick={() => setFeFocus(cls)}
                >
                  <i className={`stack-dot ${feSegClass[cls]}`} />
                  {cls}
                </button>
              ))}
            </>
          ) : (
            <>
              <button
                type="button"
                className={`chip-btn ${lifeFocus === 'Todas' ? 'is-active' : ''}`}
                onClick={() => setLifeFocus('Todas')}
              >
                Todas
              </button>
              {lifeOrder.map((stage) => (
                <button
                  key={stage}
                  type="button"
                  className={`chip-btn ${lifeFocus === stage ? 'is-active' : ''} ${
                    declineDims.includes(stage) ? 'chip-decline' : ''
                  }`}
                  onClick={() => setLifeFocus(stage)}
                >
                  {stage}
                </button>
              ))}
            </>
          )}
        </div>

        {scatterPoints.length === 0 ? (
          <p className="muted">Nenhum SKU no foco atual ({focusLabel}).</p>
        ) : (
          <div className="scatter-layout scatter-layout-cross">
            <div className="scatter-legend">
              {groupKeys.map((key) => (
                <span key={key}>
                  <i className="scatter-dot" style={{ background: groupColor.get(key) }} />
                  {key}
                  <em className="legend-count">
                    ({scatterPoints.filter((p) => p.colorKey === key).length})
                  </em>
                </span>
              ))}
            </div>

            <div
              className="scatter-plot scatter-plot-bands"
              role="img"
              aria-label={`Dispersão por ${crossDim} com Y=${yAxis} e cor por ${colorDimLabel}`}
            >
              <div className="scatter-y-axis" aria-hidden>
                <span>
                  {scatterMeta.mode === 'log'
                    ? formatBrlCompact(scatterMeta.max)
                    : String(scatterMeta.max)}
                </span>
                <span>{yAxisCaption}</span>
                <span>
                  {scatterMeta.mode === 'log'
                    ? formatBrlCompact(scatterMeta.min)
                    : String(scatterMeta.min)}
                </span>
              </div>
              <div className="scatter-canvas">
                {crossDim === 'saude'
                  ? HEALTH_SCORE_BREAKS.map((b) => (
                      <div
                        key={b.at}
                        className="scatter-band-line scatter-score-break"
                        style={{ left: `${b.at}%` }}
                        title={`Limiar score ${b.label}`}
                      />
                    ))
                  : crossDim === 'fe'
                    ? FE_SCORE_BREAKS.map((b) => (
                        <div
                          key={b.at}
                          className="scatter-band-line scatter-score-break"
                          style={{ left: `${b.at}%` }}
                          title={`Limiar FE ${b.label}`}
                        />
                      ))
                    : LIFE_SCORE_BANDS.slice(1).map((b) => (
                        <div
                          key={b.stage}
                          className="scatter-band-line"
                          style={{ left: `${b.from}%` }}
                        />
                      ))}
                {yAxis === 'receita' && (
                  <div
                    className="scatter-ref-h"
                    style={{
                      bottom: `${logPos(REVENUE_ALERT_MM, scatterMeta.min, scatterMeta.max)}%`,
                    }}
                    title={`Ref. ${formatMm(REVENUE_ALERT_MM)}`}
                  />
                )}
                {(yAxis === 'fe' || yAxis === 'saude') &&
                  (yAxis === 'fe' ? FE_SCORE_BREAKS : HEALTH_SCORE_BREAKS).map((b) => (
                    <div
                      key={`y-${b.at}`}
                      className="scatter-ref-h scatter-ref-soft"
                      style={{ bottom: `${b.at}%` }}
                      title={`Limiar Y ${b.label}`}
                    />
                  ))}
                {scatterPoints.map((point) => {
                  const left = xOfPoint(point)
                  const bottom = yOfPoint(point)
                  const size = 8 + Math.min(13, Math.sqrt(point.gmv) * 2.1)
                  const dimmed =
                    selectedPointId != null && selectedPointId !== point.id ? 'is-dim' : ''
                  const isActive = selectedPointId === point.id || hoverPointId === point.id
                  const xLabel =
                    crossDim === 'saude'
                      ? point.sku.healthClass
                      : crossDim === 'fe'
                        ? point.sku.fe.feClass
                        : point.sku.lifecycleStage
                  return (
                    <button
                      key={point.id}
                      type="button"
                      className={`scatter-point scatter-sku ${dimmed} ${isActive ? 'is-hot' : ''}`}
                      style={{
                        left: `${left}%`,
                        bottom: `${bottom}%`,
                        width: size,
                        height: size,
                        background: groupColor.get(point.colorKey) ?? '#64748b',
                      }}
                      aria-label={`${point.sku.name}. ${point.facetLabel}. saúde ${point.sku.healthScore}. FE ${point.sku.fe.feIndex} (${point.sku.fe.feClass}). ${xLabel}. ${formatMm(point.gmv)}`}
                      title={`${point.sku.name} · saúde ${point.sku.healthScore} · FE ${point.sku.fe.feIndex}${
                        colorDim === 'canal' ? ` · ${point.facetLabel}` : ''
                      }`}
                      onMouseEnter={() => setHoverPointId(point.id)}
                      onMouseLeave={() => setHoverPointId(null)}
                      onFocus={() => setHoverPointId(point.id)}
                      onBlur={() => setHoverPointId(null)}
                      onClick={() =>
                        setSelectedPointId((prev) => (prev === point.id ? null : point.id))
                      }
                    />
                  )
                })}
                {pinPoint && (
                  <div
                    className={`scatter-tooltip scatter-pin ${selectedPoint ? 'is-pinned' : ''}`}
                    style={{
                      left: `${Math.min(72, Math.max(12, xOfPoint(pinPoint)))}%`,
                      bottom: `${Math.min(84, Math.max(12, yOfPoint(pinPoint) + 6))}%`,
                    }}
                  >
                    <strong>{pinPoint.sku.name}</strong>
                    <span className="scatter-pin-code">{pinPoint.sku.sku}</span>
                    <span>
                      {colorDimLabel}: {pinPoint.facetLabel}
                      {colorDim !== 'categoria' ? ` · ${pinPoint.sku.category}` : ''}
                      {colorDim !== 'marca' ? ` · ${pinPoint.sku.brand}` : ''}
                    </span>
                    <span>
                      Saúde {pinPoint.sku.healthScore} · FE {pinPoint.sku.fe.feIndex} (
                      {pinPoint.sku.fe.feClass}) · {formatMm(pinPoint.gmv)}
                    </span>
                    {selectedPoint && (
                      <span className="scatter-pin-hint">Selecionado · veja o detalhe abaixo</span>
                    )}
                  </div>
                )}
              </div>
              {crossDim === 'saude' ? (
                <>
                  <div className="scatter-x-axis scatter-x-score" aria-hidden>
                    {SCORE_TICKS.map((tick) => (
                      <span
                        key={tick}
                        className="scatter-score-tick"
                        style={{ left: `${tick}%` }}
                      >
                        {tick}
                      </span>
                    ))}
                  </div>
                  <div className="scatter-x-axis scatter-x-bands scatter-x-classes" aria-hidden>
                    {healthAxis.map((band) => (
                      <span key={band} className="scatter-x-tick">
                        {band}
                      </span>
                    ))}
                  </div>
                  <p className="scatter-x-caption muted tiny">
                    Score de saúde (0–100) · ← crítico  exponencial →
                  </p>
                </>
              ) : crossDim === 'fe' ? (
                <>
                  <div className="scatter-x-axis scatter-x-score" aria-hidden>
                    {[0, 30, 55, 100].map((tick) => (
                      <span
                        key={tick}
                        className="scatter-score-tick"
                        style={{ left: `${tick}%` }}
                      >
                        {tick}
                      </span>
                    ))}
                  </div>
                  <div className="scatter-x-axis scatter-x-bands scatter-x-classes" aria-hidden>
                    {feAxis.map((band) => (
                      <span key={band} className="scatter-x-tick">
                        {band}
                      </span>
                    ))}
                  </div>
                  <p className="scatter-x-caption muted tiny">
                    Função econômica (RF%) · ← detrator  saudável → · FE = MC − CC − perdas
                  </p>
                </>
              ) : (
                <>
                  <div className="scatter-x-axis scatter-x-bands" aria-hidden>
                    {lifeAxis.map((band) => (
                      <span key={band} className="scatter-x-tick">
                        {shortLifeLabel(band)}
                      </span>
                    ))}
                  </div>
                  <p className="scatter-x-caption muted tiny">
                    ← fim de ciclo  início / rampeamento →
                  </p>
                </>
              )}
            </div>

            <aside className="scatter-callout scatter-insight">
              <p className="tiny scatter-callout-title">
                {colorDimLabel} em {focusLabel}
              </p>
              {groupPresence.length === 0 ? (
                <p className="muted tiny">Sem itens neste foco.</p>
              ) : (
                <ul>
                  {groupPresence.slice(0, 6).map((c) => (
                    <li key={c.name}>
                      <span className="compare-cat">
                        <i
                          className="scatter-dot"
                          style={{ background: groupColor.get(c.name) }}
                        />
                        {c.name}
                      </span>
                      <strong>
                        {c.count} <span className="muted">({c.share}%)</span>
                      </strong>
                    </li>
                  ))}
                </ul>
              )}

              {crossDim === 'saude' ? (
                <div className="insight-mini">
                  <p className="tiny scatter-callout-title">
                    Onde está o crítico / exponencial ({colorDimLabel.toLowerCase()})
                  </p>
                  <ul className="insight-mini-list">
                    {healthBreakdown
                      .filter((h) => h.count > 0)
                      .map((h) => (
                        <li key={h.health}>
                          <strong>{h.health}</strong>
                          <span className="muted tiny">
                            {h.count} SKUs ·{' '}
                            {h.topGroups.map((c) => `${c.name} (${c.count})`).join(' · ') || '—'}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : crossDim === 'fe' ? (
                <div className="insight-mini">
                  <p className="tiny scatter-callout-title">Clusters FE no recorte</p>
                  <ul className="insight-mini-list">
                    {feOrder.map((cls) => {
                      const n = filteredSkus.filter((s) => s.fe.feClass === cls).length
                      return (
                        <li key={cls}>
                          <strong>
                            <i
                              className="scatter-dot"
                              style={{ background: fePalette[cls], marginRight: 6 }}
                            />
                            {cls}
                          </strong>
                          <span className="muted tiny">
                            {n} SKUs ·{' '}
                            {filteredSkus.length
                              ? Math.round((n / filteredSkus.length) * 100)
                              : 0}
                            %
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                  <p className="muted tiny" style={{ marginTop: '0.4rem' }}>
                    FE real = MC − carregamento − perdas. Combine com Y = score de saúde para
                    segmentação de cadeia.
                  </p>
                </div>
              ) : (
                <div className="insight-mini">
                  <p className="tiny scatter-callout-title">
                    Dimensões de declínio ({colorDimLabel.toLowerCase()})
                  </p>
                  <ul className="insight-mini-list">
                    {declineBreakdown.map((d) => (
                      <li key={d.stage}>
                        <strong>
                          {d.stage} <span className="muted">({d.count})</span>
                        </strong>
                        <span className="muted tiny">
                          {d.brands} marcas ·{' '}
                          {d.topGroups.map((c) => `${c.name} (${c.count})`).join(' · ') ||
                            'sem itens'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="muted tiny" style={{ marginTop: '0.65rem' }}>
                Cor = {colorDimLabel.toLowerCase()} · Y = {yAxisLabel.toLowerCase()}
              </p>
            </aside>
          </div>
        )}

        {selected && selectedPoint && (
          <div className="exec-drill brand-drill sku-insight-card" id="scatter-sku-insight">
            <div className="panel-head">
              <div className="sku-insight-head">
                <SkuThumb sku={selected} size={64} />
                <div>
                <p className="eyebrow" style={{ marginBottom: '0.2rem' }}>
                  SKU selecionado no gráfico
                  {colorDim === 'canal' ? ` · canal ${selectedPoint.facetLabel}` : ''}
                </p>
                <h3>{selected.name}</h3>
                <p className="muted tiny">
                  Código <strong>{selected.sku}</strong> · {selected.category} · {selected.brand} ·{' '}
                  {selected.parentBrand}
                </p>
                <p className="muted tiny">
                  Papel {selected.strategicRole} ·{' '}
                  {colorDim === 'canal'
                    ? `${formatMm(selectedPoint.gmv)} no canal`
                    : formatMm(selected.gmv)}{' '}
                  · margem {selected.margin.toFixed(0)}% · saúde {selected.healthScore} · FE{' '}
                  {selected.fe.feIndex} ({selected.fe.feClass})
                </p>
                <p className="muted tiny">
                  FE real {formatMm(selected.fe.feReal)} = MC {formatMm(selected.fe.mc)} − CC{' '}
                  {formatMm(selected.fe.carryingCost)} − perdas {formatMm(selected.fe.losses)} ·
                  teórica {formatMm(selected.fe.feTeorica)} (inclui rupturas)
                </p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedPointId(null)}
              >
                Fechar
              </button>
            </div>
            <div className="badge-row" style={{ marginBottom: '0.65rem' }}>
              <span className={`health-pill ${healthSegClass[selected.healthClass]}`}>
                {selected.healthClass}
              </span>
              <span className={`health-pill ${feSegClass[selected.fe.feClass]}`}>
                FE · {selected.fe.feClass}
              </span>
              <span className="health-pill">{selected.lifecycleStage}</span>
              <span className="muted tiny">
                {chainQuadrant(selected.healthClass, selected.fe.feClass)}
              </span>
            </div>
            {selectedBrandPeers.length > 0 && (
              <>
                <p className="tiny scatter-callout-title">Outros SKUs da marca {selected.brand}</p>
                <ul className="exec-drill-list">
                  {selectedBrandPeers.slice(0, 5).map((sku) => (
                    <li key={sku.id} className="peer-sku-row">
                      <SkuThumb sku={sku} size={36} />
                      <button
                        type="button"
                        className="sku-link"
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          font: 'inherit',
                          cursor: 'pointer',
                        }}
                        onClick={() => setSelectedPointId(sku.id)}
                      >
                        {sku.name}
                      </button>
                      <span className="muted tiny">
                        {sku.healthClass} · {sku.lifecycleStage}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="exec-drill-actions">
              <Link className="btn btn-primary btn-sm" to={`/sku/${selected.id}`}>
                Abrir SKU
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => toggleFilter('brand', selected.brand)}
              >
                {filters.brand.includes(selected.brand) ? 'Limpar marca' : 'Filtrar marca'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => toggleFilter('category', selected.category)}
              >
                {filters.category.includes(selected.category)
                  ? 'Limpar categoria'
                  : 'Filtrar categoria'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => toggleFilter('strategicRole', selected.strategicRole)}
              >
                {filters.strategicRole.includes(selected.strategicRole)
                  ? 'Limpar papel'
                  : 'Filtrar papel'}
              </button>
              <Link className="text-link" to="/acoes">
                Levar para a fila →
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="panel exec-chart-panel" id="fe-matrix-panel">
        <div className="panel-head exec-chart-head">
          <div>
            <h3>Segmentação de cadeia · Saúde × Função econômica</h3>
            <p className="muted tiny">
              Clique em um quadrante para filtrar os SKUs no gráfico de dispersão (saúde × FE).
              Clique de novo para limpar.
            </p>
          </div>
          {matrixFilter && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearMatrixFilter}>
              Limpar filtro do gráfico
            </button>
          )}
        </div>
        <div className="table-wrap compare-table-wrap">
          <table className="compare-table fe-matrix-table">
            <thead>
              <tr>
                <th>Saúde ↓ / FE →</th>
                {feOrder.map((fe) => (
                  <th key={fe}>
                    <span className="compare-cat">
                      <i className="scatter-dot" style={{ background: fePalette[fe] }} />
                      {fe}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {feHealthMatrix.map((row) => (
                <tr key={row.health}>
                  <td>
                    <span className={`health-pill seg ${healthSegClass[row.health]}`}>
                      {row.health}
                    </span>
                  </td>
                  {row.cells.map((cell) => {
                    const isActive =
                      matrixFilter?.health === row.health && matrixFilter?.fe === cell.fe
                    const tone =
                      cell.count === 0
                        ? 'is-empty'
                        : cell.fe === 'Detrator' &&
                            (row.health === 'Crítico' || row.health === 'Subperformante')
                          ? 'is-critical'
                          : cell.fe === 'Saudável' &&
                              (row.health === 'Exponencial' || row.health === 'Consolidada')
                            ? 'is-protect'
                            : ''
                    return (
                      <td key={cell.fe} className={`fe-matrix-cell ${tone} ${isActive ? 'is-active' : ''}`}>
                        {cell.count === 0 ? (
                          <span className="muted tiny">—</span>
                        ) : (
                          <button
                            type="button"
                            className="fe-matrix-btn"
                            aria-pressed={isActive}
                            title={
                              isActive
                                ? 'Limpar filtro do gráfico'
                                : `Filtrar gráfico: ${row.health} × FE ${cell.fe}`
                            }
                            onClick={() => selectMatrixCell(row.health, cell.fe)}
                          >
                            <strong>{cell.count}</strong>
                            <span className="muted tiny">
                              {formatMm(cell.gmv)} · FE {formatMm(cell.feReal)}
                            </span>
                            <span className="fe-matrix-action muted tiny">{cell.action}</span>
                            <span className="fe-matrix-cta muted tiny">
                              {isActive ? 'Filtro ativo · clique para limpar' : 'Clique para filtrar o gráfico'}
                            </span>
                          </button>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
          FE real = MC − custo de carregamento − perdas · FE teórica também desconta rupturas.
          Análise por categoria no comparativo abaixo evita distorção do consolidado GB.
        </p>
      </section>

      <section className="panel exec-chart-panel">
        <div className="panel-head exec-chart-head">
          <div>
            <h3>Comparativo diagnóstico</h3>
            <p className="muted tiny">
              Ranking macro — categorias (saúde, ciclo, FE e share de GMV), canais e marcas
            </p>
          </div>
          <div className="seg-control" role="tablist" aria-label="Tipo de comparativo">
            {compareModes.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={compareMode === m.id}
                className={`seg-btn ${compareMode === m.id ? 'is-active' : ''}`}
                onClick={() => setCompareMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {compareMode === 'categorias' && (
          <>
            <div className="table-wrap compare-table-wrap">
              <table className="compare-table compare-table-grouped">
                <thead>
                  <tr className="compare-group-row">
                    <th colSpan={2} className="compare-group compare-group-base">
                      Recorte
                    </th>
                    <th colSpan={2} className="compare-group compare-group-health">
                      Score de saúde
                    </th>
                    <th colSpan={3} className="compare-group compare-group-life">
                      Ciclo de vida
                    </th>
                    <th colSpan={3} className="compare-group compare-group-fe">
                      Função econômica
                    </th>
                    <th colSpan={2} className="compare-group compare-group-finance">
                      Performance financeira
                    </th>
                    <th className="compare-group compare-group-action" aria-hidden />
                  </tr>
                  <tr className="compare-col-row">
                    <th className="compare-group-base">Categoria</th>
                    <th className="compare-group-base compare-sep">SKUs</th>
                    <th className="compare-group-health">Fracos</th>
                    <th className="compare-group-health compare-sep">Fortes</th>
                    <th className="compare-group-life">Amadurec.*</th>
                    <th className="compare-group-life">Declínio*</th>
                    <th className="compare-group-life compare-sep">Post Mortem</th>
                    <th className="compare-group-fe">Saudável</th>
                    <th className="compare-group-fe">Alerta</th>
                    <th className="compare-group-fe compare-sep">Detrator</th>
                    <th className="compare-group-finance">Receita</th>
                    <th className="compare-group-finance compare-sep">Share GMV</th>
                    <th className="compare-group-action" />
                  </tr>
                </thead>
                <tbody>
                  {categoryCompare.map((row, idx) => (
                    <tr key={row.name} className={idx === 0 ? 'is-critical-row' : undefined}>
                      <td className="compare-group-base">
                        <span className="compare-cat">
                          <i
                            className="scatter-dot"
                            style={{ background: categoryColor.get(row.name) }}
                          />
                          {row.name}
                        </span>
                      </td>
                      <td className="compare-group-base compare-sep">{row.count}</td>
                      <td className="compare-group-health">
                        <span className={row.weak >= 40 ? 'tone-bad' : undefined}>{row.weak}%</span>
                      </td>
                      <td className="compare-group-health compare-sep">
                        <span className={row.strong >= 50 ? 'tone-good' : undefined}>
                          {row.strong}%
                        </span>
                      </td>
                      <td className="compare-group-life">{row.mature}%</td>
                      <td className="compare-group-life">
                        <span className={row.decline >= 40 ? 'tone-bad' : undefined}>
                          {row.decline}%
                        </span>
                      </td>
                      <td className="compare-group-life compare-sep">
                        <span className={row.postMortem >= 25 ? 'tone-bad' : undefined}>
                          {row.postMortem}%
                        </span>
                      </td>
                      <td className="compare-group-fe">
                        <span className={row.feSaudavel >= 50 ? 'tone-good' : undefined}>
                          {row.feSaudavel}%
                        </span>
                      </td>
                      <td className="compare-group-fe">{row.feAlerta}%</td>
                      <td className="compare-group-fe compare-sep">
                        <span className={row.feDetrator >= 35 ? 'tone-bad' : undefined}>
                          {row.feDetrator}%
                        </span>
                      </td>
                      <td className="compare-group-finance">{formatMm(row.gmv)}</td>
                      <td className="compare-group-finance compare-sep">{row.gmvShare}%</td>
                      <td className="compare-group-action">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => toggleFilter('category', row.name)}
                        >
                          {filters.category.includes(row.name) ? 'Limpar' : 'Filtrar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
              *Fortes = Consolidada + Exponencial; fracos = demais. Amadurec. = Rampeamento + Estável
              + Amadurecimento · Declínio = Declínio previsto + Declínio. Em cada categoria,
              fracos+fortes, ciclo e FE (saudável+alerta+detrator) somam 100%. Share GMV soma 100%
              entre as categorias do recorte.
            </p>
            {macroSignals.length > 0 && (
              <div className="macro-signals">
                <h4 className="tree-h4">Discussão macro · desativação</h4>
                <ul>
                  {macroSignals.map((s) => (
                    <li key={s.name}>
                      <strong>{s.name}</strong>
                      <p className="muted tiny">{s.reading}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {compareMode === 'canais' && (
          <div className="channel-compare">
            {channelCompare.length === 0 ? (
              <p className="muted">Sem dados de canal no recorte.</p>
            ) : (
              channelCompare.map((ch) => (
                <article key={ch.model} className="channel-card">
                  <div className="channel-card-top">
                    <strong>{ch.model}</strong>
                    <span className={`health-pill seg ${healthSegClass[ch.health]}`}>
                      {ch.health}
                    </span>
                  </div>
                  <p className="metric-lg">{ch.avgScore}</p>
                  <p className="muted tiny">Score médio do modelo</p>
                  <div className="bar-track" style={{ marginTop: '0.55rem' }}>
                    <div className="bar-fill tone-blue" style={{ width: `${ch.avgScore}%` }} />
                  </div>
                  <p className="muted tiny" style={{ marginTop: '0.45rem' }}>
                    {ch.skuCount} SKUs · {formatMm(ch.gmv)} · {ch.heroes} heroes · {ch.weak}% fracos
                  </p>
                </article>
              ))
            )}
          </div>
        )}

        {compareMode === 'marcas' && (
          <div className="table-wrap compare-table-wrap">
            <table className="compare-table compare-table-grouped">
              <thead>
                <tr className="compare-group-row">
                  <th colSpan={3} className="compare-group compare-group-base">
                    Recorte
                  </th>
                  <th colSpan={1} className="compare-group compare-group-health">
                    Score de saúde
                  </th>
                  <th colSpan={1} className="compare-group compare-group-life">
                    Ciclo de vida
                  </th>
                  <th colSpan={4} className="compare-group compare-group-finance">
                    Performance financeira
                  </th>
                  <th className="compare-group compare-group-action" aria-hidden />
                </tr>
                <tr className="compare-col-row">
                  <th className="compare-group-base">Marca</th>
                  <th className="compare-group-base">Marca-mãe</th>
                  <th className="compare-group-base compare-sep">SKUs</th>
                  <th className="compare-group-health compare-sep">Fracos</th>
                  <th className="compare-group-life compare-sep">Declínio*</th>
                  <th className="compare-group-finance">Receita</th>
                  <th className="compare-group-finance">Margem</th>
                  <th className="compare-group-finance">CPF novos</th>
                  <th className="compare-group-finance compare-sep">Frequência</th>
                  <th className="compare-group-action" />
                </tr>
              </thead>
              <tbody>
                {brandCompare.map((row, idx) => (
                  <tr key={row.name} className={idx === 0 ? 'is-lead-row' : undefined}>
                    <td className="compare-group-base">
                      <strong>{row.name}</strong>
                    </td>
                    <td className="compare-group-base muted">{row.parent}</td>
                    <td className="compare-group-base compare-sep">{row.count}</td>
                    <td className="compare-group-health compare-sep">
                      <span className={row.weak >= 40 ? 'tone-bad' : undefined}>{row.weak}%</span>
                    </td>
                    <td className="compare-group-life compare-sep">
                      <span className={row.decline >= 50 ? 'tone-bad' : undefined}>
                        {row.decline}%
                      </span>
                    </td>
                    <td className="compare-group-finance">{formatMm(row.gmv)}</td>
                    <td className="compare-group-finance">{row.margin.toFixed(0)}%</td>
                    <td className="compare-group-finance">
                      <span
                        className={
                          row.newCpf >= 60 ? 'tone-good' : row.newCpf < 40 ? 'tone-bad' : undefined
                        }
                      >
                        {row.newCpf}
                      </span>
                    </td>
                    <td className="compare-group-finance compare-sep">{row.frequency}</td>
                    <td className="compare-group-action">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleFilter('brand', row.name)}
                      >
                        {filters.brand.includes(row.name) ? 'Limpar' : 'Filtrar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h3>Onde agir agora</h3>
          <Link className="text-link" to="/acoes">
            Fila completa →
          </Link>
        </div>
        <div className="overview-action-grid">
          <div>
            {priorities.length === 0 ? (
              <p className="muted">Nenhum alerta estrutural no recorte atual.</p>
            ) : (
              <ul className="priority-list">
                {priorities.map((p) => (
                  <li key={p.id}>
                    <div>
                      <strong>{p.title}</strong>
                      <p className="muted tiny">{p.reading}</p>
                    </div>
                    <div className="priority-side">
                      <span className="priority-count">{p.count}</span>
                      <Link className="text-link" to={p.to}>
                        Ver →
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="attention-block" style={{ marginTop: 0 }}>
            <h4 className="tree-h4">Menor score no recorte</h4>
            {attention.length === 0 ? (
              <p className="muted">Sem SKUs.</p>
            ) : (
              <ul className="attention-list">
                {attention.map((sku) => (
                  <li key={sku.id}>
                    <Link to={`/sku/${sku.id}`} className="sku-link">
                      {sku.name}
                    </Link>
                    <span className="muted tiny">
                      {sku.healthScore} pts · {sku.strategicRole}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <p className="muted tiny" style={{ marginTop: '0.75rem' }}>
          Papéis estratégicos agora entram na dispersão (granularidade “Papel estratégico”).
        </p>
      </section>
    </div>
  )
}
