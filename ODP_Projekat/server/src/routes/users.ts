import { Router } from 'express'
import { authMiddleware } from '../Middlewares/authorization/auth'
import { body, validationResult } from 'express-validator'

const router = Router()

router.get('/me', authMiddleware, async (req, res) => {
  const db = (req as any).db
  const user = (req as any).user
  try {
    const [rows]: any = await db.execute(
      'SELECT id, korisnickoIme, uloga, ime, prezime, telefon, profilnaSlikaUrl FROM users WHERE id = :id',
      { id: user.id }
    )
    return res.json({ success:true, data: rows[0] })
  } catch {
    return res.status(500).json({ success:false, message:'Greška na serveru' })
  }
})

router.put('/me', authMiddleware,
  body('ime').optional().isString().isLength({ max:50 }),
  body('prezime').optional().isString().isLength({ max:50 }),
  body('telefon').optional().isString().isLength({ max:30 }),
  body('profilnaSlikaUrl').optional().isString().isLength({ max:255 }),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success:false, message:'Neispravni podaci', errors: errors.array() })

    const db = (req as any).db
    const user = (req as any).user
    const { ime, prezime, telefon, profilnaSlikaUrl } = req.body
    try {
      await db.execute(
        'UPDATE users SET ime = COALESCE(:ime, ime), prezime = COALESCE(:prezime, prezime), telefon = COALESCE(:telefon, telefon), profilnaSlikaUrl = COALESCE(:profilnaSlikaUrl, profilnaSlikaUrl) WHERE id = :id',
        { id: user.id, ime, prezime, telefon, profilnaSlikaUrl }
      )
      return res.json({ success:true, message:'Profil ažuriran' })
    } catch {
      return res.status(500).json({ success:false, message:'Greška na serveru' })
    }
  }
)

router.get('/contacts', authMiddleware, async (req, res) => {
  const db = (req as any).db
  const user = (req as any).user
  try {
    const [rows]: any = await db.execute(
      'SELECT id, korisnickoIme, ime, prezime, telefon, profilnaSlikaUrl FROM users WHERE uloga = :uloga AND id <> :id ORDER BY korisnickoIme ASC',
      { uloga: user.uloga, id: user.id }
    )
    res.json({ success:true, data: rows })
  } catch {
    res.status(500).json({ success:false, message:'Greška na serveru' })
  }
})

export default router
