
package com.sistema.chamados.usuario.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UsuarioRequest(
    @NotBlank String nome,
    @NotBlank @Email String emailInstitucional,
    @NotBlank String registroFuncionario,
    @NotBlank String senha,
    @NotNull Long setorId,
    @NotNull Long categoriaId,
    Long gestorId
) {}
