import { useEffect, useRef, useState } from 'react'
import { getConversations, getMessages, markRead, sendMessage, getContacts } from '../api/http'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'

type Conversation = { id:number, other_id:number, other_username:string, unread:number }
type Message = { id:number, sender_id:number, recipient_id:number, content:string, sent_at:string, read_at:string|null }
type Contact = { id:number, korisnickoIme:string, ime?:string, prezime?:string, profilnaSlikaUrl?:string|null }

function initials(name:string){
  const n = (name||'').trim().split(/\s+/)
  return ((n[0]?.[0]||'') + (n[1]?.[0]||'')).toUpperCase() || (name?.[0]?.toUpperCase() || '?')
}

export default function MessagesPage(){
  const { token, user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [active, setActive] = useState<Conversation | null>(null)
  const [msgs, setMsgs] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [avatarMap, setAvatarMap] = useState<Record<number, string>>({})
  const scrollerRef = useRef<HTMLDivElement>(null)

  // Učitaj kontakte i napravi mapu userId -> profilnaSlikaUrl
  async function loadContacts(){
    const r = await getContacts(token!)
    if (r.success && Array.isArray(r.data)) {
      const map: Record<number,string> = {};
      (r.data as Contact[]).forEach((c: Contact) => {
        if (c.id && c.profilnaSlikaUrl) map[c.id] = c.profilnaSlikaUrl
      })
      setAvatarMap(map)
    }
  }

  async function loadConvs(){
    const r = await getConversations(token!)
    if (r.success) {
      const arr: Conversation[] = r.data as Conversation[]
      setConversations(arr)
      if (!active && arr.length) setActive(arr[0])
    }
  }

  async function loadMessages(id: number){
    const r = await getMessages(token!, id)
    if (r.success) {
      setMsgs(r.data as Message[])
      await markRead(token!, id)
      loadConvs()
    }
  }

  // inicijalno
  useEffect(() => { loadContacts(); loadConvs() }, [])

  // polling
  useEffect(() => {
    if (active) loadMessages(active.id)
    const t = setInterval(() => { active ? loadMessages(active.id) : loadConvs() }, 3000)
    return () => clearInterval(t)
  }, [active?.id])

  // auto-scroll do dna
  useEffect(() => {
    const el = scrollerRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length])

  const onSend = async () => {
    const content = text.trim()
    if (!active || !content) return
    await sendMessage(token!, active.other_id, content)
    setText('')
    await loadMessages(active.id)
  }

  return (
    <div className="container">
      <Header/>
      <div className="grid">

        {/* Sidebar: konverzacije */}
        <div className="card">
          <div className="section-title">
            <h3>Konverzacije</h3>
            <div className="help">({conversations.length})</div>
          </div>

          {conversations.map((c: Conversation) => {
            const avatar = avatarMap[c.other_id]
            const isActive = active?.id === c.id
            return (
              <div
                key={c.id}
                className={'sidebar-item' + (isActive ? ' active' : '')}
                onClick={() => setActive(c)}
              >
                {avatar ? (
                  <img src={avatar} alt={c.other_username} className="avatar" style={{ objectFit: 'cover' }} />
                ) : (
                  <div className="avatar">{initials(c.other_username)}</div>
                )}
                <div style={{ flex: 1 }}>
                  <div><strong>{c.other_username}</strong></div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>ID: {c.id}</div>
                </div>
                {c.unread > 0 && <span className="badge">{c.unread}</span>}
              </div>
            )
          })}

          {conversations.length === 0 && <p className="help">Nema konverzacija još.</p>}
        </div>

        {/* Chat panel */}
        <div className="card">
          <div className="section-title">
            <h3>Poruke</h3>
            {active && <div className="help">@{active.other_username}</div>}
          </div>

          {!active ? (
            <p className="help">Izaberite konverzaciju sa leve strane.</p>
          ) : (
            <div className="messages-wrap" style={{ gridTemplateRows: '1fr auto', height: '70vh' }}>
              <div ref={scrollerRef} className="messages-scroll" style={{ overflowY: 'auto', paddingRight: '.2rem' }}>
                {msgs.map((m: Message) => {
                  const mine = m.sender_id === user?.id
                  const ts = new Date(m.sent_at).toLocaleString()
                  return (
                    <div key={m.id} className={'message ' + (mine ? 'me' : '')}>
                      <div>
                        <div className="bubble">{m.content}</div>
                        <div className="meta">
                          {ts}
                          {mine && (m.read_at ? ' · pročitana' : ' · poslata')}
                        </div>
                      </div>
                    </div>
                  )
                })}
                {msgs.length === 0 && <p className="help">Još uvek nema poruka u ovoj konverzaciji.</p>}
              </div>

              <div className="input-bar" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '.5rem', alignItems: 'center', position: 'sticky', bottom: 0, background: 'var(--panel)', paddingTop: '.5rem' }}>
                <textarea
                  placeholder="Napiši poruku…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button className="btn primary" onClick={onSend}>Pošalji</button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
