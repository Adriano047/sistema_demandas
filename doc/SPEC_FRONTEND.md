# SPEC — Frontend React da Plataforma de Chamados (NexoOps)

> **Para quem é este documento:** uma IA (ou pessoa) que vai construir o frontend React a partir dos arquivos exportados do Stitch. Não é preciso conhecer nenhuma conversa anterior: tudo o que é necessário está aqui.
>
> **Regra de ouro:** o backend Spring Boot **já existe e é a fonte da verdade**. Não invente endpoints, campos, filtros ou regras. Não peça alterações no backend. Quando o design do Stitch mostrar algo que o backend não suporta, siga as instruções da seção 9 (adaptar ou ocultar).

---

## 1. Visão geral

Sistema interno de chamados. Usuários **abrem chamados** classificados por **categoria**. Cada categoria pertence a um **setor**. O **gestor** do setor faz a triagem (define prioridade e técnico). O **técnico** atende e registra a solução. O **administrador** gerencia usuários, setores e categorias.

- Backend: `http://localhost:8080`, todas as rotas sob `/api`.
- Documentação interativa do backend (útil para conferir contratos): `http://localhost:8080/swagger-ui/index.html`.
- Usuário administrador inicial (criado automaticamente pelo backend): `admin@sistema.com` / `admin12345`.

### Arquivos do Stitch (entrada)

| Pasta do Stitch | Tela |
|---|---|
| `tela_de_login/` | Login |
| `dashboard_do_solicitante/` | Visão geral do solicitante |
| `abertura_de_chamado/` | Novo chamado |
| `meus_chamados/` | Lista "Solicitados por mim" |
| `detalhes_do_chamado/` | Detalhes + comentários |
| `dashboard_do_t_cnico/` | Visão geral do técnico |
| `execu_o_de_chamado/` | Execução / registro de solução (técnico) |
| `dashboard_do_gestor/` | Visão geral do gestor |
| `valida_o_e_distribui_o/` | Triagem e validação (gestor) |
| `painel_administrativo/` | Painel administrativo (usuários e setores) |
| `design_system.md` | Tokens e regras visuais |

Cada `code.html` usa **Tailwind via CDN** com uma configuração embutida (`<script id="tailwind-config">`), fontes do Google (Red Hat Display, Instrument Sans, Source Code Pro) e ícones **Material Symbols Outlined**. Não há imagens. O `design_system.md` cita uma pasta `components/` que **não veio no export**: use os próprios HTMLs como referência dos componentes.

---

## 2. Stack e estrutura recomendada

**Stack (mantenha simples):**
- Vite + React (JavaScript)
- React Router
- Tailwind CSS **v3** + `@tailwindcss/forms` + `@tailwindcss/container-queries`. São os mesmos plugins do CDN do Stitch, então as classes funcionam sem mudança.
- `fetch` nativo, sem axios. Sem biblioteca de estado global: React Context basta.

**Onde criar:** crie o projeto em `frontend/app/`. **Não apague** os HTMLs do Stitch em `frontend/`; eles são a referência visual.

```
frontend/app/
├─ index.html                # <link> das fontes Google e Material Symbols (copiar do Stitch)
├─ tailwind.config.js        # copiar o objeto theme.extend do <script id="tailwind-config">
├─ vite.config.js            # proxy /api -> http://localhost:8080 (seção 6.4)
└─ src/
   ├─ main.jsx
   ├─ App.jsx                # rotas
   ├─ api/
   │  ├─ client.js           # apiFetch(): base, Authorization, tratamento de erros
   │  ├─ auth.js             # login, me
   │  ├─ chamados.js
   │  ├─ comentarios.js
   │  ├─ usuarios.js
   │  ├─ setores.js
   │  └─ categorias.js
   ├─ context/
   │  ├─ AuthContext.jsx     # usuário logado, token, login/logout, hasRole()
   │  └─ CatalogoContext.jsx # setores e categorias em cache (mapa categoriaId -> setor)
   ├─ components/
   │  ├─ layout/             # AppShell, Sidebar, Header (extraídos do Stitch)
   │  ├─ ui/                 # Button, Badge, Card, Input, Select, Table, Modal, EmptyState
   │  ├─ StatusBadge.jsx
   │  ├─ PrioridadeBadge.jsx
   │  ├─ ProtectedRoute.jsx  # exige login e, opcionalmente, roles
   │  └─ ComentariosPanel.jsx
   ├─ pages/                 # uma pasta/arquivo por tela (seção 7)
   └─ utils/
      ├─ formatters.js       # datas, protocolo, iniciais
      └─ dominios.js         # rótulos e cores de status, prioridade e roles (seção 5)
```

---

## 3. Modelo de dados (como o backend devolve)

Datas: `LocalDate` chega como `"2026-12-12"`; `LocalDateTime` chega como `"2026-12-12T11:04:21.498548"`, sem fuso.

### Usuario (`UsuarioResponse`)
```json
{
  "id": 2, "nome": "Ana", "emailInstitucional": "ana@empresa.com",
  "registroFuncionario": "R1", "role": "SOLICITANTE", "ativo": true,
  "setorId": 1, "setorNome": "TI", "gestorId": 5, "gestorNome": "Marcos"
}
```
`role` ∈ `SOLICITANTE | TECNICO | GESTOR | ADMIN`. `gestorId` e `gestorNome` podem ser `null`.

### Setor (entidade)
```json
{ "id": 1, "nome": "TI", "descricao": "Tecnologia", "ativo": true }
```

### Categoria (entidade, com o setor embutido)
```json
{ "id": 3, "nome": "Rede", "descricao": "Problemas de rede", "ativo": true,
  "setor": { "id": 1, "nome": "TI", "descricao": "Tecnologia", "ativo": true } }
```

