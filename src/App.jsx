import { Suspense } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import SwiftLoader from './components/SwiftLoader';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { lazyWithDelay } from './utils/lazyWithDelay';

const HomePage = lazyWithDelay(() => import('./pages/HomePage'));
const TuningPage = lazyWithDelay(() => import('./pages/TuningPage'));
const ServicePage = lazyWithDelay(() => import('./pages/ServicePage'));
const FaqRedirect = lazyWithDelay(() => import('./pages/FaqRedirect'));
const KnowledgeHubPage = lazyWithDelay(() => import('./pages/KnowledgeHubPage'));
const KnowledgeArticlePage = lazyWithDelay(() => import('./pages/KnowledgeArticlePage'));
const CustomPage = lazyWithDelay(() => import('./pages/CustomPage'));
const WarrantyPage = lazyWithDelay(() => import('./pages/WarrantyPage'));
const ConsultationsPage = lazyWithDelay(() => import('./pages/ConsultationsPage'));
const AboutPage = lazyWithDelay(() => import('./pages/AboutPage'));
const PrivacyPage = lazyWithDelay(() => import('./pages/PrivacyPage'));
const LegalPage = lazyWithDelay(() => import('./pages/LegalPage'));
const NotFoundPage = lazyWithDelay(() => import('./pages/NotFoundPage'));
const CatalogApp = lazyWithDelay(() => import('./CatalogApp'));
const RepairManualPage = lazyWithDelay(() => import('./pages/RepairManualPage'));

// Админ-панель (ленивая загрузка, чтобы не раздувать публичный бандл).
const AdminLayout = lazyWithDelay(() => import('./admin/AdminLayout'));
const AdminLogin = lazyWithDelay(() => import('./admin/AdminLogin'));
const Dashboard = lazyWithDelay(() => import('./admin/pages/Dashboard'));
const CardsManager = lazyWithDelay(() => import('./admin/pages/CardsManager'));
const CardEditor = lazyWithDelay(() => import('./admin/pages/CardEditor'));
const ArticlesManager = lazyWithDelay(() => import('./admin/pages/ArticlesManager'));
const ArticleEditor = lazyWithDelay(() => import('./admin/pages/ArticleEditor'));
const MediaLibrary = lazyWithDelay(() => import('./admin/pages/MediaLibrary'));
const SettingsEditor = lazyWithDelay(() => import('./admin/pages/SettingsEditor'));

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
        <ErrorBoundary><Suspense fallback={<SwiftLoader />}><AdminLayout /></Suspense></ErrorBoundary>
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
        <ErrorBoundary><Suspense fallback={<SwiftLoader />}><AdminLogin /></Suspense></ErrorBoundary>
      } />

      <Route
        path="/catalog/*"
        element={
          <ErrorBoundary>
            <Suspense fallback={<SwiftLoader />}><CatalogApp /></Suspense>
          </ErrorBoundary>
        }
      />
    </Routes>
  );
}

export default App;
