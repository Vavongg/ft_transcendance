// Écran de profil en construction.
import { useAuth } from '../context/auth';

export default function Profile() {
  const { user } = useAuth();
  if (!user) {
    return null;
  }
  return (
    <div className="p-6 flex flex-col gap-3 w-full max-w-md rounded-2xl border border-white/10 bg-black/45 shadow-xl ">
      <h1 className="text-2xl font-bold">Profil</h1>
      <p>Username : {user.username}</p>
      <p>Email : {user.email}</p>
    </div>
  );
}

