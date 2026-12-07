import { lazy, Suspense } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoading from './components/PageLoading';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

const HomePage = lazy(() => import('./pages/HomePage'));
const TuningPage = lazy(() => import('./pages/TuningPage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const FaqRedirect = lazy(() => import('./pages/FaqRedirect'));
const KnowledgeHubPage = lazy(() => import('./pages/KnowledgeHubPage'));
const KnowledgeArticlePage = lazy(() => import('./pages/KnowledgeArticlePage'));
const CustomPage = lazy(() => import('./pages/CustomPage'));
const WarrantyPage = lazy(() => import('./pages/WarrantyPage'));
const ConsultationsPage = lazy(() => import('./pages/ConsultationsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const CatalogApp = lazy(() => import('./CatalogApp'));
const RepairManualPage = lazy(() => import('./pages/RepairManualPage'));

// Админ-панель (ленивая загрузка, чтобы не раздувать публичный бандл).
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const CardsManager = lazy(() => import('./admin/pages/CardsManager'));
const CardEditor = lazy(() => import('./admin/pages/CardEditor'));
const ArticlesManager = lazy(() => import('./admin/pages/ArticlesManager'));
const ArticleEditor = lazy(() => import('./admin/pages/ArticleEditor'));
const MediaLibrary = lazy(() => import('./admin/pages/MediaLibrary'));
const SettingsEditor = lazy(() => import('./admin/pages/SettingsEditor'));

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="tuning" element={<TuningPage />} />
        <Route path="custom" element={<CustomPage />} />
        <Route path="knowledge" element={<KnowledgeHubPage />} />
        <Route path="knowledge/:slug" element={<KnowledgeArticlePage />} />
        <Route path="manual" element={<RepairManualPage />} />
        <Route path="faq" element={<FaqRedirect />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="service" element={<ServicePage />} />
        <Route path="warranty" element={<WarrantyPage />} />
        <Route path="consultations" element={<ConsultationsPage />} />
        <Route path="purchase" element={<Navigate to="/consultations" replace />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="legal" element={<LegalPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Админ-панель — отдельный layout без публичной шапки/подвала. */}
      <Route path="/admin" element={
        <ErrorBoundary><Suspense fallback={<PageLoading />}><AdminLayout /></Suspense></ErrorBoundary>
      }>
        <Route index element={<Dashboard />} />
        <Route path="cards" element={<CardsManager />} />
        {/* cards/:id захватывает и "new" — CardEditor/ArticleEditor проверяют id === 'new'.
            Статический cards/new здесь не нужен: он имел бы приоритет и не давал
            useParams() вернуть id, сбивая isNew в false. */}
        <Route path="cards/:id" element={<CardEditor />} />
        <Route path="articles" element={<ArticlesManager />} />
        <Route path="articles/:id" element={<ArticleEditor />} />
        <Route path="media" element={<MediaLibrary />} />
        <Route path="settings" element={<SettingsEditor />} />
      </Route>
      <Route path="/admin/login" element={
        <ErrorBoundary><Suspense fallback={<PageLoading />}><AdminLogin /></Suspense></ErrorBoundary>
      } />

      <Route
        path="/catalog/*"
        element={
          <ErrorBoundary>
            <Suspense fallback={<PageLoading />}><CatalogApp /></Suspense>
          </ErrorBoundary>
        }
      />
    </Routes>
  );
}

export default App;
