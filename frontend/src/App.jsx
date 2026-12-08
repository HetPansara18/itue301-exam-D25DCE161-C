import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';


const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
        <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
        <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<div className="loading-state"><span className="spinner" />Loading agent tools…</div>}><AgentPanel /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<main className="empty-state"><h1>Page not found</h1><a href="/">Return to sign in</a></main>} />
      </Routes>
    </>
  );
}
