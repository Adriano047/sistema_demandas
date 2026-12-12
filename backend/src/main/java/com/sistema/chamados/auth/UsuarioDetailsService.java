package com.sistema.chamados.auth;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

/**
 * Liga o Spring Security à tabela {@code usuario}.
 *
 * <p>O login é o e-mail institucional. A role do banco (ex.: ADMIN) vira a
 * authority {@code ROLE_ADMIN}, que é o formato esperado por
 * {@code hasRole('ADMIN')}. Usuários inativos não conseguem autenticar.
 */
@Service
@RequiredArgsConstructor
public class UsuarioDetailsService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String email) {
        Usuario usuario = usuarioRepository.findByEmailInstitucional(email)
            .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado."));

        return User.withUsername(usuario.getEmailInstitucional())
            .password(usuario.getSenhaHash())
            .roles(usuario.getRole().getNome())
            .disabled(!Boolean.TRUE.equals(usuario.getAtivo()))
            .build();
    }
}
