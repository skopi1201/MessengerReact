//authentication
import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcryptjs'
import { signToken } from '../authorization/auth'

const router = Router()

router.post('/register',
  body('korisnickoIme').isString().isLength({ min:3, max:50 }),
  body('lozinka').isString().isLength({ min:6, max:200 }),
  body('uloga').isIn(['ADMIN','KORISNIK']),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success:false, message:'Neispravni podaci', errors: errors.array() })

    const { korisnickoIme, lozinka, uloga } = req.body
    const db = (req as any).db
    try {
      const [existing]: any = await db.execute('SELECT id FROM users WHERE korisnickoIme = :korisnickoIme', { korisnickoIme })
      if (Array.isArray(existing) && existing.length) return res.status(409).json({ success:false, message:'Korisničko ime je zauzeto.' })
      const hash = await bcrypt.hash(lozinka, 10)
      const [result]: any = await db.execute(
        'INSERT INTO users (korisnickoIme, lozinka, uloga) VALUES (:korisnickoIme, :lozinka, :uloga)',
        { korisnickoIme, lozinka: hash, uloga }
      )
      const id = result.insertId
      const token = signToken({ id, korisnickoIme, uloga })
      return res.json({ success:true, message:'Registracija uspešna', data: { id, korisnickoIme, uloga }, token })
    } catch {
      return res.status(500).json({ success:false, message:'Greška na serveru' })
    }
  }
)

router.post('/login',
  body('korisnickoIme').isString().isLength({ min:3, max:50 }),
  body('lozinka').isString().isLength({ min:6, max:200 }),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success:false, message:'Neispravni podaci', errors: errors.array() })

    const { korisnickoIme, lozinka } = req.body
    const db = (req as any).db
    try {
      const [rows]: any = await db.execute('SELECT id, lozinka, uloga FROM users WHERE korisnickoIme = :korisnickoIme', { korisnickoIme })
      if (!Array.isArray(rows) || rows.length === 0) return res.status(401).json({ success:false, message:'Pogrešno korisničko ime ili lozinka' })
      const user = rows[0]
      const ok = await bcrypt.compare(lozinka, user.lozinka)
      if (!ok) return res.status(401).json({ success:false, message:'Pogrešno korisničko ime ili lozinka' })
      const token = signToken({ id: user.id, korisnickoIme, uloga: user.uloga })
      return res.json({ success:true, message:'Prijava uspešna', data: { id: user.id, korisnickoIme, uloga: user.uloga }, token })
    } catch {
      return res.status(500).json({ success:false, message:'Greška na serveru' })
    }
  }
)

export default router
