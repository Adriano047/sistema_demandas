package com.sistema.chamados.chamado.dto.request;

import com.sistema.chamados.chamado.enums.Status;

import jakarta.validation.constraints.NotNull;

public record StatusRequest(
    @NotNull Status status
) {}
