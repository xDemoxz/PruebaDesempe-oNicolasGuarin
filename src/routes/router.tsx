import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { HomePage } from '@/features/home/pages/HomePage';
import Login from '@/features/login/pages/Login';
import Register from '@/features/register/pages/Register';
import FavoritesPage from '@/features/favorites/pages/favorites';
import CategoriesPage from '@/features/categories/pages/CategoriesPage';
import CategoryDetailPage from '@/features/categories/pages/CategoryDetailPage';
import CategoryFormPage from '@/features/categories/pages/CategoryFormPage';
import { NotFoundPage } from '@/components/NotFoundPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Sin layout: pantallas de sesión */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          {/* --- Públicas: un visitante sin sesión puede ver todo esto --- */}
          <Route index element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />

          {/* --- Solo admin --- */}
          {/* Va antes de /categories/:id por legibilidad; React Router
              prioriza el segmento estático "new" sobre el dinámico igual. */}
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

          <Route path="/categories/:id" element={<CategoryDetailPage />} />

          {/* --- Requieren sesión (cualquier rol) --- */}
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <FavoritesPage />
              </ProtectedRoute>
            }
          />

          {/* 404 dentro del layout: un fallo de ruta no deja pantalla en blanco */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
