package com.sistema.chamados.auth;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

/**
 * Fornece o usuário logado aos services.
 *
 * <p>Use sempre este componente para saber "quem está fazendo a ação", em vez de
 * aceitar IDs de usuário vindos do corpo da requisição (o que permitiria se
 * passar por outra pessoa).
 */
@Component
@RequiredArgsConstructor
public class UsuarioAutenticado {

    private final UsuarioRepository usuarioRepository;

    public Usuario get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não autenticado.");
        }

        return usuarioRepository.findByEmailInstitucional(auth.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Usuário não autenticado."));
    }
}
