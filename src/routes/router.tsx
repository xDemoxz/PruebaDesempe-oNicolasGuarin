import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from './ProtectedRoute';
import Login from '@/features/login/pages/Login';
import Register from '@/features/register/pages/Register';
import FavoritesPage from '@/features/favorites/pages/favorites';
import CategoriesPage from '@/features/categories/pages/CategoriesPage';
import CategoryDetailPage from '@/features/categories/pages/CategoryDetailPage';
import CategoryFormPage from '@/features/categories/pages/CategoryFormPage';
import EventsPage from '@/features/events/pages/EventsPage';
import EventDetailPage from '@/features/events/pages/EventDetailPage';
import EventFormPage from '@/features/events/pages/EventFormPage';
import { NotFoundPage } from '@/components/NotFoundPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Sin layout: pantallas de sesión */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          {/* ---------- Públicas: visitante sin sesión ---------- */}
          <Route index element={<EventsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />

          {/* ---------- Solo admin ---------- */}
          {/* Van antes que las dinámicas por legibilidad; React Router prioriza
              el segmento estático ("new") sobre el dinámico (":id") igual. */}
          <Route
            path="/events/new"
            element={
              <ProtectedRoute requiredRole="admin">
                <EventFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id/edit"
            element={
              <ProtectedRoute requiredRole="admin">
                <EventFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/new"
            element={
              <ProtectedRoute requiredRole="admin">
                <CategoryFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/:id/edit"
            element={
              <ProtectedRoute requiredRole="admin">
                <CategoryFormPage />
              </ProtectedRoute>
            }
          />

          {/* Detalles públicos, después de las rutas admin */}
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/categories/:id" element={<CategoryDetailPage />} />

          {/* ---------- Requieren sesión (cualquier rol) ---------- */}
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <FavoritesPage />
              </ProtectedRoute>
            }
          />

          {/* 404 dentro del layout: una ruta mala no deja pantalla en blanco */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
