-- TESTE 1: CONCLUSAO DE CHAMADO (COMMIT)

BEGIN;

UPDATE chamado
SET status = 'CONCLUIDO',
    data_fechamento = CURRENT_TIMESTAMP,
    ultima_atualizacao = CURRENT_TIMESTAMP
WHERE id = 1;

-- Confere a alteracao antes da confirmacao
SELECT id, status, data_fechamento
FROM chamado
WHERE id = 1;

COMMIT;

-- TESTE 2: ATRIBUICAO DE TECNICO (COMMIT)

BEGIN;

UPDATE chamado
SET tecnico_responsavel_id = (
    SELECT id FROM usuario
    WHERE nivel_acesso = 'TECNICO'
    LIMIT 1
),
ultima_atualizacao = CURRENT_TIMESTAMP
WHERE id = 2;

-- Confere o tecnico atribuido
SELECT
    c.id,
    c.status,
    u.nome AS tecnico_responsavel
FROM chamado c
LEFT JOIN usuario u
    ON c.tecnico_responsavel_id = u.id
WHERE c.id = 2;

COMMIT;

-- TESTE 3: CANCELAMENTO DE CHAMADO (ROLLBACK)

BEGIN;

UPDATE chamado
SET status = 'CANCELADO',
    ultima_atualizacao = CURRENT_TIMESTAMP
WHERE id = 3;

-- Verifica a alteracao temporaria
SELECT id, status
FROM chamado
WHERE id = 3;

-- Desfaz a operacao
ROLLBACK;

-- Verifica se o status original foi preservado
SELECT id, status
FROM chamado
WHERE id = 3;

-- TESTE 4: OPERACAO COM FALHA (ROLLBACK)

BEGIN;

-- Tenta atribuir um tecnico inexistente.
-- A chave estrangeira deve impedir a operacao.

UPDATE chamado
SET tecnico_responsavel_id = -999
WHERE id = 4;

-- Se ocorrer erro, a transacao fica abortada.
ROLLBACK;

-- Confere se o registro permaneceu inalterado
SELECT id, tecnico_responsavel_id
FROM chamado
WHERE id = 4;
