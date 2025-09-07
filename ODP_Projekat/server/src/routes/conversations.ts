import { Router } from 'express'
import { authMiddleware } from '../Middlewares/authorization/auth'
import { body, validationResult } from 'express-validator'

const router = Router()

router.get('/conversations', authMiddleware, async (req, res) => {
  const db = (req as any).db
  const me = (req as any).user
  try {
    const [rows]: any = await db.execute(`
      SELECT c.id, 
             CASE WHEN c.user1_id = :me THEN c.user2_id ELSE c.user1_id END AS other_id,
             u.korisnickoIme AS other_username,
             COALESCE(v.unread_count, 0) AS unread
      FROM conversations c
      JOIN users u ON u.id = CASE WHEN c.user1_id = :me THEN c.user2_id ELSE c.user1_id END
      LEFT JOIN v_unread_counts v ON v.conversation_id = c.id AND v.user_id = :me
      WHERE c.user1_id = :me OR c.user2_id = :me
      ORDER BY c.id DESC
    `, { me: me.id })
    res.json({ success:true, data: rows })
  } catch {
    res.status(500).json({ success:false, message:'Greška na serveru' })
  }
})

router.get('/conversations/:id/messages', authMiddleware, async (req, res) => {
  const db = (req as any).db
  const me = (req as any).user
  const convId = Number(req.params.id)
  try {
    const [convRows]: any = await db.execute('SELECT * FROM conversations WHERE id = :id AND (user1_id = :me OR user2_id = :me)', { id: convId, me: me.id})
    if (!Array.isArray(convRows) || convRows.length === 0) return res.status(404).json({ success:false, message:'Konverzacija nije pronađena' })

    const [rows]: any = await db.execute(
      'SELECT id, sender_id, recipient_id, content, sent_at, read_at FROM messages WHERE conversation_id = :id ORDER BY sent_at ASC',
      { id: convId }
    )
    res.json({ success:true, data: rows })
  } catch {
    res.status(500).json({ success:false, message:'Greška na serveru' })
  }
})

router.post('/messages', authMiddleware,
  body('toUserId').isInt({ min:1 }),
  body('content').isString().isLength({ min:1, max:5000 }),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success:false, message:'Neispravni podaci', errors: errors.array() })

    const db = (req as any).db
    const me = (req as any).user
    const { toUserId, content } = req.body

    try {
      const [rows]: any = await db.execute('SELECT id, uloga FROM users WHERE id = :id', { id: toUserId })
      if (!Array.isArray(rows) || !rows.length) return res.status(404).json({ success:false, message:'Korisnik ne postoji' })
      const other = rows[0]
      if (other.uloga !== me.uloga) return res.status(403).json({ success:false, message:'Možete slati poruke samo korisnicima iste uloge' })

      const [convRows]: any = await db.execute(
        `SELECT id FROM conversations WHERE (user1_id = LEAST(:a, :b) AND user2_id = GREATEST(:a, :b))`,
        { a: me.id, b: toUserId }
      )
      let convId: number
      if (Array.isArray(convRows) && convRows.length) {
        convId = convRows[0].id
      } else {
        const [ins]: any = await db.execute('INSERT INTO conversations (user1_id, user2_id) VALUES (LEAST(:a,:b), GREATEST(:a,:b))', { a: me.id, b: toUserId })
        convId = ins.insertId
      }

      await db.execute('INSERT INTO messages (conversation_id, sender_id, recipient_id, content) VALUES (:c, :s, :r, :content)',
        { c: convId, s: me.id, r: toUserId, content })
      return res.json({ success:true, message:'Poruka poslata', data:{ conversationId: convId } })
    } catch {
      return res.status(500).json({ success:false, message:'Greška na serveru' })
    }
  }
)

router.post('/conversations/:id/read', authMiddleware, async (req, res) => {
  const db = (req as any).db
  const me = (req as any).user
  const convId = Number(req.params.id)
  try {
    await db.execute('UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE conversation_id = :id AND recipient_id = :me AND read_at IS NULL',
      { id: convId, me: me.id })
    res.json({ success:true, message:'Poruke označene kao pročitane' })
  } catch {
    res.status(500).json({ success:false, message:'Greška na serveru' })
  }
})

export default router
