import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Signup from './pages/Signup'

// Déclare les routes accessibles et applique le fond commun de l'application. Donc sert juste a changer l'affichage
export default function App() {
  return (
    <div className="min-h-screen pb-6  bg-[url('/charizardExTgc.jpeg')] bg-cover bg-center bg-black/10 bg-blend-multiply text-white">
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={
          <RequireAuth>
            <Home />
          </RequireAuth>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={
          <RequireAuth>
            <Profile />
          </RequireAuth>}/>
        <Route path="*" element={<p>Page introuvable</p>} />
      </Route>
    </Routes>
    </div>
  )
}
