import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './layouts/AdminLayout';
import { ParticipantLayout } from './layouts/ParticipantLayout';
import { AchievementsPage } from './pages/AchievementsPage';
import { AddAnswerPage } from './pages/AddAnswerPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminParticipantPage } from './pages/admin/AdminParticipantPage';
import { CategoryPage } from './pages/CategoryPage';
import { ContactDetailPage } from './pages/ContactDetailPage';
import { ContactFormPage } from './pages/ContactFormPage';
import { DashboardPage } from './pages/DashboardPage';
import { MissionsPage } from './pages/MissionsPage';
import { PeoplePage } from './pages/PeoplePage';
import { ResultsPage } from './pages/ResultsPage';
import { WelcomePage } from './pages/WelcomePage';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <Routes>
        <Route path="/" element={<WelcomePage />} />

        <Route path="/app" element={<ParticipantLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="c/:category" element={<CategoryPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="people/new" element={<ContactFormPage />} />
          <Route path="people/:id" element={<ContactDetailPage />} />
          <Route path="people/:id/edit" element={<ContactFormPage />} />
          <Route path="people/:id/ask" element={<AddAnswerPage />} />
          <Route path="missions" element={<MissionsPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="results" element={<ResultsPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="p/:id" element={<AdminParticipantPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
