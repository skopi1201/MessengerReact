//authorization
import { Request, Response, NextFunction } from 'express'
import { sign, verify, Secret, SignOptions, JwtPayload } from 'jsonwebtoken'

export interface AuthPayload { id: number; korisnickoIme: string; uloga: 'ADMIN' | 'KORISNIK' }

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  if (!token) return res.status(401).json({ success: false, message: 'Missing token' })

  try {
    const secret: Secret = (process.env.JWT_SECRET || 'secret') as Secret
    const decoded = verify(token, secret) as JwtPayload | string
    // Ako si potpisivao plain objekt, decoded je JwtPayload
    ;(req as any).user = typeof decoded === 'string' ? JSON.parse(decoded) : decoded
    return next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' })
  }
}

export function signToken(payload: AuthPayload) {
  const secret: Secret = (process.env.JWT_SECRET || 'secret') as Secret
  const options: SignOptions = { expiresIn: (process.env.JWT_EXPIRES || '7d') as any }
  return sign(payload as object, secret, options)
}
