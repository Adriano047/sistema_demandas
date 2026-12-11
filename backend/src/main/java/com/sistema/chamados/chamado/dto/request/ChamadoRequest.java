package com.sistema.chamados.chamado.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ChamadoRequest(
    @NotBlank String titulo,
    @NotBlank String descricao,
    @NotNull Long solicitanteId
) 
{ }
