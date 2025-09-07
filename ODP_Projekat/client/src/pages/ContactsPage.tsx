import { useEffect, useState } from 'react'
import { getContacts, sendMessage } from '../api/http'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'
import { useNavigate } from 'react-router-dom'

type Contact = {
  id: number
  korisnickoIme: string
  ime?: string
  prezime?: string
  profilnaSlikaUrl?: string | null
}

function initials(name: string) {
  const n = (name || '').trim().split(/\s+/)
  return ((n[0]?.[0] || '') + (n[1]?.[0] || '')).toUpperCase() || (name?.[0]?.toUpperCase() || '?')
}

export default function ContactsPage() {
  const { token } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [messageMap, setMM] = useState<Record<number, string>>({})
  const nav = useNavigate()

  useEffect(() => {
    getContacts(token!).then(r => {
      if (r.success) setContacts(r.data as Contact[])
    })
  }, [])

  const quickSend = async (id: number) => {
    const content = (messageMap[id] || '').trim()
    if (!content) return
    await sendMessage(token!, id, content)
    setMM(p => ({ ...p, [id]: '' }))
    nav('/messages')
  }

  return (
    <div className="container">
      <Header />
      <div className="card">
        <div className="section-title">
          <h3>Kontakti (ista uloga)</h3>
          <div className="help">({contacts.length})</div>
        </div>

        {contacts.map(c => (
          <div key={c.id} className="sidebar-item" style={{ alignItems: 'flex-start' }}>
            {/* 👇 avatar: slika ako postoji, inače inicijali */}
            {c.profilnaSlikaUrl ? (
              <img
                src={c.profilnaSlikaUrl}
                alt={c.korisnickoIme}
                className="avatar"
                style={{ objectFit: 'cover' }}
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
              />
            ) : (
              <div className="avatar">{initials(c.korisnickoIme)}</div>
            )}

            <div style={{ flex: 1 }}>
              <div>
                <strong>{c.korisnickoIme}</strong>{' '}
                {(c.ime || c.prezime) && <span style={{ opacity: .8 }}>— {c.ime || ''} {c.prezime || ''}</span>}
              </div>
              <textarea
                placeholder={`Poruka za ${c.korisnickoIme}…`}
                value={messageMap[c.id] || ''}
                onChange={e => setMM(p => ({ ...p, [c.id]: e.target.value }))}
              />
            </div>

            <button className="btn primary" onClick={() => quickSend(c.id)}>Pošalji</button>
          </div>
        ))}

        {contacts.length === 0 && <p className="help">Nema dostupnih kontakata tvoje uloge.</p>}
      </div>
    </div>
  )
}
