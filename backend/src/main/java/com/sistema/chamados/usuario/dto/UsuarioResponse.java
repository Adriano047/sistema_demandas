
package com.sistema.chamados.usuario.dto;

import com.sistema.chamados.role.Role;

public record UsuarioResponse(
    Long id,
    String nome,
    String emailInstitucional,
    String registroFuncionario,
    Role role,
    Long setorId,
    String setorNome,
    Long gestorId,
    String gestorNome
) {}
