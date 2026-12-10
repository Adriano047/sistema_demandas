
package com.sistema.chamados.usuario.dto;

import com.sistema.chamados.usuario.NivelAcesso;

public record UsuarioResponse(
    Long id,
    String nome,
    String emailInstitucional,
    String registroFuncionario,
    NivelAcesso nivelAcesso,
    Long setorId,
    String setorNome,
    Long gestorId,
    String gestorNome
) {}