### Chamado (`ChamadoResponse`)
```json
{
  "id": 14, "titulo": "Sem internet", "descricao": "Sala 3",
  "prioridade": "A_DEFINIR", "status": "ABERTO",
  "dataAbertura": "2026-12-12", "ultimaAtualizacao": "2026-12-12", "dataFechamento": null,
  "categoriaId": 3, "categoriaNome": "Rede",
  "solicitanteId": 2, "solicitanteNome": "Ana",
  "responsavelId": null, "responsavelNome": null,
  "solucao": null
}
```
- O chamado **não traz o setor**. Obtenha-o por `categoriaId` usando o cache de categorias: `categoria.setor`.
- As datas do chamado **não têm hora**. Exiba só `dd/mm/aaaa`.
- `dataFechamento` só vem preenchida nos status finais.

### Comentario (`ComentarioResponse`)
```json
{ "id": 1, "conteudo": "Ok", "dataHoraCriacao": "2026-12-12T11:04:21.4985",
  "usuarioId": 3, "nomeUsuario": "Bruno", "chamadoId": 14 }
```
O comentário tem hora: exiba `dd/mm/aaaa às HH:mm`. O backend não informa a role do autor do comentário.

---

## 4. Endpoints e como consumir

Toda requisição, exceto o login, leva o cabeçalho `Authorization: Basic <token>` (seção 6). Corpos em JSON (`Content-Type: application/json`).

### 4.1 Autenticação
| Método | Rota | Quem | Corpo | Resposta |
|---|---|---|---|---|
| POST | `/api/auth/login` | público | `{ "email", "senha" }` | 200 `UsuarioResponse` · 401 credenciais inválidas ou usuário inativo |
| GET | `/api/auth/me` | autenticado | — | 200 `UsuarioResponse` |

### 4.2 Chamados
| Método | Rota | Quem (role) | Corpo | Observações |
|---|---|---|---|---|
| POST | `/api/chamados` | qualquer role | `{ titulo, descricao, categoriaId }` | 201. O solicitante é sempre o usuário logado. Categoria precisa estar ativa |
| GET | `/api/chamados` | qualquer role | — | **Já vem filtrado** pelo que o usuário pode ver (seção 5.3). Ordem: id decrescente. **Sem paginação e sem filtros no servidor** |
| GET | `/api/chamados/{id}` | qualquer role | — | 403 se o usuário não puder ver o chamado |
| PUT | `/api/chamados/{id}` | solicitante do chamado (só com status `ABERTO`) ou ADMIN | `{ titulo, descricao, categoriaId }` | 400 se não estiver `ABERTO`; 403 se não for o solicitante |
| PATCH | `/api/chamados/{id}/triagem` | GESTOR (do setor da categoria), ADMIN | `{ prioridade, responsavelId }` | Muda o status para `ATRIBUIDO`. Regras na seção 5.4 |
| PATCH | `/api/chamados/{id}/solucao` | TECNICO responsável, ADMIN | `{ solucao }` | Muda o status para `RESOLVIDO` e preenche `dataFechamento` |
| PATCH | `/api/chamados/{id}/status` | TECNICO responsável, GESTOR do setor, ADMIN | `{ status }` | O TECNICO só pode definir alguns status (seção 5.5) |

Limites: `titulo`, `descricao` e `solucao` têm no máximo **255 caracteres**. Valide também no formulário.

### 4.3 Comentários
| Método | Rota | Quem | Corpo | Observações |
|---|---|---|---|---|
| GET | `/api/comentarios?chamadoId={id}` | quem pode ver o chamado | — | Ordem cronológica crescente |
| GET | `/api/comentarios` (sem parâmetro) | só ADMIN | — | Outros recebem 403. **Não use no frontend comum** |
| GET | `/api/comentarios/{id}` | quem pode ver o chamado | — | |
| POST | `/api/comentarios` | quem pode ver o chamado | `{ conteudo, chamadoId }` | 201. O autor é o usuário logado |
| PUT | `/api/comentarios/{id}` | autor ou ADMIN | `{ conteudo }` | |
| DELETE | `/api/comentarios/{id}` | autor ou ADMIN | — | 204 |

### 4.4 Usuários
| Método | Rota | Quem | Observações |
|---|---|---|---|
| GET | `/api/usuarios` | ADMIN, GESTOR | Paginado (ver abaixo) |
| GET | `/api/usuarios/{id}` | ADMIN, GESTOR | |
| POST | `/api/usuarios` | ADMIN | 201 |
| PUT | `/api/usuarios/{id}` | ADMIN | Ver as armadilhas abaixo |
| DELETE | `/api/usuarios/{id}` | ADMIN | 204. **Desativa** o usuário (exclusão lógica); ele perde o acesso |

**Listagem paginada:** `GET /api/usuarios?page=1&limit=10&sort=nome&order=asc&nome=&setorId=&role=`
- `page` começa em **1**; `limit` máximo 100.
- `sort` ∈ `id | nome | emailInstitucional | registroFuncionario`; `order` ∈ `asc | desc`.
- Filtros opcionais: `nome` (busca parcial), `setorId`, `role`.
- A listagem **inclui usuários inativos**.
- Resposta:
```json
{ "data": [ UsuarioResponse... ],
  "meta": { "totalItems": 48, "itemsPerPage": 10, "currentPage": 1, "totalPages": 5 } }
```

