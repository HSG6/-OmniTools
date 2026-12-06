import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Layout } from '@/components/layout/Layout';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { HomePage } from '@/pages/HomePage';
import { AllToolsPage } from '@/pages/AllToolsPage';
import { CategoryPage } from '@/pages/CategoryPage';
import { ToolPage } from '@/pages/ToolPage';
import { FaqPage } from '@/pages/FaqPage';
import { StaticPage } from '@/pages/StaticPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { setLanguage, supportedLanguages, type Language } from '@/i18n';

function LanguageLayout() {
  const { lang } = useParams();
  const language = supportedLanguages.includes(lang as Language) ? (lang as Language) : 'en';

  useEffect(() => {
    setLanguage(language);
  }, [language]);

  if (!lang || !supportedLanguages.includes(lang as Language)) {
    return <Navigate to="/en" replace />;
  }

  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/:lang" element={<LanguageLayout />}>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tools" element={<AllToolsPage />} />
          <Route path="tools/:toolId" element={<ToolPage />} />
          <Route path="categories/:category" element={<CategoryPage />} />
          <Route path="about" element={<StaticPage page="about" />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="privacy" element={<StaticPage page="privacy" />} />
          <Route path="terms" element={<StaticPage page="terms" />} />
          <Route path="contact" element={<StaticPage page="contact" />} />
          <Route path="open-source" element={<StaticPage page="openSource" />} />
          <Route path="changelog" element={<StaticPage page="changelog" />} />
          <Route path="contributing" element={<StaticPage page="contributing" />} />
          <Route path="security" element={<StaticPage page="security" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
