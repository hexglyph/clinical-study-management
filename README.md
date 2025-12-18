# Gestão de Estudos Clínicos (HEX)

Aplicação Next.js (App Router) para gestão operacional de protocolos, participantes, visitas e formulários de estudo clínico. A UI consome um backend simples em Postgres via rotas API internas e, na ausência de banco configurado, funciona com dados em memória para prototipação.

## Principais funcionalidades
- Painel com contadores de protocolos, participantes, formulários e pendências.
- Gestão de protocolos: lista, criação/edição, detalhes e metas de recrutamento.
- Recrutamento/participantes: cadastro, triagem, agenda de visitas, formulários associados e notas clínicas.
- Coleta de dados: criação a partir de templates (incluindo anamnese completa e ficha semanal), edição, histórico e impressão/PDF.
- Monitoramento e relatórios: visão de visitas agendadas e resumo de formulários enviados.
- Rotas utilitárias: debug de conexão (`/debug`), exportação semanal (`/api/exports/weekly?format=csv`) e submissão semanal automática (`/api/participants/:id/weekly`).

## Stack
- Next.js 16 (React 19, TypeScript) com App Router.
- Tailwind CSS 4 e componentes Radix/shadcn.
- Postgres com `pg`; rotas em `app/api` criam/atualizam tabelas automaticamente.
- Vercel Analytics ativado no layout.

## Pré-requisitos
- Node.js 18+ e npm (o projeto tem `package-lock.json`).
- Banco Postgres acessível e string de conexão no formato `postgresql://user:senha@host:porta/banco`.

## Configuração e execução local
1) Defina o `DATABASE_URL` em `.env` (exemplo: `DATABASE_URL=postgresql://user:pass@localhost:5432/gestao_estudos`).  
2) Instale dependências: `npm install`.  
3) Suba o ambiente: `npm run dev` e acesse http://localhost:3000.  
4) Produção: `npm run build` seguido de `npm start`.

## Banco de dados
- `lib/server/db.ts` garante a criação das tabelas (`protocols`, `participants`, `visits`, `form_entries`, `weekly_submissions`, `clinical_notes`).
- A rota `GET /api/bootstrap` consulta o banco e popula o provider de estado. Quando a base está vazia, `seedIfEmpty` insere um protocolo, participante e formulário de exemplo (mesmo conteúdo de `db/seed.sql`).
- O cliente grava dados via `POST /api/save` (protocolos, participantes, formulários e visitas) e rotas específicas para notas clínicas e submissões semanais.
- Se o `DATABASE_URL` não estiver configurado, a UI ainda carrega com dados em memória, mas nada é persistido.

## Scripts npm
- `npm run dev` — ambiente de desenvolvimento.
- `npm run build` — build de produção.
- `npm run start` — servidor após o build.
- `npm run lint` — checagem de lint do Next.js/TypeScript.

## Estrutura das pastas
- `app/` — páginas do App Router (dashboard, `protocols`, `enrollment`, `data-collection`, `monitoring`, `reports`, `debug`).
- `app/api/` — rotas de backend (`bootstrap`, `save`, `exports/weekly`, `participants/[id]/weekly`, `participants/[id]/clinical-notes`, `debug`).
- `components/` — componentes de UI e `mock-db-provider` que mantém o estado sincronizado com as rotas API.
- `lib/` — tipos de domínio (`mock-db.ts`), templates padrão de formulários (`form-templates.ts`) e utilitários de banco (`server/db.ts`).
- `db/seed.sql` — script de seed mínimo, equivalente ao seed automático do backend.

## Notas rápidas
- Não há autenticação/habilitação de multiusuário neste protótipo.
- As páginas `dr-vera-pos/*` e `data-collection/templates` trazem variações específicas de formulários e podem servir de base para novos fluxos.
- Para inspeção rápida do estado do banco use `/debug`; para exportar fichas semanais use `/api/exports/weekly?format=csv`.
