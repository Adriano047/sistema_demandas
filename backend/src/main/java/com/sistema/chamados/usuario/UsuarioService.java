
package com.sistema.chamados.usuario;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.categoria.Categoria;
import com.sistema.chamados.categoria.CategoriaRepository;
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

    private final UsuarioRepository usuarioRepository;
    private final SetorRepository setorRepository;
    private final CategoriaRepository categoriaRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    
    public UsuarioResponse create(UsuarioRequest request) {

        if (usuarioRepository.existsByEmailInstitucional(request.emailInstitucional())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail institucional já cadastrado.");
        }

        Setor setor = setorRepository.findById(request.setorId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Setor não encontrado."));

        Usuario usuario = new Usuario();

        usuario.setNome(request.nome());
        usuario.setEmailInstitucional(request.emailInstitucional());
        usuario.setRegistroFuncionario(request.registroFuncionario());
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        usuario.setSetor(setor);
        Role role = roleRepository.findByNome("SOLICITANTE")
                .orElseThrow(() -> new RuntimeException("Role SOLICITANTE não encontrada"));

        usuario.setRole(role);
        usuario.setAtivo(true);
        Usuario salvo = usuarioRepository.save(usuario);

        return converterParaResponse(salvo);
    }

    @Transactional(readOnly = true)
    public Page<UsuarioResponse> findAll(
            String nome,
            Long setorId,
            NivelAcesso nivelAcesso,
            Pageable pageable) {
        return usuarioRepository.buscarComFiltros(
                nome, setorId, nivelAcesso, pageable).map(this::converterParaResponse);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse findById(Long id) {
        return converterParaResponse(buscarUsuario(id));
    }

    public UsuarioResponse update(Long id, UsuarioRequest request) {

        Usuario usuario = buscarUsuario(id);
        

        Setor setor = setorRepository.findById(request.setorId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Setor não encontrado."));

        Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Categoria não encontrada."));

        usuario.setNome(request.nome());
        usuario.setEmailInstitucional(request.emailInstitucional());
        usuario.setRegistroFuncionario(request.registroFuncionario());
        usuario.setSetor(setor);
        usuario.setCategoria(categoria);
        Usuario atualizado = usuarioRepository.save(usuario);

        return converterParaResponse(atualizado);
    }

    public void delete(Long id) {
        Usuario usuario = buscarUsuario(id);
        usuarioRepository.delete(usuario);
    }

    private Usuario buscarUsuario(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado com ID: " + id));
    }

    private UsuarioResponse converterParaResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmailInstitucional(),
                usuario.getRegistroFuncionario(),
                usuario.getRole(),
                usuario.getAtivo(),
                usuario.getCategoria() != null ? usuario.getCategoria().getId() : null,
                usuario.getSetor().getId(),
                usuario.getSetor().getNome(),
                usuario.getGestor() != null ? usuario.getGestor().getId() : null,
                usuario.getGestor() != null ? usuario.getGestor().getNome() : null);
    }
}
