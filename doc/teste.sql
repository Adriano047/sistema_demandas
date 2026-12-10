
-- 1. Criar setor
INSERT INTO setor (nome, descricao)
VALUES ('Tecnologia', 'Setor de TI');

-- 2. Criar usuário
INSERT INTO usuario (nome, emailInstitucional, senhaHash, setor_id)
VALUES (
    'Joao Silva',
    'joao@email.com',
    'senha_hash',
    1
);

-- 3. Associar perfil ao usuário
INSERT INTO usuario_perfil (usuario_id, perfil)
VALUES (1, 'SOLICITANTE');

-- 4. Criar categoria
INSERT INTO categoria (nome, descricao, setor_id)
VALUES ('Hardware', 'Problemas de equipamentos', 1);

-- 5. Criar chamado
INSERT INTO chamado (
    titulo,
    descricao,
    solicitante_id,
    categoria_id
)
VALUES (
    'Computador não liga',
    'O equipamento não inicia.',
    1,
    1
);

-- 6. Testar integridade referencial:
-- Deve gerar erro, pois o usuário 999 não existe.

INSERT INTO chamado (
    titulo,
    descricao,
    solicitante_id,
    categoria_id
)
VALUES (
    'Teste de FK',
    'Teste de relacionamento inválido.',
    999,
    1
);