**Corpo de POST/PUT (`UsuarioRequest`):**
```json
{ "nome": "...", "emailInstitucional": "...", "registroFuncionario": "...",
  "senha": "...", "setorId": 1, "role": "TECNICO", "gestorId": 5 }
```
- **POST:** `senha` é obrigatória, com no mínimo 8 caracteres. `role` é opcional (padrão `SOLICITANTE`). `gestorId` é opcional.
- **PUT — armadilhas importantes:**
  - `senha`: para **manter** a senha atual, **não envie o campo** (ou envie `null`). **Nunca envie `""`**: o backend recusa com 400 (mínimo de 8 caracteres).
  - `gestorId`: se omitido ou `null`, o gestor é **removido**. No formulário de edição, sempre reenvie o `gestorId` atual quando ele não mudar.
  - `role`: se omitida, mantém a atual.
  - `ativo` **não** é alterado pelo PUT. **Não existe endpoint para reativar** um usuário desativado.
- Erros: 409 para e-mail ou registro duplicado; 404 para setor ou gestor inexistente; 400 para role inválida.

### 4.5 Setores
| Método | Rota | Quem | Corpo |
|---|---|---|---|
| GET | `/api/setores` | autenticado | — |
| GET | `/api/setores/{id}` | autenticado | — |
| POST | `/api/setores` | ADMIN | `{ nome, descricao }` → 201 |
| PUT | `/api/setores/{id}` | ADMIN | `{ nome, descricao, ativo }` (`ativo` opcional) |

Não há DELETE. Para "remover", use `ativo: false`.

### 4.6 Categorias
| Método | Rota | Quem | Corpo |
|---|---|---|---|
| GET | `/api/categorias` | autenticado | — |
| GET | `/api/categorias/{id}` | autenticado | — |
| POST | `/api/categorias` | ADMIN | `{ nome, descricao, setorId, ativo? }` → 201 |
| PUT | `/api/categorias/{id}` | ADMIN | `{ nome, descricao, setorId, ativo? }` |

Não há DELETE. O nome da categoria é **único no sistema inteiro**, não por setor (duplicado → 409).

### 4.7 Formato de erro
Erros tratados chegam assim:
```json
{ "status": 400, "error": "VALIDATION_ERROR", "message": "Os dados fornecidos são inválidos.",
  "details": { "titulo": "não deve estar em branco" }, "timestamp": "..." }
```
| Situação | HTTP | Corpo |
|---|---|---|
| Validação de campos | 400 | `error: VALIDATION_ERROR`; `details` é um mapa `campo → mensagem` (mostre ao lado de cada campo) |
| Regra de negócio | 400/403/404/409 | `error: REQUEST_ERROR`; `message` é uma frase pronta para exibir |
| Sem permissão pela role | 403 | `error: FORBIDDEN` |
| Não autenticado ou credenciais inválidas | 401 | **corpo vazio** (exceto no `/api/auth/login`, que devolve JSON) |
| Duplicidade ou conflito | 409 | `error: CONFLICT` ou `REQUEST_ERROR` |

Exiba sempre `message` quando existir. O cliente HTTP precisa tolerar corpo vazio.

---

## 5. Regras de negócio e permissões

### 5.1 Domínios (rótulos e cores)
Use **exatamente** estes rótulos na interface. As cores usam as classes de badge do Stitch: `rounded-full px-gutter-sm py-gutter-xs font-label text-label-md` + par de cor.

**Status (`status`)**
| Valor do backend | Rótulo na UI | Cor (classes Tailwind do Stitch) |
|---|---|---|
| `ABERTO` | Aberto | `bg-light-secondary-container text-light-on-secondary-container` |
| `EM_TRIAGEM` | Em análise | `bg-light-secondary-container text-light-on-secondary-container` |
| `ATRIBUIDO` | Atribuído | `bg-info-container text-on-info-container` |
| `EM_ANDAMENTO` | Em execução | `bg-info-container text-on-info-container` |
| `PENDENTE` | Aguardando retorno | `bg-warning-container text-on-warning-container` |
| `AGUARDANDO_GESTOR` | Aguardando validação | `bg-warning-container text-on-warning-container` |
| `RESOLVIDO` | Concluído | `bg-success-container text-on-success-container` |
| `SEM_SOLUCAO` | Encerrado sem solução | `bg-light-error-container text-light-on-error-container` |
| `FECHADO` | Encerrado | `bg-success-container text-on-success-container` |

Status **finais**: `RESOLVIDO`, `SEM_SOLUCAO`, `FECHADO`.
Status **em andamento**: `ABERTO`, `EM_TRIAGEM`, `ATRIBUIDO`, `EM_ANDAMENTO`, `PENDENTE`, `AGUARDANDO_GESTOR`.

**Prioridade (`prioridade`)**
| Valor | Rótulo | Cor |
|---|---|---|
| `A_DEFINIR` | A definir | secondary-container (neutro) |
| `BAIXA` | Baixa | secondary-container |
| `MEDIA` | Média | secondary-container |
| `ALTA` | Alta | warning-container |
| `URGENTE` | Crítica | `bg-light-error-container text-light-on-error-container` |

Ordem de prioridade, para ordenações: `URGENTE > ALTA > MEDIA > BAIXA > A_DEFINIR`.

**Roles**
| Valor | Rótulo |
|---|---|
| `SOLICITANTE` | Solicitante |
| `TECNICO` | Técnico / Atendente |
| `GESTOR` | Gestor |
| `ADMIN` | Administrador |

**Protocolo** (só exibição; o backend não tem esse campo): `CH-{ano de dataAbertura}-{id com 4 dígitos}`. Exemplo: id 14 aberto em 2026 → `CH-2026-0014`. Use a fonte mono (`font-mono`, tabular-nums). A busca por protocolo deve comparar com essa string gerada.

### 5.2 Fluxo do chamado
```
ABERTO ──(triagem: gestor/admin)──> ATRIBUIDO ──(técnico)──> EM_ANDAMENTO ⇄ PENDENTE
                                                                   │
                                              (técnico registra solução)
                                                                   ▼
                                     RESOLVIDO ──(gestor aprova)──> FECHADO
                                         └──(gestor devolve)──> EM_ANDAMENTO
Gestor/Admin podem, a qualquer momento: PENDENTE (devolver para complementação),
SEM_SOLUCAO (encerrar sem solução), FECHADO, ou reabrir com qualquer status.
```

