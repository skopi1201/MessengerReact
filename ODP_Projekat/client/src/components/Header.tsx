import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header(){
  const { user, logout } = useAuth()
  const loc = useLocation()
  const is = (p:string)=> loc.pathname.startsWith(p)

  return (
    <div className="header">
      <div className="brand">Messenger</div>
      <nav className="nav">
        <Link to="/messages" className={is('/messages') ? 'active' : ''}>Poruke</Link>
        <Link to="/contacts" className={is('/contacts') ? 'active' : ''}>Kontakti</Link>
        <Link to="/profile"  className={is('/profile')  ? 'active' : ''}>Profil</Link>
        <span style={{opacity:.7, marginLeft:8}}>{user?.korisnickoIme} · {user?.uloga}</span>
        <button className="btn ghost" onClick={logout} style={{marginLeft:8}}>Odjava</button>
      </nav>
    </div>
  )
}
