import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export interface AuthRequest extends Request {
  user?: { id?: string; tipo?: string };
}

const CHAVE_MESTRA = process.env.JWT_SECRET || 'chave_mestra_carcara_2026';

export const verificarToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const production = process.env.NODE_ENV === 'production';
  const authHeader = req.headers.authorization;
  let token = '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if ((!production || /^\/stream\/?$/i.test(req.path)) && typeof req.query.token === 'string') {
    token = req.query.token;
  }

  if (!token) {
    res.status(401).json({ erro: 'Acesso negado. Token não fornecido.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, CHAVE_MESTRA);
    if (typeof decoded === "string") {
      res.status(403).json({ erro: 'Token inválido ou expirado.' });
      return;
    }
    req.user = { id: typeof decoded.id === "string" ? decoded.id : undefined, tipo: typeof decoded.tipo === "string" ? decoded.tipo : undefined };
  } catch {
    res.status(403).json({ erro: 'Token inválido ou expirado.' });
    return;
  }

  if (production) {
    const { id, tipo } = req.user;
    if (!id || !/^[0-9a-f]{24}$/i.test(id)) {
      res.status(401).json({ erro: 'Sessão inválida.' });
      return;
    }
    try {
      const user = await User.findById(id).select('tipo ativo').lean();
      if (!user || user.ativo === false || user.tipo !== tipo) {
        res.status(401).json({ erro: 'Acesso inativo ou sessão desatualizada.' });
        return;
      }
    } catch {
      res.status(503).json({ erro: 'Não foi possível validar a sessão.' });
      return;
    }
  }

  next();
};
