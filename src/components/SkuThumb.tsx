import { useState } from 'react'
import type { Sku } from '../data/mock'
import { skuPhotoUrl } from '../data/skuPhotos'

const CATEGORY_HUE: Record<string, number> = {
  Make: 340,
  Perfumaria: 280,
  'Corpo & Banho': 160,
  'Cuidados Faciais': 200,
  Cabelos: 30,
}

function hashHue(seed: string, fallback: number) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return (fallback + (h % 40) - 20 + 360) % 360
}

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, '').trim().split(/\s+/)
  if (parts.length >= 2) return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  return (parts[0] ?? 'SKU').slice(0, 2).toUpperCase()
}

/** Foto do produto (Grupo Boticário); cai no packaging estilizado se não houver foto. */
export function SkuThumb({
  sku,
  size = 48,
  className = '',
}: {
  sku: Pick<Sku, 'id' | 'name' | 'brand' | 'category'>
  size?: number
  className?: string
}) {
  const photo = skuPhotoUrl(sku)
  const [failed, setFailed] = useState<string | null>(null)

  if (photo && failed !== photo) {
    return (
      <div
        className={`sku-thumb sku-thumb-photo ${className}`}
        style={{ width: size, height: size }}
        title={sku.name}
      >
        <img src={photo} alt={sku.name} loading="lazy" onError={() => setFailed(photo)} />
      </div>
    )
  }

  const baseHue = CATEGORY_HUE[sku.category] ?? 210
  const hue = hashHue(sku.id + sku.brand, baseHue)
  const bg = `hsl(${hue} 32% 92%)`
  const pack = `hsl(${hue} 42% 42%)`
  const accent = `hsl(${(hue + 28) % 360} 48% 58%)`
  const shape =
    sku.category === 'Perfumaria'
      ? 'bottle'
      : sku.category === 'Make'
        ? 'compact'
        : sku.category === 'Cabelos'
          ? 'tube'
          : 'jar'

  return (
    <div
      className={`sku-thumb ${className}`}
      style={{ width: size, height: size, background: bg }}
      title={sku.name}
      aria-hidden
    >
      <span className={`sku-thumb-pack sku-thumb-${shape}`} style={{ background: pack }}>
        <i style={{ background: accent }} />
      </span>
      <span className="sku-thumb-initials">{initials(sku.brand || sku.name)}</span>
    </div>
  )
}
