# Lupa

App privada para coleções de moedas antigas. Para já, um único cliente. Interface em português de Portugal.

Repo: https://github.com/nunosantoswebdesigner/lupa
Dono: Nuno. Fala-se em português.

## Leitura obrigatória antes de escrever código

1. `handoff/CLAUDE.md`: regras do projeto (sem emojis, sem preços, filtros por utilizador, páginas de álbum 3x4, a IA sugere e a pessoa confirma).
2. `handoff/docs/`: `ecras.md`, `dados.md`, `componentes.md`, `pwa.md`.
3. `AGENTS.md`: esta versão do Next.js tem diferenças. Consulta `node_modules/next/dist/docs/` antes de usar APIs.

A pasta `handoff/` é só material de desenvolvimento: **não entra no git** (está no `.gitignore`). Contém ecrãs em PNG e HTML (`handoff/ecras/`), tokens, logo, ícones, componentes TSX prontos a adaptar e assets da PWA. O original também está em `~/Desktop/lupa-handoff`.

## Stack e decisões já tomadas

- Next.js 16 (App Router, TypeScript), **Server Components** por defeito. Client Components só para interação (lupa, câmara, folhas, troca Tabuleiro/Lista).
- **pnpm**.
- **Tailwind 4 e shadcn/ui** (`components.json` já criado). Os tokens do handoff (`handoff/tokens/tokens.css`) ligam-se ao tema do Tailwind. Estilo visual do handoff, não o padrão do shadcn.
- Base de dados: **Postgres com Drizzle** (Neon ou Supabase). Aprovado. O Nuno dá as chaves quando for preciso.
- Alojamento: **Vercel**. O domínio não interessa para já.
- Autenticação: Neon Auth, **só código por email** (sem link nem palavra-passe), em todos os aparelhos. Registo fechado; os utilizadores são criados pela CLI da Neon. Antes de publicar é preciso um serviço de email próprio.
- IA para ler as fotos: Claude com visão e resposta estruturada. Só no fim.
- Catálogo: Numista é candidato. Falta verificar condições de uso e limites da API.
- Texto de boas-vindas: **"Bem-vindo à Lupa"**.
- `next.config.ts` sem `cacheComponents` nem `partialPrefetching` (foram removidos de propósito). O PostCSS usa `@tailwindcss/postcss`, não `@tailwindcss/turbopack`.

## Estratégia

Primeiro **todo o layout, sem funcionalidades nem ligações por trás**. Só no fim se liga a base de dados e a IA.

- As páginas leem de uma camada de dados (`obterMoedas()`, `obterAlbuns()`, etc.). Na fase de layout devolve **dados de exemplo**. Mais tarde troca-se o interior por base de dados, sem mexer nas páginas.
- Filtros da coleção no URL (`searchParams`).
- O Nuno **aprova ponto a ponto** os ecrãs que eu desenhar de novo.

## Ecrãs por desenhar (desenhar no mesmo estilo e pedir aprovação)

- Campo do código de email (desenhado em `/entrar`, falta o Nuno aprovar).
- Criar, mudar o nome e apagar álbum (folha no mobile, janela no desktop). Apagar álbum não apaga as moedas.
- Nova moeda quando o catálogo não responde: "não foi possível confirmar", deixa guardar.
- Boas-vindas em desktop: adaptar do mobile (feito, falta aprovar).

## Plano

- **Fase 0, arranque:** CONCLUÍDA. Projeto criado, shadcn inicializado, `handoff/` copiado, `pnpm build` passa. Falta o commit inicial (por pedir ao Nuno).
- **Fase 1, base de interface:** tokens e letras (Familjen Grotesk e Figtree via `next/font`), `Icone`, `Logo`, botões, campo, cavidade, tabuleiro, página de álbum 3x4, seletor de estado, folhas e janelas. Menu mobile fixo e menu desktop de 220 px (a mudança perto dos 900 px). Dados de exemplo com as moedas SVG.
- **Fase 2, ecrãs só de layout:**
  1. Entrar, link enviado, boas-vindas.
  2. Home.
  3. Coleção: tabuleiro, lista, vazia, filtros, pesquisa e resumo lateral no desktop.
  4. Ficha da moeda com `LupaMoeda`, editar, apagar.
  5. Nova moeda: fotografar, a ler, 4 resultados, ficha, guardada (fluxo simulado).
  6. Opções: perfil, álbuns, criar e apagar álbum, exportar.
  7. Revisão de acessibilidade e responsivo contra os PNG.
- **Fase 3, PWA:** manifest, ícones, splash, `sw.js`, offline. Testar em Android e iPhone.
- **Fase 4, base de dados e autenticação:** esquema (utilizador, álbum, moeda), posição calculada com `paginacao-album.ts`, proteção de todas as páginas exceto manifest, ícones, `sw.js` e `offline.html`, Server Actions, leituras sempre filtradas por utilizador.
- **Fase 5, fotos:** upload, HEIC para JPEG/WebP, recorte quadrado, retirar GPS, armazenamento privado, rota autenticada.
- **Fase 6, IA e catálogo:** leitura estruturada com confirmação humana, deteção de repetidas, verificação no catálogo.
- **Fase 7, exportação e fecho:** XLSX, PDF, ZIP com progresso, testes, deploy, verificação da PWA.