### 5.3 Quem vê o quê
O backend já filtra o `GET /api/chamados`; o frontend só precisa organizar as listas.
| Role | Chamados retornados pela API |
|---|---|
| SOLICITANTE | os que ele abriu |
| TECNICO | os atribuídos a ele **e** os que ele abriu |
| GESTOR | os das categorias do **seu setor** **e** os que ele abriu |
| ADMIN | todos |

Qualquer role pode **abrir** chamado ("Novo chamado" e "Solicitados por mim" aparecem para todos).

### 5.4 Triagem (GESTOR e ADMIN)
- O GESTOR só faz triagem de chamados cuja **categoria pertence ao setor dele**. O ADMIN faz de qualquer setor.
- `responsavelId` precisa ser um usuário com role **TECNICO**, **ativo** e do **mesmo setor da categoria** do chamado. Caso contrário, 400 com mensagem.
- Prioridade na triagem: `BAIXA | MEDIA | ALTA | URGENTE`. Não ofereça `A_DEFINIR`.
- Chamado em status final não aceita triagem (400).
- A triagem **não altera a categoria**: o gestor não pode reclassificar o chamado.
- Pode ser repetida para reatribuir o técnico enquanto o chamado não estiver encerrado.

### 5.5 Status e solução
- **TECNICO** (só nos chamados em que é o responsável) pode definir: `EM_ANDAMENTO`, `PENDENTE`, `AGUARDANDO_GESTOR`, `RESOLVIDO`, `SEM_SOLUCAO`. Outros valores retornam 403.
- **GESTOR** (do setor) e **ADMIN** podem definir qualquer status.
- **Registrar solução** (`PATCH /solucao`): TECNICO responsável ou ADMIN. O GESTOR **não** registra solução.

### 5.6 Edição e comentários
- O solicitante edita título, descrição e categoria **somente enquanto o status for `ABERTO`**. O ADMIN edita sempre.
- Quem pode ver o chamado pode ler e comentar. Só o **autor** ou o **ADMIN** edita ou exclui um comentário.

### 5.7 Matriz de telas e ações por role
| Tela / ação | SOLICITANTE | TECNICO | GESTOR | ADMIN |
|---|:-:|:-:|:-:|:-:|
| Login, Visão geral (dashboard da role) | ✓ | ✓ | ✓ | ✓ |
| Novo chamado / Solicitados por mim | ✓ | ✓ | ✓ | ✓ |
| Detalhes + comentários (chamados visíveis) | ✓ | ✓ | ✓ | ✓ |
| Editar chamado (próprio e `ABERTO`) | ✓ | ✓ | ✓ | ✓ (qualquer) |
| Atribuídos a mim / Execução | — | ✓ | — | — |
| Triagem e validação | — | — | ✓ (seu setor) | ✓ (todos) |
| Chamados da equipe | — | — | ✓ (seu setor) | ✓ (todos) |
| Usuários e acessos | — | — | — | ✓ |
| Setores e categorias | — | — | — | ✓ |

O ADMIN não aparece em "Atribuídos a mim", porque só um TECNICO pode ser responsável. Mesmo assim, o ADMIN pode registrar solução e mudar status de qualquer chamado pela tela de detalhes ou de triagem.

**Importante:** ocultar menus e botões é só experiência de uso. A segurança real está no backend. Mesmo assim, toda rota protegida deve usar `ProtectedRoute` com as roles acima, e respostas 403 devem ser tratadas com elegância.

---

## 6. Autenticação

### 6.1 Mecanismo
O backend usa **HTTP Basic**, sem JWT e sem sessão. Cada requisição carrega `Authorization: Basic base64(email:senha)`.

### 6.2 Fluxo de login
1. A tela de login chama `POST /api/auth/login` com `{ email, senha }`.
2. Em 200: gere `token = base64UTF8(email + ":" + senha)` e guarde `token` + o usuário retornado.
   - Checkbox "Manter sessão conectada": marcado → `localStorage`; desmarcado → `sessionStorage`.
   - Para base64 com acentos use `btoa(String.fromCharCode(...new TextEncoder().encode(str)))`. Não use `btoa(str)` puro.
3. Em 401: mostre "E-mail ou senha inválidos." no próprio formulário.
4. Redirecione para `/` (o dashboard da role).

Ao recarregar a aplicação: se houver token salvo, chame `GET /api/auth/me`. Em 200, restaure o usuário; em 401, limpe tudo e vá para `/login`.

**Logout:** apague o token e o usuário do storage e vá para `/login`. Não existe endpoint de logout.

### 6.3 Cliente HTTP (`api/client.js`)
Responsabilidades do `apiFetch(path, { method, body })`:
- Prefixar a URL (`/api` via proxy).
- Adicionar `Authorization: Basic <token>` quando houver token.
- Serializar o corpo em JSON e definir `Content-Type`.
- Tolerar corpo vazio (204, e 401 vindo do filtro de segurança).
- **401** (fora do login): limpar a sessão e redirecionar para `/login`.
- **403, 404, 409 e 400**: lançar um erro com `status`, `message` e `details` para a tela exibir.
- Nunca mandar `credentials: 'include'`; não há cookies.

### 6.4 CORS: usar o proxy do Vite (obrigatório)
O backend **não tem CORS configurado**, e isso não deve ser alterado. Em desenvolvimento, chame sempre caminhos relativos (`/api/...`) e configure o proxy:
```js
// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } }
})
```

---

## 7. Páginas

