package com.sistema.chamados.comentario.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * @param chamadoId obrigatório ao criar; ignorado na edição (o comentário não muda de chamado).
 */
public record ComentarioRequest(
    @NotBlank(message = "O conteúdo do comentário é obrigatório")
    String conteudo,

    Long chamadoId
) {}
