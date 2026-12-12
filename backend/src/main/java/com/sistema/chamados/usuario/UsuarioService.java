
package com.sistema.chamados.usuario;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.role.Role;
import com.sistema.chamados.role.RoleRepository;
import com.sistema.chamados.setor.Setor;
import com.sistema.chamados.setor.SetorRepository;
import com.sistema.chamados.usuario.dto.UsuarioRequest;
import com.sistema.chamados.usuario.dto.UsuarioResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private static final String ROLE_PADRAO = "SOLICITANTE";

    private final UsuarioRepository usuarioRepository;
    private final SetorRepository setorRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    /** Cadastra um usuário. Sem role informada, o usuário é criado como SOLICITANTE. */
    public UsuarioResponse create(UsuarioRequest request) {

        if (request.senha() == null || request.senha().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha é obrigatória.");
        }
        if (usuarioRepository.existsByEmailInstitucional(request.emailInstitucional())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail institucional já cadastrado.");
        }
        if (usuarioRepository.existsByRegistroFuncionario(request.registroFuncionario())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registro de funcionário já cadastrado.");
        }

        Usuario usuario = new Usuario();
        preencherDados(usuario, request);
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        usuario.setRole(buscarRole(request.role() != null ? request.role() : ROLE_PADRAO));
        usuario.setAtivo(true);

        return converterParaResponse(usuarioRepository.save(usuario));
    }

    @Transactional(readOnly = true)
    public Page<UsuarioResponse> findAll(String nome, Long setorId, String role, Pageable pageable) {
        // "" em vez de null: ver comentário em UsuarioRepository.buscarComFiltros
        String filtroNome = nome == null ? "" : nome;
        return usuarioRepository.buscarComFiltros(filtroNome, setorId, role, pageable)
            .map(this::converterParaResponse);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse findById(Long id) {
        return converterParaResponse(buscarUsuario(id));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse findByEmail(String email) {
        return usuarioRepository.findByEmailInstitucional(email)
            .map(this::converterParaResponse)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
    }

    /**
     * Atualiza os dados do usuário. Senha e role só são alteradas quando
     * informadas; caso contrário, os valores atuais são mantidos.
     */
    public UsuarioResponse update(Long id, UsuarioRequest request) {

        Usuario usuario = buscarUsuario(id);

        if (!usuario.getEmailInstitucional().equals(request.emailInstitucional())
                && usuarioRepository.existsByEmailInstitucional(request.emailInstitucional())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail institucional já cadastrado.");
        }
        if (!usuario.getRegistroFuncionario().equals(request.registroFuncionario())
                && usuarioRepository.existsByRegistroFuncionario(request.registroFuncionario())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registro de funcionário já cadastrado.");
        }

        preencherDados(usuario, request);

        if (request.senha() != null && !request.senha().isBlank()) {
            usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        }
        if (request.role() != null) {
            usuario.setRole(buscarRole(request.role()));
        }

        return converterParaResponse(usuarioRepository.save(usuario));
    }

    /**
     * Exclusão lógica: o usuário fica inativo e perde o acesso ao sistema,
     * mas o histórico de chamados e comentários é preservado.
     */
    public void desativar(Long id) {
        Usuario usuario = buscarUsuario(id);
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);
    }

    /** Desfaz a desativação: o usuário volta a conseguir autenticar. */
    public UsuarioResponse reativar(Long id) {
        Usuario usuario = buscarUsuario(id);
        usuario.setAtivo(true);
        return converterParaResponse(usuarioRepository.save(usuario));
    }

    /** Campos comuns ao cadastro e à atualização. */
    private void preencherDados(Usuario usuario, UsuarioRequest request) {
        Setor setor = setorRepository.findById(request.setorId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Setor não encontrado."));

        usuario.setNome(request.nome());
        usuario.setEmailInstitucional(request.emailInstitucional());
        usuario.setRegistroFuncionario(request.registroFuncionario());
        usuario.setSetor(setor);
        usuario.setGestor(request.gestorId() != null ? buscarUsuario(request.gestorId()) : null);
    }

    private Role buscarRole(String nome) {
        return roleRepository.findByNome(nome.toUpperCase())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Role inválida. Use SOLICITANTE, TECNICO, GESTOR ou ADMIN."));
    }

    private Usuario buscarUsuario(Long id) {
        return usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Usuário não encontrado com ID: " + id));
    }

    private UsuarioResponse converterParaResponse(Usuario usuario) {
        return new UsuarioResponse(
            usuario.getId(),
            usuario.getNome(),
            usuario.getEmailInstitucional(),
            usuario.getRegistroFuncionario(),
            usuario.getRole().getNome(),
            usuario.getAtivo(),
            usuario.getSetor().getId(),
            usuario.getSetor().getNome(),
            usuario.getGestor() != null ? usuario.getGestor().getId() : null,
            usuario.getGestor() != null ? usuario.getGestor().getNome() : null);
    }
}
