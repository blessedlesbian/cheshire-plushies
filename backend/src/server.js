import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import produtosRoutes from "./routes/produtos.js";
import categoriasRoutes from "./routes/categorias.js";
import depoimentosRoutes from "./routes/depoimentos.js";
import equipeRoutes from "./routes/equipe.js";
import contatoRoutes from "./routes/contato.js";
import carrinhoRoutes from "./routes/carrinho.js";
import pedidosRoutes from "./routes/pedidos.js";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "API da Cheshire's Plushies no ar." });
});

app.use("/api/auth", authRoutes);
app.use("/api/produtos", produtosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/depoimentos", depoimentosRoutes);
app.use("/api/equipe", equipeRoutes);
app.use("/api/contato", contatoRoutes);
app.use("/api/carrinho", carrinhoRoutes);
app.use("/api/pedidos", pedidosRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada." });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
