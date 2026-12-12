-- ==========================================
-- NEXOOPS - SISTEMA DE GERENCIAMENTO DE CHAMADOS
-- PARTE 1 - DML
-- ==========================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ==========================================
-- ROLES
-- ==========================================

INSERT INTO role (nome)
VALUES
('SOLICITANTE'),
('TECNICO'),
('GESTOR'),
('ADMIN');

-- ==========================================
-- SETORES
-- ==========================================

INSERT INTO setor (nome, descricao, ativo)
VALUES
(
    'Administração',
    'Responsável pelas atividades administrativas.',
    TRUE
),
(
    'Tecnologia da Informação',
    'Responsável pela infraestrutura tecnológica.',
    TRUE
),
(
    'Recursos Humanos',
    'Responsável pela gestão de pessoas.',
    TRUE
),
(
    'Financeiro',
    'Responsável pelas atividades financeiras.',
    TRUE
),
(
    'Manutenção',
    'Responsável pela manutenção das instalações.',
    TRUE
);

-- ==========================================
-- CATEGORIAS
-- ==========================================

INSERT INTO categoria (nome, descricao, setor_id, ativo)
VALUES
(
    'Suporte Técnico',
    'Problemas com computadores e sistemas.',
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação'),
    TRUE
),
(
    'Infraestrutura',
    'Problemas de rede e internet.',
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação'),
    TRUE
),
(
    'Sistemas',
    'Problemas relacionados aos sistemas institucionais.',
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação'),
    TRUE
),
(
    'Folha de Pagamento',
    'Dúvidas e problemas relacionados à folha salarial.',
    (SELECT id FROM setor WHERE nome = 'Recursos Humanos'),
    TRUE
),
(
    'Contratação',
    'Solicitações relacionadas à contratação de funcionários.',
    (SELECT id FROM setor WHERE nome = 'Recursos Humanos'),
    TRUE
),
(
    'Contas a Pagar',
    'Problemas relacionados a pagamentos.',
    (SELECT id FROM setor WHERE nome = 'Financeiro'),
    TRUE
),
(
    'Reembolso',
    'Solicitações de reembolso de despesas.',
    (SELECT id FROM setor WHERE nome = 'Financeiro'),
    TRUE
),
(
    'Manutenção Elétrica',
    'Problemas com instalações elétricas.',
    (SELECT id FROM setor WHERE nome = 'Manutenção'),
    TRUE
),
(
    'Manutenção Predial',
    'Problemas estruturais nas instalações.',
    (SELECT id FROM setor WHERE nome = 'Manutenção'),
    TRUE
),
(
    'Documentação',
    'Solicitações de documentos administrativos.',
    (SELECT id FROM setor WHERE nome = 'Administração'),
    TRUE
);

-- ==========================================
-- USUÁRIOS
-- Senha de todos: 12345678
-- ==========================================

INSERT INTO usuario (
    nome,
    email_institucional,
    registro_funcionario,
    senha_hash,
    role_id,
    ativo,
    setor_id
)
VALUES
(
    'João Solicitante',
    'solicitante@teste.com',
    '1001',
    crypt('12345678', gen_salt('bf')),
    (SELECT id FROM role WHERE nome = 'SOLICITANTE'),
    TRUE,
    (SELECT id FROM setor WHERE nome = 'Administração')
),
(
    'Pedro Técnico',
    'tecnico@teste.com',
    '1002',
    crypt('12345678', gen_salt('bf')),
    (SELECT id FROM role WHERE nome = 'TECNICO'),
    TRUE,
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação')
),
(
    'Carlos Gestor',
    'gestor@teste.com',
    '1003',
    crypt('12345678', gen_salt('bf')),
    (SELECT id FROM role WHERE nome = 'GESTOR'),
    TRUE,
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação')
),
(
    'Ana Administradora',
    'admin@teste.com',
    '1004',
    crypt('12345678', gen_salt('bf')),
    (SELECT id FROM role WHERE nome = 'ADMIN'),
    TRUE,
    (SELECT id FROM setor WHERE nome = 'Tecnologia da Informação')
),
(
    'Mariana Solicitante',
    'mariana@teste.com',
    '1005',
    crypt('12345678', gen_salt('bf')),
    (SELECT id FROM role WHERE nome = 'SOLICITANTE'),
    TRUE,
    (SELECT id FROM setor WHERE nome = 'Recursos Humanos')
);

-- ==========================================
-- CHAMADOS
-- ==========================================

INSERT INTO chamado (
    titulo,
    descricao,
    prioridade,
    status,
    solicitante_id,
    tecnico_responsavel_id,
    categoria_id
)
VALUES
(
    'Computador não liga',
    'Computador da sala administrativa não está iniciando.',
    'ALTA',
    'ABERTO',
    (SELECT id FROM usuario WHERE email_institucional = 'solicitante@teste.com'),
    NULL,
    (SELECT id FROM categoria WHERE nome = 'Suporte Técnico')
),
(
    'Internet indisponível',
    'Setor está sem acesso à internet.',
    'ALTA',
    'EM_ATENDIMENTO',
    (SELECT id FROM usuario WHERE email_institucional = 'mariana@teste.com'),
    (SELECT id FROM usuario WHERE email_institucional = 'tecnico@teste.com'),
    (SELECT id FROM categoria WHERE nome = 'Infraestrutura')
),
(
    'Erro no sistema institucional',
    'Sistema apresenta erro ao realizar login.',
    'MEDIA',
    'ABERTO',
    (SELECT id FROM usuario WHERE email_institucional = 'solicitante@teste.com'),
    NULL,
    (SELECT id FROM categoria WHERE nome = 'Sistemas')
),
(
    'Problema na folha de pagamento',
    'Funcionário identificou divergência no pagamento.',
    'MEDIA',
    'EM_ATENDIMENTO',
    (SELECT id FROM usuario WHERE email_institucional = 'mariana@teste.com'),
    (SELECT id FROM usuario WHERE email_institucional = 'tecnico@teste.com'),
    (SELECT id FROM categoria WHERE nome = 'Folha de Pagamento')
),
(
    'Solicitação de manutenção elétrica',
    'Lâmpadas da sala administrativa não estão funcionando.',
    'BAIXA',
    'ABERTO',
    (SELECT id FROM usuario WHERE email_institucional = 'solicitante@teste.com'),
    NULL,
    (SELECT id FROM categoria WHERE nome = 'Manutenção Elétrica')
);