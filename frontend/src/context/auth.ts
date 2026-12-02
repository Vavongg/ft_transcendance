// le tableau de bord du front: ici sont stockés ts les données recu du back, 
// les fonctions a appeler a chaque action et les données a envoyer

import { createContext, useContext } from 'react';

export type User = {
  id: number;
  username: string;
  email: string;
  avatar?: string | null;
};

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>; //appelera POST /api/auth/login
  logout: () => Promise<void>; //appelera POST /api/zuth/logout + remttre user a NULL
};

export const AuthContext = createContext<AuthContextValue | null>(null); 
//créé un composant ("balise")
// Automatiquement elle contient un composant AuthContext.providers (c'est la balise <AuthContext.providers> </AuthContext.providers>)

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}

// une fonction qu'on appelle pour donner facilement les elements ou null. const { user, login } = useAuth();
