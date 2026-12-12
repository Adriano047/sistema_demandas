package com.sistema.chamados.auth;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sistema.chamados.usuario.UsuarioService;
import com.sistema.chamados.usuario.dto.UsuarioResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioService usuarioService;
    private final UsuarioAutenticado usuarioAutenticado;

    /**
     * Valida e-mail e senha e devolve os dados do usuário (incluindo a role),
     * para o frontend montar o menu. Não cria sessão nem token: depois do login,
     * o frontend envia as mesmas credenciais via HTTP Basic em cada requisição.
     * Credenciais inválidas ou usuário inativo resultam em 401.
     */
    @PostMapping("/login")
    public UsuarioResponse login(@Valid @RequestBody LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email(), request.senha()));

        return usuarioService.findByEmail(request.email());
    }

    /** Dados do usuário dono das credenciais enviadas. */
    @GetMapping("/me")
    public UsuarioResponse me() {
        return usuarioService.findById(usuarioAutenticado.get().getId());
    }
}
