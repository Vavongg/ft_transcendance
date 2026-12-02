import { type FormEvent } from 'react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate();
    const { user, loading: authLoading, login } = useAuth();

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault(); //evite que ca refresh apres chaque evenement
      setError('')
      if (!username.trim() || !password) {
        setError("Input cannot be empty");
        return
      }
      setLoading(true)
      try{
        await login(username, password);
        navigate('/', { replace: true });
      }
      catch (err) {
        let message = err instanceof Error ? err.message : 'Server not available'; // si catch autre chose que Error, envoie juste l'ô msg
        if(message === 'Invalid credentials'){
          message = 'Username or password incorrect.';
        }
        setError(message);
      }
      finally {
        setLoading(false);
      }
    }
  if (authLoading) {
    return <p className="p-6">Loading...</p>;
  }
  if (user) {
    return <Navigate to="/" replace={true} />;
  }
  return(
      <form onSubmit={handleLogin} className="flex h-full  items-center justify-center p-6">
        <section className="flex flex-col gap-3 w-full max-w-md rounded-2xl border border-white/10 bg-black/45 p-8 shadow-xl ">
          <h1 className="mb-6 text-center text-2xl font-bold">Login</h1>
          <input
            aria-label="Ton id"
            className="min-w-0 flex-1 rounded bg-white/15 p-2"
            placeholder="Username"
            autoComplete='username'
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            type="password"
            aria-label="Ton mot de passe"
            className="min-w-0 flex-1 rounded bg-white/15 p-2"
            placeholder="Password"
            autoComplete='current-password'
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {error && <p className="text-red-400">{error}</p>}
          <button type="submit" disabled={loading} className="rounded px-3 py-2">
          →
          </button>
        </section>
      </form>
  );
}

