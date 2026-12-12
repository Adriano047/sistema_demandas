
package com.sistema.chamados.usuario.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Dados de cadastro e atualização de usuário.
 *
 * @param senha obrigatória no cadastro; na atualização, se vier vazia a senha atual é mantida.
 * @param role  SOLICITANTE, TECNICO, GESTOR ou ADMIN. Se omitida no cadastro, assume SOLICITANTE.
 */
public record UsuarioRequest(
    @NotBlank String nome,
    @NotBlank @Email String emailInstitucional,
    @NotBlank String registroFuncionario,
    @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres") String senha,
    @NotNull Long setorId,
    String role,
    Long gestorId
) {}
