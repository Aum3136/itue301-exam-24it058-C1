import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <>
      <NavBar />
      <Suspense fallback={<div className="page-loader">Loading agent tools…</div>}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedRoute>
                <AgentPanel />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}
