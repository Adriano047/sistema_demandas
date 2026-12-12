package com.sistema.chamados.categoria;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** @param ativo opcional; se omitido, a categoria fica ativa. */
public record CategoriaRequest(
    @NotBlank String nome,
    @NotBlank String descricao,
    @NotNull Long setorId,
    Boolean ativo
) {}
