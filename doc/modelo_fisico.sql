
CREATE DATABASE plataforma_chamados;

-- Execute os comandos seguintes conectado ao banco
-- plataforma_chamados.

CREATE TABLE setor (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE usuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultimo_acesso TIMESTAMP,
    setor_id BIGINT NOT NULL,

    CONSTRAINT fk_usuario_setor
        FOREIGN KEY (setor_id)
        REFERENCES setor(id)
);

CREATE TABLE usuario_perfil (
    usuario_id BIGINT NOT NULL,
    perfil VARCHAR(30) NOT NULL,

    PRIMARY KEY (usuario_id, perfil),

    CONSTRAINT fk_perfil_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuario(id),

    CONSTRAINT chk_perfil
        CHECK (perfil IN (
            'ADMINISTRADOR',
            'GESTOR',
            'TECNICO',
            'SOLICITANTE'
        ))
);

CREATE TABLE categoria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    setor_id BIGINT NOT NULL,

    CONSTRAINT fk_categoria_setor
        FOREIGN KEY (setor_id)
        REFERENCES setor(id),

    CONSTRAINT uk_categoria_setor
        UNIQUE (nome, setor_id)
);

CREATE TABLE chamado (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    prioridade VARCHAR(20) NOT NULL DEFAULT 'MEDIA',
    status VARCHAR(30) NOT NULL DEFAULT 'ABERTO',
    data_abertura TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP,
    data_conclusao TIMESTAMP,
    observacao_gestor TEXT,
    resolucao TEXT,

    solicitante_id BIGINT NOT NULL,
    responsavel_id BIGINT,
    categoria_id BIGINT NOT NULL,

    CONSTRAINT fk_chamado_solicitante
        FOREIGN KEY (solicitante_id)
        REFERENCES usuario(id),

    CONSTRAINT fk_chamado_responsavel
        FOREIGN KEY (responsavel_id)
        REFERENCES usuario(id),

    CONSTRAINT fk_chamado_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categoria(id),

    CONSTRAINT chk_prioridade
        CHECK (prioridade IN (
            'BAIXA', 'MEDIA', 'ALTA', 'URGENTE'
        )),

    CONSTRAINT chk_status
        CHECK (status IN (
            'ABERTO',
            'EM_ANALISE',
            'PENDENTE',
            'ATRIBUIDO',
            'EM_ATENDIMENTO',
            'AGUARDANDO_GESTOR',
            'RESOLVIDO',
            'ENCERRADO_SEM_SOLUCAO',
            'CANCELADO'
        ))
);

CREATE TABLE comentario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    mensagem TEXT NOT NULL,
    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    chamado_id BIGINT NOT NULL,
    usuario_id BIGINT NOT NULL,

    CONSTRAINT fk_comentario_chamado
        FOREIGN KEY (chamado_id)
        REFERENCES chamado(id),

    CONSTRAINT fk_comentario_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuario(id)
);

CREATE TABLE historico_chamado (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo VARCHAR(40) NOT NULL,
    descricao TEXT NOT NULL,
    data_evento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    chamado_id BIGINT NOT NULL,
    usuario_id BIGINT NOT NULL,

    CONSTRAINT fk_historico_chamado
        FOREIGN KEY (chamado_id)
        REFERENCES chamado(id),

    CONSTRAINT fk_historico_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuario(id),

    CONSTRAINT chk_tipo_historico
        CHECK (tipo IN (
            'CRIACAO',
            'ATUALIZACAO_STATUS',
            'SOLICITACAO_INFORMACAO',
            'REENCAMINHAMENTO',
            'ALTERACAO_PRIORIDADE',
            'ATRIBUICAO_RESPONSAVEL',
            'ADICAO_COMENTARIO',
            'FECHAMENTO'
        ))
);
