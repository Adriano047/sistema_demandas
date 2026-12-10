CREATE TABLE usuarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    papel VARCHAR(20) NOT NULL,

    CONSTRAINT chk_papel
    CHECK (papel IN (
        'ADMINISTRADOR',
        'GESTOR',
        'TECNICO',
        'SOLICITANTE'
    ))
);