## Estado atual

- `pnpm dev` em http://localhost:3000.
- Fase 1 feita. Fase 2: todos os ecrãs feitos. Para rever a leitura simulada: `/nova/exemplo?passo=resultado&caso=nao-existe` (casos em `components/lupa/nova/tipos.ts`). Falta o Nuno aprovar os ecrãs novos e a revisão de acessibilidade e responsivo.
- No perfil o email é só de leitura: o Neon Auth não deixa a pessoa mudá-lo.
- Dados reais ligados (26/12/2026): entrada por código, `proxy.ts` protege as páginas, leituras filtradas por utilizador (`lib/dados`), ações em `lib/acoes`. Já não há dados de exemplo; moeda sem foto usa `public/sem-foto.svg` (só no código).
- Fotos no bucket privado `fotos` da Neon, servidas por `/fotos/[id]/[lado]`. Guarda-se a versão até 1600 px e a quadrada de 1000 px, sem metadados (cerca de 0,6 MB por moeda; as antigas ocupam mais).
- Leitura por IA ligada (26/12/2026): Gemini por REST em `lib/ia/`, `GEMINI_API_KEY` só no servidor; `gemini-3.6-flash`, com `gemini-3.1-flash-lite` de reserva. Sugere só nos campos vazios e não afirma que a moeda existe (falta o catálogo). Simulação antiga em `/nova/exemplo` (só em desenvolvimento). Os termos do Gemini exigem plano pago para quem usa a app na Europa: ativar a faturação antes de o cliente começar.
- Online em https://lupa-ivory.vercel.app. O domínio tem de estar nos domínios de confiança do Neon Auth, senão o código não é enviado.
- Estados de conservação (26/12/2026, pedido do Nuno): Muito mau, Mau, Bom, Muito bom, Excelente.
- Álbuns por país (26/12/2026): "Portugal 1", número editável, 10 páginas de 3x4 (120 moedas), podem criar-se vazios. A moeda vai por defeito para o álbum do país (criado se faltar). Regras em `lib/dados/albuns.ts`. Um álbum pode ter nome próprio ("Portugal Comemorativo", `numero` vazio): a bandeira vem do país e as moedas não entram lá sozinhas. A coluna `album.tipo` já não se usa e pode sair da base de dados.
- Recorte pela IA (26/12/2026): a leitura devolve a caixa da moeda (`lib/recorte.ts`); só a versão quadrada é recortada, a original fica inteira. Ao editar uma moeda ainda não há recorte. Luz, nitidez e ajuste à mão ficaram por decidir.
- A câmara é da própria app (`components/lupa/nova/useCamara.ts`): abre no círculo, o botão tira a foto e depois do verso avança sozinha.
- A sessão dura 7 dias e renova-se com o uso (a Neon não deixa mudar). `/entrar` redireciona quem já tem sessão.
- Bandeiras com `flag-icons` e `lib/paises.ts` (29/12/2026). Leitura por IA em `app/api/ler`, com ecrã bloqueado sem botões (pedido do Nuno) e limite de 60 s. Páginas de erro em `app/error.tsx`, `global-error.tsx` e `not-found.tsx`.
- Custos (consultados 29/12/2026): Neon grátis com 5 GB de fotos e 1 GB de base de dados; o Vercel Hobby é só para uso pessoal ou não comercial (cobrar ao cliente pede Pro, 20 USD/mês).
- Numista: o plano gratuito da API dá 2000 pedidos por mês, sem pesquisa por imagem. Falta ler a licença: https://en.numista.com/api/license.php
- Coleção (29/12/2026, pedido do Nuno): o tabuleiro são páginas de 3x4 como as dos álbuns, duas lado a lado quando há largura; com um álbum escolhido segue a ordem das casas. A primeira moeda guardada aparece em primeiro (só a Home mostra as últimas primeiro). Filtros no desktop: País, Álbum, Ano, Estado, sem a palavra "Todos". As listas com bandeira usam `components/lupa/Escolha.tsx` (um `<option>` não mostra imagens).
- Os álbuns são uma entrada própria do menu (`/albuns`, a seguir à Coleção), já não estão nas opções (29/12/2026).
- PWA montada (29/12/2026): manifest, ícones, splash, `sw.js` (só mostra a página sem ligação) e `offline.html` em `public/`. As capturas do handoff ficaram de fora por mostrarem o desenho antigo. O `proxy.ts` deixa estes ficheiros abrir sem sessão. Falta testar em Android e iPhone.
- Na Vercel têm de estar todas as variáveis do `.env.local` (incluindo `GEMINI_API_KEY`). Falta SMTP próprio.
- Base de dados: Neon, projeto `lupa-app` (`still-grass-08390753`), branch `production`, variáveis em `.env.local`. Drizzle com `pg` em `lib/db/`; tabelas `album` e `moeda` (`pnpm db:gerar`, `pnpm db:migrar`); o utilizador é `neon_auth.user`. Pedir confirmação antes de alterar a base de dados.
- Repositório público, por escolha do Nuno: nunca gravar segredos, fotos ou dados reais do cliente.
