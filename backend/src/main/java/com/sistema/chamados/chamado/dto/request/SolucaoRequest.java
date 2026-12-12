package com.sistema.chamados.chamado.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SolucaoRequest(
    @NotBlank @Size(max = 255) String solucao
) {}
