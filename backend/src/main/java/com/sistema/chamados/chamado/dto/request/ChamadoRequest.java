package com.sistema.chamados.chamado.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Abertura/edição de chamado. Não há campo de solicitante: ele é sempre o
 * usuário autenticado. O limite de 255 caracteres reflete a coluna do banco.
 */
public record ChamadoRequest(
    @NotBlank @Size(max = 255) String titulo,
    @NotBlank @Size(max = 255) String descricao,
    @NotNull Long categoriaId
) {}
