import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FilterProvider } from './context/FilterContext'
import { ConfirmedActionsProvider } from './context/ConfirmedActionsContext'
import { JourneyModeProvider } from './context/JourneyModeContext'
import { AppShell } from './components/AppShell'
import { DiagnosisPage } from './pages/DiagnosisPage'
import { CycleProvider } from './context/CycleContext'
import { RiskDecisionPage } from './pages/RiskDecisionPage'
import { PortfolioReviewPage, RevisionCategoryPage } from './pages/PortfolioReviewPage'
import { CategoryValidationPage, ValidationCategoryPage } from './pages/CategoryValidationPage'
import { BriefingFormPage, BriefingPage } from './pages/BriefingPage'
import { AdminPanelPage } from './pages/AdminPanelPage'
import { ForumPage } from './pages/ForumPage'
import { MapPage } from './pages/MapPage'
import { CategoryPage } from './pages/CategoryPage'
import { ActionsPage } from './pages/ActionsPage'
import { ConfirmedActionsPage } from './pages/ConfirmedActionsPage'
import { SkuDetailPage } from './pages/SkuDetailPage'
import { LifecyclePage } from './pages/LifecyclePage'
import { SimulationPage } from './pages/SimulationPage'
import { MpfConsensusPage } from './pages/mpf/MpfConsensusPage'
import { MpfProjectionPage } from './pages/mpf/MpfProjectionPage'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
      <FilterProvider>
        <ConfirmedActionsProvider>
          <JourneyModeProvider>
            <CycleProvider>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<DiagnosisPage />} />
                <Route path="diagnostico" element={<DiagnosisPage />} />
                <Route path="target" element={<Navigate to="/revisao" replace />} />
                <Route path="revisao" element={<PortfolioReviewPage />} />
                <Route path="revisao/:category" element={<RevisionCategoryPage />} />
                <Route path="validacao" element={<CategoryValidationPage />} />
                <Route path="validacao/:category" element={<ValidationCategoryPage />} />
                <Route path="briefing" element={<BriefingPage />} />
                <Route path="briefing/:skuId" element={<BriefingFormPage />} />
                <Route path="admin" element={<AdminPanelPage />} />
                <Route path="riscos" element={<RiskDecisionPage />} />
                <Route path="fila-sku" element={<Navigate to="/riscos" replace />} />
                <Route path="governanca" element={<ForumPage />} />
                <Route path="mpf" element={<Navigate to="/mpf/consenso" replace />} />
                {/* MVP: Contexto A/B e Árvore fora do H1'27 — redirecionam. */}
                <Route path="mpf/contexto" element={<Navigate to="/mpf/consenso" replace />} />
                <Route path="mpf/consenso" element={<MpfConsensusPage />} />
                <Route path="mpf/projecao" element={<MpfProjectionPage />} />
                <Route path="mapa" element={<MapPage />} />
                <Route path="categoria" element={<CategoryPage />} />
                <Route path="arvore" element={<Navigate to="/mapa" replace />} />
                <Route path="ciclo-vida" element={<LifecyclePage />} />
                <Route path="acoes" element={<ActionsPage />} />
                <Route path="simulacao" element={<SimulationPage />} />
                <Route path="confirmadas" element={<ConfirmedActionsPage />} />
                <Route path="sku/:id" element={<SkuDetailPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
            </CycleProvider>
          </JourneyModeProvider>
        </ConfirmedActionsProvider>
      </FilterProvider>
    </BrowserRouter>
  )
}