Rotas sugeridas:
```
/login                      público
/                           redireciona para o dashboard conforme a role
/dashboard                  dashboard da role (solicitante | técnico | gestor | admin)
/chamados/novo              todos
/chamados                   "Solicitados por mim" (todos)
/chamados/:id               detalhes (todos, com o acesso garantido pelo backend)
/chamados/:id/editar        reaproveita o formulário de abertura
/atendimento                "Atribuídos a mim" (TECNICO)
/atendimento/:id            execução (TECNICO responsável)
/triagem                    triagem e validação (GESTOR, ADMIN)
/equipe                     chamados da equipe (GESTOR, ADMIN)
/admin                      painel administrativo — usuários (ADMIN)
/admin/setores              setores e categorias (ADMIN)
*                           página "não encontrado" simples, no estilo do Stitch
```

**Dados compartilhados:** ao logar, carregue uma vez `GET /api/setores` e `GET /api/categorias` no `CatalogoContext`. Use-os para descobrir o setor de um chamado (`categoriaId → categoria.setor`) e para preencher os selects. Recarregue depois de criar ou editar setor ou categoria.

**Dashboards e contadores:** todos os KPIs, contadores da sidebar e "últimas atualizações" são **calculados no frontend** a partir de `GET /api/chamados`. Não existe endpoint de estatísticas. Mostre estado de carregamento e estado vazio no estilo do Stitch.

### 7.1 Shell (sidebar + header), de todas as telas internas
Extraia do Stitch como componentes `AppShell`, `Sidebar` e `Header`: sidebar fixa de 256px no desktop e drawer no mobile (botão `menu`).

Itens da sidebar por role (mesmos grupos e ícones do Stitch):
- **Principal** (todos): Visão geral (`dashboard`) · Novo chamado (`add_circle`) · Solicitados por mim (`list_alt`, com o número de chamados do usuário em andamento).
- **Atendimento** (TECNICO): Atribuídos a mim (`assignment`, com o número de atribuídos não finais).
- **Gestão e Atendimento** (GESTOR, ADMIN): Triagem (`fact_check`, com o tamanho da fila) · Chamados da equipe (`groups`). **Não exiba "Atribuídos a mim" para GESTOR nem ADMIN.**
- **Administração** (ADMIN): Usuários e acessos (`manage_accounts`) · Setores e categorias (`domain`).

Bloco do usuário: iniciais (avatar), `nome` e o rótulo da role. Para GESTOR: `"{setorNome} · Gestor"`, como no Stitch. Inclua uma ação de **Sair**.

### 7.2 Login (`tela_de_login`)
- Campos: e-mail, senha (com botão `visibility` para mostrar/ocultar), "Manter sessão conectada" e "Entrar na plataforma".
- Fluxo descrito na seção 6.2. Desabilite o botão durante o envio.
- Mantenha os textos institucionais do Stitch.

### 7.3 Dashboard do solicitante (`dashboard_do_solicitante`)
Base: chamados com `solicitanteId === usuário.id`.
- Banner "N chamado(s) devolvido(s) para complementação": aparece se houver status `PENDENTE`. "Responder agora" abre os detalhes do primeiro desses chamados, onde o usuário responde por comentário.
- KPIs:
  - Chamados em andamento = status em andamento, exceto `PENDENTE`;
  - Aguardando retorno = `PENDENTE`;
  - Encerrados = status finais.
- Tabela "Últimas atualizações": os 5 mais recentes por `ultimaAtualizacao`, com colunas Protocolo, Título, Setor (pela categoria), Status, Atualizado em (só data) e Ação ("Acompanhar" → detalhes). "Ver todos os chamados" → `/chamados`.

Os demais dashboards são usados apenas por suas roles. O ADMIN usa um dashboard com os KPIs do gestor calculados sobre **todos** os chamados, mais atalhos para o painel administrativo.

### 7.4 Abertura de chamado (`abertura_de_chamado`)
- Campos: Título (máx. 255), Descrição (máx. 255, com contador) e **Categoria**.
- **Adaptação obrigatória:** o Stitch não tem o campo Categoria, mas o backend exige `categoriaId`. Adicione um `<select>` no mesmo estilo dos inputs da tela:
  - mostre só categorias com `ativo: true` cujo setor também esteja ativo;
  - agrupe por setor (`<optgroup label="{setor.nome}">`);
  - abaixo do campo, mostre "Setor responsável: {setor}", derivado da categoria.
- **Ajuste o texto informativo** do Stitch, que diz que o gestor identificará setor e categoria. Texto sugerido: "Ao enviar, o chamado entra na fila de triagem do gestor do setor responsável pela categoria escolhida, que definirá a prioridade e o técnico."
- "Enviar chamado" → `POST /api/chamados` → redirecionar para `/chamados/{id}` com aviso de sucesso. "Cancelar" → voltar.
- `/chamados/:id/editar` reutiliza o formulário preenchido e faz `PUT`. Só é acessível ao solicitante com o chamado `ABERTO`, ou ao ADMIN.

### 7.5 Solicitados por mim (`meus_chamados`)
- Base: chamados com `solicitanteId === usuário.id`.
- Filtros **no cliente**:
  - busca por protocolo gerado ou título;
  - Status: "Todos" + os 9 rótulos da seção 5.1;
  - Setor: "Todos" + setores do catálogo.
- Colunas: Protocolo, Título, Setor, Prioridade, Status, Abertura, Detalhes ("Abrir" → `/chamados/:id`).
- Paginação no cliente (10 por página), com "Exibindo X de Y chamados encontrados" e os botões Anterior/Próxima do Stitch.
- **Reutilize este layout** para `/equipe` (GESTOR: chamados do seu setor; ADMIN: todos) e para `/atendimento` (TECNICO: `responsavelId === usuário.id`), trocando título, subtítulo e base de dados. Em `/equipe` e `/atendimento`, acrescente a coluna "Solicitante" (`solicitanteNome`) se couber, como no dashboard do técnico.

