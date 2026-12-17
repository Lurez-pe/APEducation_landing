/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { ProgramPage } from './pages/ProgramPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { AnnouncementPage } from './pages/AnnouncementPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="programas/ciclo-escolar" element={<ProgramPage programKey="ciclo-escolar" />} />
          <Route path="programas/clases-one-to-one" element={<ProgramPage programKey="clases-one-to-one" />} />
          <Route path="programas/ciclo-de-verano-2027" element={<ProgramPage programKey="ciclo-de-verano-2027" />} />
          <Route path="programas/conversation-class" element={<ProgramPage programKey="conversation" />} />
          <Route path="anuncios" element={<AnnouncementsPage />} />
          <Route path="anuncios/:slug" element={<AnnouncementPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogPostPage />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}