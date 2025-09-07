import { useEffect, useState } from 'react'
import { getMe, updateMe } from '../api/http'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'

export default function ProfilePage(){
  const { token } = useAuth()
  const [form, setForm] = useState<any>({})
  const [imgOk, setImgOk] = useState(true)

  useEffect(() => {
    getMe(token!).then(r => {
      if (r.success) {
        setForm(r.data)
        setImgOk(true)
      }
    })
  }, [])

  const save = async () => {
    await updateMe(token!, {
      ime: form.ime,
      prezime: form.prezime,
      telefon: form.telefon,
      profilnaSlikaUrl: form.profilnaSlikaUrl
    })
    alert('Sačuvano.')
  }

  const onUrlChange = (val: string) => {
    setForm({ ...form, profilnaSlikaUrl: val })
    setImgOk(true) // reset error state kada korisnik menja url
  }

  return (
    <div className="container">
      <Header/>
      <div className="card" style={{maxWidth: 720}}>
        <h3>Profil</h3>

        {/* gornji deo: preview + osnovni podaci */}
        <div style={{display:'grid', gridTemplateColumns:'160px 1fr', gap:'1rem', alignItems:'start', marginTop:'.5rem'}}>
          {/* PREVIEW */}
          <div>
            <div className="pfp-preview">
              {form.profilnaSlikaUrl && imgOk ? (
                <img
                  src={form.profilnaSlikaUrl}
                  alt="Profilna slika"
                  className="pfp-img"
                  
                  onError={() => setImgOk(false)}
                />
              ) : (
                <div className="pfp-fallback">
                  {String(form.korisnickoIme||'?').slice(0,2).toUpperCase()}
                </div>
              )}
            </div>
            <div  className="help" style={{marginTop:'.4rem'}}> Profilna slika</div>
          </div>

          {/* POLJA */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.75rem'}}>
            <div>
              <label>Ime</label>
              <input className="input" value={form.ime||''} onChange={e=>setForm({...form, ime: e.target.value})}/>
            </div>
            <div>
              <label>Prezime</label>
              <input className="input" value={form.prezime||''} onChange={e=>setForm({...form, prezime: e.target.value})}/>
            </div>
            <div>
              <label>Telefon (+381…)</label>
              <input className="input" value={form.telefon||''} onChange={e=>setForm({...form, telefon: e.target.value})}/>
            </div>
            <div style={{gridColumn:'1 / -1'}}>
              <label>Profilna slika (URL)</label>
              <input
                className="input"
                value={form.profilnaSlikaUrl||''}
                onChange={e=>onUrlChange(e.target.value)}
                placeholder="https://example.com/slika.jpg"
              />
            </div>
          </div>
        </div>

        <div style={{marginTop:'.75rem'}}>
          <button className="btn primary" onClick={save}>Sačuvaj</button>
        </div>
      </div>
    </div>
  )
}