### 7.6 Detalhes do chamado (`detalhes_do_chamado`)
Carregue `GET /api/chamados/{id}` e `GET /api/comentarios?chamadoId={id}`. Em 403, mostre "Você não tem acesso a este chamado."; em 404, "Chamado não encontrado".
- **Cabeçalho:** voltar, protocolo, badge de status, badge "Prioridade X", título.
- **Botões do Stitch "Solicitar reabertura" e "Solicitar cancelamento": REMOVER.** Não existem no backend. No lugar, mostre ações conforme a permissão:
  - "Editar" — solicitante com `ABERTO`, ou ADMIN → `/chamados/:id/editar`;
  - "Atender" — TECNICO responsável, chamado não final → `/atendimento/:id`;
  - "Fazer triagem" / "Validar" — GESTOR do setor ou ADMIN → `/triagem` com o chamado selecionado.
- **Descrição da solicitação.**
- **"Andamento do fluxo":** o backend **não guarda histórico de eventos**. Monte uma linha do tempo simplificada só com os dados existentes, sem horas:
  1. "Chamado registrado" — `dataAbertura` · `solicitanteNome`;
  2. "Atribuído a {responsavelNome}, prioridade {X}" — se houver `responsavelId` (sem data);
  3. "Status atual: {rótulo}" — `ultimaAtualizacao`;
  4. "Encerrado" — `dataFechamento`, se houver.
  Mantenha os ícones e o estilo do Stitch (`check_circle` para concluídos, `radio_button_checked` para o atual).
- **Comentários e interações:** lista cronológica (nome do autor, data e hora, conteúdo), textarea "Adicionar comentário" e botão "Publicar comentário" (`POST`). Como o backend não informa a role do autor, mostre só o nome. Editar ou excluir comentário é **opcional**; se implementar, mostre apenas para o autor ou ADMIN.
- **Dados do chamado:** Setor responsável (pela categoria), Categoria, Solicitante, Técnico / Atendente (`responsavelNome` ou "A definir"), Abertura, Última atualização, Solução (`solucao` ou "Aguardando conclusão do atendimento.").
  - **Remova a linha "Gestor"**: o chamado não traz essa informação.

### 7.7 Dashboard do técnico (`dashboard_do_t_cnico`)
Base: chamados com `responsavelId === usuário.id`.
- KPIs:
  - Atribuídos a mim = não finais (subtítulo: "N prioridade alta", contando `ALTA` + `URGENTE`);
  - Em execução = `EM_ANDAMENTO`;
  - Aguardando impedimento = `PENDENTE`;
  - Concluídos na semana = `RESOLVIDO` ou `FECHADO` com `dataFechamento` nos últimos 7 dias. Troque o subtítulo do Stitch "validados pelo gestor" por "nos últimos 7 dias".
- Tabela: atribuídos não finais, **ordenados por prioridade**. Colunas Protocolo, Solicitação, Solicitante, Prioridade, Status e Execução ("Atualizar" → `/atendimento/:id`).

### 7.8 Execução do chamado (`execu_o_de_chamado`)
Acesso: TECNICO responsável (ou ADMIN) com o chamado **não final**. Fora disso, redirecione para os detalhes.
- Select "Status do atendimento". Mantenha as três opções do Stitch, mapeadas assim:
  | Opção do Stitch | Ação no backend |
  |---|---|
  | Em execução — Atendimento em andamento | `PATCH /status` `{ "status": "EM_ANDAMENTO" }` |
  | Aguardando — Impedimento (permanece aberto) | `PATCH /status` `{ "status": "PENDENTE" }` |
  | Concluído — Enviar para validação do gestor | `PATCH /solucao` `{ "solucao": texto }` (status vira `RESOLVIDO`) |
- "Solução aplicada / Relato de execução": obrigatória para "Concluído", máximo 255 caracteres.
- "Justificativa de impedimento": obrigatória para "Aguardando". **Não existe campo para isso no backend**: envie como comentário (`POST /api/comentarios` com `conteudo: "Impedimento: {texto}"`) **depois** do PATCH de status ter sucesso.
- Botões:
  - "Salvar andamento" → executa a opção Em execução ou Aguardando;
  - "Enviar para validação" → executa "Concluído". Depois, volte para os detalhes com aviso de sucesso.
- Texto informativo: troque "ao gestor Marcos Almeida" por "ao gestor do setor"; o nome do gestor não é conhecido.
- Painel "Contexto da solicitação": descrição, Solicitante, Setor e Categoria. **Remova "Gestor".**

### 7.9 Dashboard do gestor (`dashboard_do_gestor`)
Base: chamados cuja categoria pertence a `usuário.setorId`. Para o ADMIN, todos.
- Título: "Dashboard do Gestor · {setorNome}".
- KPIs (adaptações de rótulo permitidas):
  - Fila de triagem = `ABERTO` + `EM_TRIAGEM`;
  - **Atribuídos** = `ATRIBUIDO`. Substitui "Aguardando atribuição", que não tem equivalente no backend;
  - Em atendimento = `EM_ANDAMENTO` + `PENDENTE` (subtítulo "com N atendentes" = técnicos distintos nesses chamados);
  - Validações pendentes = `RESOLVIDO` + `AGUARDANDO_GESTOR`.
- "Fila prioritária do setor":
  - linhas com etapa "Triagem pendente" (`ABERTO`/`EM_TRIAGEM`) → "Validar e atribuir";
  - linhas com etapa "Validar entrega" (`RESOLVIDO`/`AGUARDANDO_GESTOR`) → "Revisar resolução";
  - os dois levam a `/triagem` com o chamado selecionado.
