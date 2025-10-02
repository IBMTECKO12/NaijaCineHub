import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams } from 'react-router-dom';
import { AuthProvider, AuthContext } from './AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MovieDetails from './components/MovieDetails';
import './index.css'; // ensure Tailwind is loaded (adjust path if different)

function MovieDetailsPage() {
  const { id } = useParams();
  return <MovieDetails movieId={id} />;
}

function NotFound() {
  return (
    <div className="p-6 max-w-4xl mx-auto text-center">
      <h2 className="text-xl font-semibold mb-2">Page not found</h2>
      <Link to="/" className="text-blue-600 hover:underline">Go home</Link>
    </div>
  );
}

function AppNav() {
  const { user, logout } = React.useContext(AuthContext);

  const handleLogout = () => {
    if (window.confirm('Logout now?')) logout();
  };

  return (
    <header>
      {/* use themed header bg that contrasts with app background */}
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between" style={{ background: 'var(--secondary)', color: 'var(--secondary)' }}>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-xl font-bold" style={{ color: 'var(--text)' }}>NaijaCineHub</Link>
        </div>
        <nav className="flex items-center gap-3">
          <Link to="/" className="text-sm hover:opacity-90" style={{ color: 'var(--text)' }}>Home</Link>
          {user ? (
            <>
              <Link to="/profile" className="text-sm hover:opacity-90" style={{ color: 'var(--text)' }}>Profile</Link>
              <button onClick={handleLogout} className="text-sm btn-ghost">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm hover:opacity-90" style={{ color: 'var(--text)' }}>Login</Link>
              <Link to="/register" className="text-sm" style={{ color: 'var(--bg)' }}>Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function App() {
  return (
    <AuthProvider>
      {/* THEME: inject CSS variables + classes here so all children can use them */}
      <div
        style={{ '--primary': '#FE1909', '--secondary': '#060C0F', '--bg': '#008751', '--text': '#FFFEFC', '--accent': '#023BA2' }}
      >
        <style>{`
          :root { }
          .btn-secondary {
            background: var(--bg);
            color: var(--text);
            padding: 0.5rem 1rem;
            border-radius: 0.5rem;
            box-shadow: 0 6px 18px rgba(0,0,0,0.18);
            transition: transform .18s ease, box-shadow .18s ease;
          }
          .btn-primary {
            background: var(--primary);
            color: var(--text);
            padding: 0.5rem 1rem;
            border-radius: 0.5rem;
            box-shadow: 0 6px 18px rgba(0,0,0,0.18);
            transition: transform .18s ease, box-shadow .18s ease;
          }
          .btn-primary:hover { transform: translateY(-3px) scale(1.01); box-shadow: 0 10px 24px rgba(0,0,0,0.22); }
          .btn-ghost { background: var(--primary); color: var(--text); border: 1px solid rgba(255,255,252,0.08); padding: 0.4rem .75rem; border-radius: .4rem; }
          .card { background: var(--secondary); color: var(--text); border-radius: 0.75rem; box-shadow: 0 8px 24px rgba(2,3,4,0.45); overflow: hidden; transition: transform .18s ease, box-shadow .18s ease; }
          .card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(2,3,4,0.55); }
          .input-theme { background: rgba(255,255,252,0.04); color: var(--text); border: 1px solid rgba(255,255,252,0.06); padding: .5rem .75rem; border-radius: .5rem; }
          .accent-blue { background: var(--accent); color: var(--text); padding: .35rem .6rem; border-radius: .4rem; }
          .fade-in { animation: fadeIn .36s ease both; }
          .heart { transition: transform .18s ease; stroke: var(--text); }
          .heart.favorited { fill: var(--primary); stroke: transparent; animation: heartbeat .7s ease; }
          @keyframes heartbeat {
            0% { transform: scale(1); }
            30% { transform: scale(1.18); }
            50% { transform: scale(.98); }
            100% { transform: scale(1); }
          }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
          /* make app background vibrant red */
          .app-bg { background: var(--bg); color: var(--text); }
        `}</style>

        <Router>
          <AppNav />
          <main className="app-bg">
            <div className="min-h-screen px-4 max-w-6xl mx-auto py-6">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/movies/:id" element={<MovieDetailsPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </main>
        </Router>
      </div>
    </AuthProvider>
  );
}

export default App;