import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FloraButton } from '../components/dsgb/FloraButton'
import { FloraButtonLink } from '../components/dsgb/FloraButtonLink'
import { RecorteEmpty } from '../components/RecorteEmpty'
import { usePortfolioFilters } from '../context/FilterContext'
import {
  ActionBadge,
  HealthBadge,
  LifecycleBadge,
  StrategicRoleBadge,
} from '../components/Badges'
import {
  buildPortfolioTree,
  diagnoseNode,
  dimensionLabel,
  findTreeNode,
  nodePathLabels,
  treeDimensions,
  treePresets,
  type PortfolioTreeNode,
  type TreeDimension,
} from '../data/portfolioTree'

function formatMm(value: number) {
  return `R$ ${value.toFixed(1)} MM`
}

function nodeTone(depth: number) {
  if (depth === 0) return 'mind-root'
  if (depth === 1) return 'mind-branch'
  return 'mind-leaf'
}

function MindNode({
  node,
  depth,
  expanded,
  selectedId,
  onToggle,
  onSelect,
}: {
  node: PortfolioTreeNode
  depth: number
  expanded: Set<string>
  selectedId: string
  onToggle: (id: string) => void
  onSelect: (id: string) => void
}) {
  const isOpen = expanded.has(node.id)
  const hasChildren = node.children.length > 0
  const selected = selectedId === node.id
  const diagnosis = diagnoseNode(node.skus)
  const tip = [
    `${diagnosis.n} SKUs · ${formatMm(diagnosis.gmv)}`,
    diagnosis.health
      .slice(0, 3)
      .map((h) => `${h.health}: ${h.count}`)
      .join(' · '),
    diagnosis.papers
      .filter((p) => p.count > 0)
      .slice(0, 3)
      .map((p) => `${p.role}: ${p.count}`)
      .join(' · '),
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <div className={`mind-node depth-${Math.min(depth, 3)}`}>
      <div className="mind-node-row">
        <button
          type="button"
          className={`mind-chip ${nodeTone(depth)} ${selected ? 'is-selected' : ''}`}
          title={tip}
          onClick={() => onSelect(node.id)}
        >
          <span className="mind-chip-label">{node.label}</span>
          <span className="mind-chip-meta">
            {node.dim === 'root' ? 'recorte' : dimensionLabel(node.dim)} · {node.skus.length}
          </span>
          {hasChildren && (
            <span
              className="mind-chevron"
              role="button"
              tabIndex={0}
              aria-label={isOpen ? 'Recolher' : 'Expandir'}
              onClick={(e) => {
                e.stopPropagation()
                onToggle(node.id)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.stopPropagation()
                  onToggle(node.id)
                }
              }}
            >
              {isOpen ? '‹' : '›'}
            </span>
          )}
        </button>
        {hasChildren && isOpen && (
          <div className="mind-children">
            {node.children.map((child) => (
              <MindNode
                key={child.id}
                node={child}
                depth={depth + 1}
                expanded={expanded}
                selectedId={selectedId}
                onToggle={onToggle}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function TreePage() {
  const { filteredSkus } = usePortfolioFilters()
  const [path, setPath] = useState<TreeDimension[]>(treePresets[0].path)
  const [selectedId, setSelectedId] = useState('root')
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['root']))

  const tree = useMemo(() => buildPortfolioTree(filteredSkus, path), [filteredSkus, path])
  const selected = findTreeNode(tree, selectedId) ?? tree
  const diagnosis = diagnoseNode(selected.skus)
  const trail = nodePathLabels(tree, selected.id)
  const unused = treeDimensions.filter((d) => !path.includes(d.id))
  const activePreset = treePresets.find(
    (p) => p.path.length === path.length && p.path.every((d, i) => d === path[i]),
  )

  const papelFirst = treePresets.find((p) => p.id === 'papel-saude')

  function resetView(nextPath: TreeDimension[]) {
    setPath(nextPath)
    setSelectedId('root')
    setExpanded(new Set(['root']))
  }

  function moveDim(index: number, dir: -1 | 1) {
    const next = [...path]
    const swap = index + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[index], next[swap]] = [next[swap], next[index]]
    resetView(next)
  }

  function removeDim(index: number) {
    if (path.length <= 1) return
    resetView(path.filter((_, i) => i !== index))
  }

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function expandFirstLevels() {
    const ids = new Set<string>(['root'])
    for (const child of tree.children) ids.add(child.id)
    setExpanded(ids)
  }

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page page-wide">
        <RecorteEmpty />
      </div>
    )
  }

  const focusSkuIds =
    selected.id !== 'root' ? selected.skus.map((s) => s.id) : filteredSkus.map((s) => s.id)

  return (
    <div className="page dx-page page-wide">
      <div className="page-toolbar" style={{ gap: '1rem' }}>
        <Link className="text-link" to="/">
          Voltar ao diagnóstico
        </Link>
        <FloraButtonLink variant="primary" size="sm" to="/riscos" state={{ skuIds: focusSkuIds }}>
          Levar à Decisão
        </FloraButtonLink>
      </div>
      <section className="gport-card tree-controls">
        <div className="panel-head">
          <h3>Como descer a árvore</h3>
          <div className="panel-head-actions">
            {papelFirst && (
              <FloraButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => resetView(papelFirst.path)}
              >
                Papel → saúde → categoria
              </FloraButton>
            )}
            <FloraButton type="button" variant="ghost" size="sm" onClick={() => resetView([...path].reverse())}>
              Inverter
            </FloraButton>
            <FloraButton type="button" variant="ghost" size="sm" onClick={expandFirstLevels}>
              Abrir 1º nível
            </FloraButton>
          </div>
        </div>
        <div className="preset-row">
          {treePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-chip ${activePreset?.id === preset.id ? 'is-active' : ''}`}
              onClick={() => resetView(preset.path)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <ol className="path-builder">
          {path.map((dim, index) => (
            <li key={`${dim}-${index}`}>
              {index > 0 && <span className="path-arrow">→</span>}
              <span className="path-chip">
                <strong>{index + 1}.</strong> {dimensionLabel(dim)}
                <span className="path-chip-actions">
                  <button type="button" onClick={() => moveDim(index, -1)} disabled={index === 0} aria-label="Subir nível">
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveDim(index, 1)}
                    disabled={index === path.length - 1}
                    aria-label="Descer nível"
                  >
                    ↓
                  </button>
                  <button type="button" onClick={() => removeDim(index)} disabled={path.length <= 1} aria-label="Remover nível">
                    ×
                  </button>
                </span>
              </span>
            </li>
          ))}
        </ol>
        {unused.length > 0 && path.length < 5 && (
          <div className="add-dim">
            <span className="muted tiny">Adicionar próximo nível</span>
            <div className="preset-row">
              {unused.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="preset-chip"
                  title={d.hint}
                  onClick={() => resetView([...path, d.id])}
                >
                  + {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="gport-card mind-map-panel">
        <div className="panel-head">
          <h3>Mapa em árvore</h3>
          <span className="muted">{filteredSkus.length} SKUs · hover = resumo</span>
        </div>
        <div className="mind-map">
          <MindNode
            node={tree}
            depth={0}
            expanded={expanded}
            selectedId={selected.id}
            onToggle={toggle}
            onSelect={setSelectedId}
          />
        </div>
      </section>

      <section className="gport-card tree-detail">
        <div className="panel-head">
          <h3>{selected.label}</h3>
          <span className="muted">
            {diagnosis.n} SKUs · {formatMm(diagnosis.gmv)}
          </span>
        </div>
        {trail.length > 0 && <p className="tree-trail">{['Recorte', ...trail].join(' › ')}</p>}
        <p className="muted tiny" style={{ marginTop: '0.35rem' }}>
          SKUs deste nó — saúde e papel lado a lado.
        </p>

        <div className="tree-diag-grid">
          <div>
            <h4 className="tree-h4">Saúde</h4>
            <div className="bars">
              {diagnosis.health.map((row) => (
                <div key={row.health} className="bar-row">
                  <span>{row.health}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill tone-fill-cons"
                      style={{
                        width: `${(row.count / Math.max(1, ...diagnosis.health.map((h) => h.count))) * 100}%`,
                      }}
                    />
                  </div>
                  <strong>{row.count}</strong>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="tree-h4">Papel</h4>
            <div className="bars">
              {diagnosis.papers
                .filter((p) => p.count > 0)
                .map((paper) => (
                  <div key={paper.role} className="bar-row">
                    <span>{paper.role}</span>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${paper.tone}`}
                        style={{
                          width: `${(paper.count / Math.max(1, ...diagnosis.papers.map((p) => p.count))) * 100}%`,
                        }}
                      />
                    </div>
                    <strong>{paper.count}</strong>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <ul className="tree-insights">
          {diagnosis.insights.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>

        {selected.skus.length === 0 ? (
          <p className="muted">Nenhum SKU neste nó.</p>
        ) : (
          <div className="table-wrap dx-table-wrap" style={{ marginTop: '1rem' }}>
            <table className="data-table dx-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Papel</th>
                  <th>Saúde</th>
                  <th>Ciclo</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                {selected.skus.map((sku) => (
                  <tr key={sku.id}>
                    <td>
                      <Link to={`/sku/${sku.id}`} className="sku-link">
                        {sku.name}
                      </Link>
                      <div className="muted tiny">
                        {sku.parentBrand} · {sku.brand} · {sku.category}
                      </div>
                    </td>
                    <td>
                      <StrategicRoleBadge value={sku.strategicRole} />
                    </td>
                    <td>
                      <HealthBadge value={sku.healthClass} />
                    </td>
                    <td>
                      <LifecycleBadge sku={sku} />
                    </td>
                    <td>
                      <ActionBadge value={sku.recommendedAction} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
