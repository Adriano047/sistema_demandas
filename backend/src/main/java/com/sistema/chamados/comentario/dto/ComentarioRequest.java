package com.sistema.chamados.comentario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ComentarioRequest(
    @NotBlank(message = "O conteúdo do comentário é obrigatório")
    String conteudo,

    @NotNull(message = "O ID do chamado é obrigatório")
    Long chamadoId

) 
{ }
