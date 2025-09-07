import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createPool } from './Database/connection/db'
import authRoutes from './Middlewares/authentification/auth'
import userRoutes from './routes/users'
import convRoutes from './routes/conversations'

const app = express()
app.use(cors())
app.use(express.json())

// attach pool per request
app.use((req, _res, next) => {
  ;(req as any).db = createPool()
  next()
})

app.get('/api/v1/health', (_req, res) => res.json({ ok: true }))

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1', convRoutes)

app.use((_req, res) => res.status(404).json({ success:false, message:'Not Found' }))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`✅ Server listening on http://localhost:${PORT}`))
