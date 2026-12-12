
package com.sistema.chamados.usuario.dto;

public record UsuarioResponse(
    Long id,
    String nome,
    String emailInstitucional,
    String registroFuncionario,
    String role,
    Boolean ativo,
    Long setorId,
    String setorNome,
    Long gestorId,
    String gestorNome
) {}
