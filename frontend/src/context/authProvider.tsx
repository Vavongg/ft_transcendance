// ici on définit les fonctions stocké dans authContext
//login met a jour user, logout supprime le cookie et vide user

import { useEffect, useState, type ReactNode } from 'react';
import { AuthContext, type User } from './auth';

async function Me(): Promise<User | null> {
  const response = await fetch('/api/auth/me', {
    credentials: 'include',
  });
  if (!response) {
    throw new Error('Server not available');
    }
  if (!response.ok) {
    return null;
  }
  const data: { user?: User } = await response.json();
  return data.user ?? null; //est ce que data existe?
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        let cancelled = false;
        const loadUser = async () => { // async a cause de Me() + await interdit dans useEffect
            try {
                const currentUser = await Me(); //dans loadUser (pas directemnt dans useEffect)
                if (!cancelled) {
                    setUser(currentUser);
            }} 
            catch {
                if (!cancelled) {
                setUser(null);
            }} 
            finally {
            if (!cancelled) {
              setLoading(false);
            }}
        };

        void loadUser();// void devant: Je sais que loadUser() renvoie une promesse, je m'en fou de cette promesse

        return () => {
            cancelled = true;
        };
    }, []);

    const login = async (username: string, password: string) => {
        const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
    }).catch(() => null); // au cas ou le backend est éteind
    if (!response) {
        throw new Error('Server not available');
    }
    if (!response.ok) {
        throw new Error(response.status === 401 ? 'Username or password incorrect.' : 'Error Server: try later.');
    }
    const data: { user?: User } = await response.json();
    if (!data.user) {
      throw new Error('Invalid server response');
    }
    setUser(data.user);
    };

    const logout = async () => {
        await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        }).catch(() => undefined); // le '.' sert a acceder au catch de la promesse du fetch
    setUser(null);
    };
    return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
    );
}