- "Carga de técnicos / atendentes": `GET /api/usuarios?role=TECNICO&setorId={setorId}&limit=100`, só os ativos. Para cada técnico, mostre "N ativos" = chamados não finais com `responsavelId` igual ao dele.

### 7.10 Triagem e distribuição (`valida_o_e_distribui_o`)
Layout do Stitch: fila à esquerda, painel do chamado selecionado à direita.
- **Fila:** chamados visíveis (setor do gestor, ou todos para o ADMIN) com etapa:
  - "Triagem": status `ABERTO` ou `EM_TRIAGEM`;
  - "Validar entrega": status `RESOLVIDO` ou `AGUARDANDO_GESTOR`.
  - Mostre o solicitante e a data de abertura (sem hora; "Hoje"/"Ontem" é opcional).

**Painel para item em "Triagem":**
1. **Análise de escopo, setor e categoria**
   - As duas checkboxes ("pertence ao escopo", "informações suficientes") são **apenas confirmação visual**: habilitam o botão "Validar e atribuir" e **não são enviadas** ao backend.
   - "Setor responsável" e "Categoria": **somente leitura** (input desabilitado ou texto), mostrando os dados do chamado. A triagem não altera a categoria.
2. **Definir prioridade:** Crítica — Operação parada (`URGENTE`), Alta — Impacto relevante (`ALTA`), Média — Fluxo normal (`MEDIA`), Baixa — Sem urgência (`BAIXA`).
3. **Atribuir técnico:** `GET /api/usuarios?role=TECNICO&setorId={setor da categoria do chamado}&limit=100`, só os ativos, no formato "Nome (N ativos)".

"Observação ou justificativa" (textarea) e botões:
| Botão | Ações (nesta ordem) | Validação |
|---|---|---|
| Validar e atribuir | `PATCH /triagem` `{ prioridade, responsavelId }`; se houver observação, `POST` comentário | checkboxes marcadas, prioridade e técnico escolhidos |
| Devolver para complementação | `PATCH /status` `{ "status": "PENDENTE" }`; `POST` comentário com a observação | observação obrigatória |
| Encerrar sem solução | `PATCH /status` `{ "status": "SEM_SOLUCAO" }`; `POST` comentário "Encerrado sem solução: {justificativa}" | justificativa obrigatória; peça confirmação |

**Painel para item em "Validar entrega":** mostre "Solução registrada" (`solucao`, `responsavelNome`).
| Botão | Ação |
|---|---|
| Aprovar e encerrar chamado | `PATCH /status` `{ "status": "FECHADO" }` |
| Devolver ao atendente | `PATCH /status` `{ "status": "EM_ANDAMENTO" }` + `POST` comentário com o motivo (obrigatório) |

Depois de cada ação: recarregue a lista, mostre um aviso de sucesso e selecione o próximo item. Em erro, exiba `message` do backend. Exemplo: "O técnico deve pertencer ao setor responsável pela categoria do chamado."

### 7.11 Painel administrativo (`painel_administrativo`) — ADMIN
- KPIs:
  - "Usuários ativos": busque `GET /api/usuarios?limit=100` página a página e conte `ativo: true`. Se preferir simplicidade, troque o rótulo para "Usuários cadastrados" e use `meta.totalItems`.
  - "Setores cadastrados": setores ativos do catálogo.
  - "Níveis de acesso": 4 (fixo).
- **Usuários e níveis de acesso:** tabela paginada **no servidor** (`page`, `limit=10`).
  - O filtro de texto envia `nome`; o backend só filtra por nome. Troque o placeholder para "Filtrar por nome...".
  - Filtros opcionais adicionais, no mesmo estilo: Nível de acesso (`role`) e Setor (`setorId`).
  - Colunas: Usuário (nome + e-mail), Registro, Gestor (`gestorNome` ou "—"), Nível de acesso (rótulo) e Ação.
  - Para inativos, mostre um badge "Inativo" (neutro) e não ofereça ações de edição de acesso.
  - Ação "Editar acesso" → modal/formulário (abaixo). Ação "Desativar" (somente ativos) → confirmação → `DELETE /api/usuarios/{id}`.
  - Botão **"Cadastrar usuário"** no cabeçalho da seção, no mesmo estilo de "Cadastrar setor". É necessário: não existe outro meio de criar usuários.
- **Formulário de usuário** (modal ou página, no estilo dos formulários do Stitch):
  - Campos: Nome, E-mail institucional, Registro, Senha, Setor (select de setores ativos), Nível de acesso (4 roles) e Gestor (select opcional com `GET /api/usuarios?role=GESTOR&limit=100`).
  - Senha: no cadastro é obrigatória (mín. 8). Na edição fica vazia, com o texto "deixe em branco para manter"; se vazia, **não envie o campo**.
  - Na edição, preencha e **reenvie** o `gestorId` atual (ver seção 4.4).
- **Setores cadastrados:** cards do Stitch (nome, `#id`, descrição). "Cadastrar setor" e "Editar setor" abrem um formulário com nome, descrição e, na edição, a opção "Ativo". Não há exclusão.

### 7.12 Setores e categorias (`/admin/setores`) — ADMIN
**Não há tela no Stitch.** Construa reaproveitando os componentes do painel administrativo (cards de setor, tabela, botões e modais):
- seção "Setores": a mesma da 7.11;
- seção "Categorias": tabela com Nome, Descrição, Setor, Status (Ativa/Inativa) e Ação "Editar"; botão "Cadastrar categoria" com o formulário { Nome, Descrição, Setor (select), Ativa }.
- Lembre que o nome da categoria é único no sistema (409 → mostrar a mensagem).
- Após salvar, atualize o `CatalogoContext`.

---

## 8. Preservação do design do Stitch

