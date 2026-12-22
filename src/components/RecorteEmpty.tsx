import { FloraButton } from './dsgb/FloraButton'
import { FloraCard } from './dsgb/FloraCard'
import { FloraTypography } from './dsgb/FloraTypography'
import { usePortfolioFilters } from '../context/FilterContext'
import { skus } from '../data/mock'

type Props = {
  /** Texto extra opcional sob a orientação padrão. */
  detail?: string
}

/** Empty compartilhado quando o recorte (grupo 1) zera a amostra. */
export function RecorteEmpty({ detail }: Props) {
  const { clearFilters } = usePortfolioFilters()

  return (
    <FloraCard className="dx-empty">
      <FloraTypography variant="heading" as="h2">
        Nenhum SKU neste recorte
      </FloraTypography>
      <FloraTypography variant="body" as="p">
        Esta combinação não devolve SKU. Tire um chip ou limpe o recorte para voltar aos{' '}
        {skus.length} elegíveis. Os cálculos não mudam — só a amostra.
      </FloraTypography>
      {detail ? (
        <FloraTypography variant="caption" as="p" className="muted">
          {detail}
        </FloraTypography>
      ) : null}
      <div className="cta-row" style={{ justifyContent: 'flex-start', marginTop: '0.75rem' }}>
        <FloraButton type="button" variant="ghost" size="sm" onClick={() => clearFilters()}>
          Limpar recorte
        </FloraButton>
      </div>
    </FloraCard>
  )
}
