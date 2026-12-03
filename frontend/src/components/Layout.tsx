import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import ChatPanel from '../pages/Chat'
import { useAuth } from '../context/auth.ts'

// Enveloppe les pages avec la navigation et le panneau de chat partagé.
// ici qu'on gere la connexion, inscription, chat, deconnexion
export default function Layout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true }); 
  };
  return (
    <div >
      <header className="sticky top-0 z-10 border-b border-white/10 bg-white/30 backdrop-blur ">
        <nav className="flex gap-4 p-4">
          {!loading && user && (
            <>
              <span><strong>{user.username}</strong></span>
              <NavLink to="/">Accueil</NavLink> 
              <NavLink to="/profile">Profil</NavLink>
              <button type="button" onClick={handleLogout}>
                Déconnexion
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/signup">Inscription</NavLink>
            </>
          )}
        </nav>
      </header>
      <div className="mx-auto mt-6 flex h-[80vh] w-full max-w-7xl gap-4 px-6">
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto rounded-xl">
          <Outlet />
        </main>
          {user && <ChatPanel />}
      </div>
    </div>
  )
}