1. **Converta, não redesenhe.** Copie a marcação de cada `code.html` para JSX, mantendo a estrutura, as classes Tailwind, os espaçamentos, os ícones e os textos. Ajustes de JSX: `class` → `className`, `for` → `htmlFor`, `<!-- -->` → `{/* */}`, tags autofechadas, `style` em objeto, atributos `data-*` podem ficar.
2. **Tailwind:** copie integralmente `theme.extend` do `<script id="tailwind-config">`, que é igual em todas as telas, para `tailwind.config.js`, junto com `darkMode: 'class'` e os plugins `forms` e `container-queries`. Configure `content: ['./index.html', './src/**/*.{js,jsx}']`. Não troque tokens por cores arbitrárias.
3. **Fontes e ícones:** coloque no `index.html` os dois `<link>` do Google Fonts presentes no Stitch (Instrument Sans, Red Hat Display, Source Code Pro e Material Symbols Outlined). Os ícones continuam como `<span class="material-symbols-outlined">nome</span>`.
4. **Componentização:** extraia elementos repetidos para componentes (sidebar, header, cards de KPI, tabela, badges, botões, inputs) **sem mudar sua aparência**. Badges de status e prioridade devem vir de `dominios.js` (seção 5.1).
5. **Dados:** substitua **todos** os dados fictícios do Stitch (Camila Ferreira, CH-2026-0142, "TI & Sistemas", contadores etc.) por dados da API. Nenhum valor fixo de exemplo pode sobrar na aplicação.
6. **Telas sem modelo no Stitch** (editar chamado, setores e categorias, formulário de usuário, estados vazios, carregamento e erro): use os mesmos componentes e tokens, seguindo `design_system.md` (cards brancos com borda `outline-variant`, cantos de 12px, botões de 8px, badges `rounded-full`, transições de 120–200ms).
7. **Responsividade:** preserve o comportamento do Stitch (sidebar fixa em `lg:` e drawer no mobile).
8. **Textos:** pt-BR, sentence case, terminologia fixa ("Chamado", "Solicitante", "Gestor", "Técnico", "Setor", "Prioridade"). Datas `dd/mm/aaaa`; nos comentários, `dd/mm/aaaa às HH:mm`.
9. **Datas sem deslocamento de fuso:** não use `new Date("2026-12-12")` (o navegador interpreta como UTC e mostra o dia anterior). Formate `LocalDate` separando a string (`"2026-12-12".split('-')`).

---

## 9. Elementos do Stitch sem suporte no backend (o que fazer)

| Elemento no Stitch | Decisão |
|---|---|
| "Solicitar reabertura" / "Solicitar cancelamento" (detalhes) | **Remover.** Substituir pelas ações contextuais da seção 7.6 |
| Linha do tempo com eventos e horários | Linha do tempo **simplificada e derivada**, sem horas (seção 7.6) |
| Campo "Gestor" no chamado (detalhes, execução) | **Remover** |
| Horas em "Abertura", "Atualizado em" | Mostrar **apenas a data** |
| Selects de setor e categoria na triagem | **Somente leitura** |
| Checkboxes de escopo na triagem | Confirmação **apenas visual**, não enviada |
| Justificativa de impedimento / devolução / encerramento | Enviar como **comentário** após a mudança de status |
| Card "Aguardando atribuição" (gestor) | Trocar por "Atribuídos" (`ATRIBUIDO`) |
| "Concluídos na semana — validados pelo gestor" | Subtítulo "nos últimos 7 dias" |
| Busca de usuários por e-mail ou registro | Apenas por **nome** (placeholder ajustado) |
| Papel do autor do comentário ("Técnico / Atendente") | Mostrar só o nome |
| Abertura de chamado sem categoria | **Adicionar** o select de categoria (obrigatório no backend) |
| Reativar usuário | **Não implementar** (não há endpoint) |

**Não implemente:** recuperação ou troca de senha pelo próprio usuário, cadastro público, notificações, anexos, SLA, relatórios ou exportação, exclusão de setor ou categoria, ou qualquer outra tela fora desta SPEC.

---

## 10. Critérios de aceite

- [ ] `npm run dev` sobe o frontend; com o backend em `localhost:8080`, todas as chamadas passam pelo proxy `/api`, sem erro de CORS.
- [ ] Login com `admin@sistema.com` / `admin12345` funciona; senha errada mostra a mensagem; recarregar a página mantém a sessão (via `/api/auth/me`); "Sair" limpa a sessão.
- [ ] Um 401 em qualquer tela leva ao login; um 403 mostra mensagem amigável, sem tela quebrada.
- [ ] Cada role vê exatamente os menus e as ações da matriz 5.7. Rotas protegidas não abrem para roles sem permissão.
- [ ] ADMIN consegue: cadastrar setor, categoria e usuários (um de cada role); editar um usuário sem perder a senha nem o gestor; desativar um usuário.
- [ ] SOLICITANTE abre um chamado escolhendo a categoria, acompanha a lista, vê os detalhes e comenta; edita enquanto `ABERTO`.
- [ ] GESTOR vê o chamado na fila de triagem do seu setor, atribui prioridade e técnico (o status vira "Atribuído"), devolve para complementação e encerra sem solução, com justificativa em comentário.
- [ ] TECNICO vê só os atribuídos a ele, muda para "Em execução" ou "Aguardando", e envia a solução (o status vira "Concluído").
- [ ] GESTOR aprova a entrega ("Encerrado") ou devolve ao atendente ("Em execução").
- [ ] Os rótulos e as cores de status e prioridade seguem a seção 5.1; o protocolo segue o padrão `CH-AAAA-NNNN`.
- [ ] Não sobra nenhum dado fictício do Stitch; o visual das telas corresponde ao do Stitch.
