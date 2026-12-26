// Tabela gerida pelo Neon Auth. Serve só para as chaves estrangeiras e leituras:
// não é exportada pelo schema.ts, para o drizzle-kit não a tentar criar.
import { pgSchema, text, uuid } from "drizzle-orm/pg-core";

export const utilizador = pgSchema("neon_auth").table("user", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
});
