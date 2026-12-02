import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ErroHttp } from '../errors.js';

export function gerarToken(usuario) {
  return jwt.sign(
    { sub: usuario.id, role: usuario.role, nome: usuario.nome },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

function lerToken(req) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');
  if (tipo !== 'Bearer' || !token) return null;
  try {
    const dados = jwt.verify(token, config.jwtSecret);
    return { id: dados.sub, role: dados.role, nome: dados.nome };
  } catch {
    return null;
  }
}

export function autenticar(req, _res, next) {
  const usuario = lerToken(req);
  if (!usuario) throw new ErroHttp(401, 'Faça login para continuar.');
  req.usuario = usuario;
  next();
}

export function autenticarOpcional(req, _res, next) {
  req.usuario = lerToken(req);
  next();
}

export function exigirAdmin(req, _res, next) {
  if (req.usuario?.role !== 'admin') {
    throw new ErroHttp(403, 'Acesso restrito a administradores.');
  }
  next();
}
