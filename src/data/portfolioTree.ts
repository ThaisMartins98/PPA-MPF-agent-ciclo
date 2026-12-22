import {
  roleMix,
  type HealthClass,
  type Sku,
  type StrategicRole,
} from './mock'

export type TreeDimension =
  | 'category'
  | 'parentBrand'
  | 'brand'
  | 'usage'
  | 'channel'
  | 'strategicRole'
  | 'healthClass'

export const treeDimensions: { id: TreeDimension; label: string; hint: string }[] = [
  { id: 'category', label: 'Categoria', hint: 'Make, C&B, Perfumaria…' },
  { id: 'usage', label: 'Nicho de consumo', hint: 'Como a categoria classifica o nicho (lábios, base, loção…)' },
  { id: 'parentBrand', label: 'Marca-mãe', hint: 'O Boticário, Eudora, Vult…' },
  { id: 'brand', label: 'Marca', hint: 'Nativa SPA, Botik, QDB…' },
  { id: 'channel', label: 'Canal', hint: 'B2C, B2B, B2P, BLZ — SKU pode aparecer em mais de um' },
  { id: 'strategicRole', label: 'Papel estratégico', hint: 'Top receita, régua, frequência…' },
  { id: 'healthClass', label: 'Saúde', hint: 'Estado de performance do SKU' },
]

export const treePresets: { id: string; label: string; path: TreeDimension[] }[] = [
  {
    id: 'papel-primeiro',
    label: 'Papel → categoria → marca',
    path: ['strategicRole', 'category', 'brand'],
  },
  {
    id: 'sergio',
    label: 'Categoria → nicho → marca',
    path: ['category', 'usage', 'parentBrand', 'brand'],
  },
  {
    id: 'canal',
    label: 'Categoria → marca → canal',
    path: ['category', 'brand', 'channel'],
  },
  {
    id: 'papel-saude',
    label: 'Papel → saúde → categoria',
    path: ['strategicRole', 'healthClass', 'category'],
  },
  {
    id: 'marca-mae',
    label: 'Marca-mãe → categoria',
    path: ['parentBrand', 'category', 'brand'],
  },
]

export function usageTypeOf(sku: Sku): string {
  const n = sku.name.toLowerCase()
  if (n.includes('batom')) return 'Lábios'
  if (n.includes('base')) return 'Rosto · base'
  if (n.includes('primer')) return 'Rosto · primer'
  if (n.includes('sombra')) return 'Olhos · unitária'
  if (n.includes('paleta')) return 'Olhos · paleta'
  if (n.includes('edt') || n.includes('malbec') || sku.category === 'Perfumaria') {
    return 'Fragrância'
  }
  if (n.includes('desodorante')) return 'Desodorante'
  if (n.includes('sabonete')) return 'Sabonete'
  if (n.includes('loção') || n.includes('locao')) return 'Loção corporal'
  if (n.includes('shampoo')) return 'Shampoo'
  if (n.includes('óleo') || n.includes('oleo')) return 'Óleo / tratamento'
  if (n.includes('creme') && sku.category === 'Cabelos') return 'Leave-in / creme'
  if (n.includes('sérum') || n.includes('serum')) return 'Sérum facial'
  if (n.includes('creme')) return 'Creme facial'
  return sku.un
}

export function dimensionLabel(dim: TreeDimension) {
  return treeDimensions.find((d) => d.id === dim)?.label ?? dim
}

export function valuesFor(sku: Sku, dim: TreeDimension): string[] {
  switch (dim) {
    case 'category':
      return [sku.category]
    case 'parentBrand':
      return [sku.parentBrand]
    case 'brand':
      return [sku.brand]
    case 'usage':
      return [usageTypeOf(sku)]
    case 'channel':
      return sku.channels.map((c) => c.model)
    case 'strategicRole':
      return [sku.strategicRole]
    case 'healthClass':
      return [sku.healthClass]
  }
}

export type PortfolioTreeNode = {
  id: string
  dim: TreeDimension | 'root'
  label: string
  skus: Sku[]
  children: PortfolioTreeNode[]
}

function groupByDimension(skus: Sku[], dim: TreeDimension) {
  const map = new Map<string, Sku[]>()
  for (const sku of skus) {
    for (const value of valuesFor(sku, dim)) {
      const list = map.get(value) ?? []
      if (!list.some((s) => s.id === sku.id)) list.push(sku)
      map.set(value, list)
    }
  }
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'pt-BR'))
}

