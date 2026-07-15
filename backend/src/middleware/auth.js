import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token não informado." });
  }

  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.userId, nome: payload.nome, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido ou expirado." });
  }
}

// Não bloqueia a requisição, mas preenche req.user se houver token válido.
// Útil pra rotas que funcionam para visitante e para usuário logado.
export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    try {
      const payload = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
      req.user = { id: payload.userId, nome: payload.nome, email: payload.email };
    } catch {
      // token inválido: segue como visitante
    }
  }
  next();
}
