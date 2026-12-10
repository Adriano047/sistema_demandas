package com.sistema.chamados.chamado.dto.request;

import jakarta.validation.constraints.NotBlank;

public record SolucaoRequest(
    @NotBlank String solucao
) {}