function buildLevel(
  skus: Sku[],
  path: TreeDimension[],
  depth: number,
  prefix: string,
): PortfolioTreeNode[] {
  if (depth >= path.length) return []
  const dim = path[depth]
  return groupByDimension(skus, dim).map(([label, items]) => {
    const id = `${prefix}/${dim}:${label}`
    return {
      id,
      dim,
      label,
      skus: items,
      children: buildLevel(items, path, depth + 1, id),
    }
  })
}

export function buildPortfolioTree(skus: Sku[], path: TreeDimension[]): PortfolioTreeNode {
  return {
    id: 'root',
    dim: 'root',
    label: 'Portfólio no recorte',
    skus,
    children: buildLevel(skus, path, 0, 'root'),
  }
}

export function findTreeNode(root: PortfolioTreeNode, id: string): PortfolioTreeNode | null {
  if (root.id === id) return root
  for (const child of root.children) {
    const found = findTreeNode(child, id)
    if (found) return found
  }
  return null
}

const weakHealth: HealthClass[] = ['Subperformante', 'Crítico']

export function diagnoseNode(skus: Sku[]) {
  const n = skus.length
  const gmv = skus.reduce((acc, s) => acc + s.gmv, 0)
  const papers = roleMix(skus)
  const healthOrder: HealthClass[] = [
    'Exponencial',
    'Consolidada',
    'Sensível',
    'Subperformante',
    'Crítico',
    'Sem Dados',
  ]
  const health = healthOrder
    .map((h) => ({ health: h, count: skus.filter((s) => s.healthClass === h).length }))
    .filter((h) => h.count > 0)

  const weak = skus.filter((s) => weakHealth.includes(s.healthClass))
  const insights: string[] = []

  if (weak.length > 0) {
    const share = (role: StrategicRole) =>
      Math.round((weak.filter((s) => s.strategicRole === role).length / weak.length) * 100)
    const regua = share('Régua de cores')
    const freq = share('Frequência')
    const receita = share('Top receita')
    if (regua >= 25) {
      insights.push(
        `Nos sub/críticos deste nó, ${regua}% são régua de cores. A tratativa é substituir tom/base — não matar a carta.`,
      )
    }
    if (freq >= 25) {
      insights.push(
        `${freq}% dos fracos são frequência. Margem ruim não apaga o papel de recompra: trocar o SKU, manter o papel.`,
      )
    }
    if (receita >= 20) {
      insights.push(
        `${receita}% dos fracos ainda são top receita. Cuidado: corte aqui distorce a arquitetura, não só o score.`,
      )
    }
  }

  const freqLow = skus.filter((s) => s.strategicRole === 'Frequência' && s.margin < 32)
  if (freqLow.length > 0) {
    insights.push(
      `${freqLow.length} SKU(s) de frequência com margem < 32% — candidato a substituição dentro do papel, não a esvaziar a rotina.`,
    )
  }

  const stock = skus.filter((s) => s.stockIndustryDays >= 150)
  if (stock.length > 0) {
    insights.push(
      `${stock.length} SKU(s) com cobertura ≥ 150d. Desativar neste nó vira impacto de margem/DRE, não só de GMV.`,
    )
  }

  const heroes = skus.filter((s) => s.strategicRole === 'Top receita' || s.healthClass === 'Exponencial')
  if (heroes.length > 0 && n > 0) {
    const mix = roleMix(heroes).filter((p) => p.count > 0)
    if (mix.length >= 2) {
      insights.push(
        `Entre potenciais heroes deste recorte, o papel se divide: ${mix
          .map((p) => `${p.role} ${p.count}`)
          .join(', ')}.`,
      )
    }
  }

  if (insights.length === 0 && n > 0) {
    insights.push(
      'Neste nó, saúde e papel estão alinhados o suficiente para acelerar ou proteger — não abrir face-out por meta de size.',
    )
  }

  return { n, gmv, papers, health, weakCount: weak.length, insights }
}

export function nodePathLabels(root: PortfolioTreeNode, id: string): string[] {
  const labels: string[] = []
  function walk(node: PortfolioTreeNode, trail: string[]): boolean {
    const next = node.dim === 'root' ? trail : [...trail, node.label]
    if (node.id === id) {
      labels.push(...next)
      return true
    }
    return node.children.some((c) => walk(c, next))
  }
  walk(root, [])
  return labels
}

