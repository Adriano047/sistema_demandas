-- Índice para pesquisa de usuários por e-mail
CREATE INDEX idx_usuario_email
ON usuario(email_institucional);

-- Índice composto para consultas de chamados por status e data
CREATE INDEX idx_chamado_status_data
ON chamado(status, data_abertura);

-- Usuário administrador
CREATE ROLE admin_db
WITH LOGIN PASSWORD 'senha_admin';

-- Usuário analista
CREATE ROLE analista_db
WITH LOGIN PASSWORD 'senha_analista';

-- Administrador: leitura, escrita e exclusão
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public
TO admin_db;

-- Analista: somente leitura
GRANT SELECT ON ALL TABLES IN SCHEMA public
TO analista_db;

SET ROLE analista_db;

DELETE FROM setor WHERE id = 1;
RESET ROLE;