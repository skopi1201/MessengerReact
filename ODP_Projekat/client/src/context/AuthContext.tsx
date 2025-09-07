import { createContext, useContext, useEffect, useState } from 'react'
import { getMe } from '../api/http'

type User = { 
  id: number, 
  korisnickoIme: string, 
  uloga: 'ADMIN' | 'KORISNIK', 
  ime?: string, 
  prezime?: string 
}

type AuthCtx = { 
  token: string | null; 
  user: User | null; 
  login: (t: string, u: User) => void; 
  logout: () => void 
}

const C = createContext<AuthCtx>({
  token: null,
  user: null,
  login: () => {},
  logout: () => {}
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Čitanje tokena iz sessionStorage (briše se kad se zatvori browser/tab)
  const [token, setToken] = useState<string | null>(sessionStorage.getItem('token'))
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (token && !user) {
      getMe(token)
        .then(r => {
          if (r.success) setUser(r.data)
          else {
            setToken(null)
            sessionStorage.removeItem('token')
          }
        })
        .catch(() => {
          setToken(null)
          sessionStorage.removeItem('token')
        })
    }
  }, [token])

  const login = (t: string, u: User) => {
    setToken(t)
    setUser(u)
    sessionStorage.setItem('token', t)
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    sessionStorage.removeItem('token')
  }

  return <C.Provider value={{ token, user, login, logout }}>{children}</C.Provider>
}

export const useAuth = () => useContext(C)
