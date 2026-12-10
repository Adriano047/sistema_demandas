package com.sistema.chamados.chamado.dto.request;

import com.sistema.chamados.chamado.enums.Prioridade;

import jakarta.validation.constraints.NotNull;

public record TriagemRequest(
    @NotNull Prioridade prioridade,
    @NotNull Long responsavelId
) {}
