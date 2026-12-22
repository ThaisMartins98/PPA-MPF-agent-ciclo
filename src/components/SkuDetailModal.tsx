import { FloraModal } from './dsgb/FloraModal'
import { SkuDetailContent } from '../pages/SkuDetailPage'
import { getSku } from '../data/mock'

type Props = {
  skuId: string | null
  onClose: () => void
  onOpenSku: (id: string) => void
}

/** Ficha completa do SKU em modal Flora — mesmo conteúdo da página, com espaço para tudo. */
export function SkuDetailModal({ skuId, onClose, onOpenSku }: Props) {
  const sku = skuId ? getSku(skuId) : undefined
  if (!sku) return null

  return (
    <FloraModal
      size="xl"
      eyebrow={`Ficha completa do SKU · ${sku.sku}`}
      title={sku.name}
      scrollKey={sku.id}
      onClose={onClose}
    >
      <SkuDetailContent sku={sku} embedded onOpenSku={onOpenSku} />
    </FloraModal>
  )
}
