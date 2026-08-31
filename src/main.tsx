import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/app/App';
import './styles/globals.css';
import { AuthProvider } from '@/context/authContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// El AuthProvider va FUERA del router para que navegar no lo remonte y
// se pierda la sesión rehidratada.
// El ErrorBoundary de raíz cubre también login/registro, que quedan fuera
// del Layout (que tiene el suyo para no tumbar la navegación).
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
