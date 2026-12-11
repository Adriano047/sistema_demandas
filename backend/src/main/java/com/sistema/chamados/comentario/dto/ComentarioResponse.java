package com.sistema.chamados.comentario.dto;

import java.time.LocalDateTime;

public record ComentarioResponse(
    Long id,
    String conteudo,
    LocalDateTime dataHoraCriacao,
    Long usuarioId,
    String nomeUsuario,
    Long chamadoId
){ }
