import { useState } from 'react'
import { login, register } from '../api/http'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
export default function LoginPage(){
  const [korisnickoIme,setK]=useState(''); const [lozinka,setL]=useState(''); const [uloga,setU]=useState<'ADMIN'|'KORISNIK'>('KORISNIK')
  const [reg,setReg]=useState(false); const [err,setErr]=useState(''); const {login:doLogin}=useAuth(); const nav=useNavigate()
  const submit=async(e:React.FormEvent)=>{ e.preventDefault(); setErr(''); try{ const data = reg? await register(korisnickoIme,lozinka,uloga): await login(korisnickoIme,lozinka); if(data.success){ doLogin(data.token,data.data); nav('/messages') } else setErr(data.message||'Greška') } catch(e:any){ setErr(e?.response?.data?.message||'Greška') } }
  return (<div className="container"><div className="card" style={{maxWidth:420,margin:'4rem auto'}}>
    <h2 style={{textAlign:'center'}}>{reg?'Registracija':'Prijava'}</h2>
    <form onSubmit={submit}>
      <div style={{marginBottom:'.75rem'}}><label>Korisničko ime</label><br/><input className="input" value={korisnickoIme} onChange={e=>setK(e.target.value)} required minLength={3} maxLength={50}/></div>
      <div style={{marginBottom:'.75rem'}}><label>Lozinka</label><br/><input className="input" type="password" value={lozinka} onChange={e=>setL(e.target.value)} required minLength={6}/></div>
      {reg && (<div style={{marginBottom:'.75rem'}}><label>Uloga</label><br/>
        <select className="input" value={uloga} onChange={e=>setU(e.target.value as any)}>
          <option value="KORISNIK">Korisnik</option><option value="ADMIN">Administrator</option>
        </select></div>)}
      {err && <p style={{color:'red'}}>{err}</p>}
      <button className="btn primary" type="submit">{reg?'Registruj se':'Prijavi se'}</button>
    </form>
    <div style={{marginTop:'.75rem'}}><button className="btn" onClick={()=>setReg(!reg)}>{reg?'Imate nalog? Prijava':'Nemate nalog? Registracija'}</button></div>
  </div></div>)
}
