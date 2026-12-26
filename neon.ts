import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: true,
  // Fotos das moedas. Privado: só se leem com credencial, através do servidor.
  buckets: {
    fotos: {},
  },
});
