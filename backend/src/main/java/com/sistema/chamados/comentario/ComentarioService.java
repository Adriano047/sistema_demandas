
package com.sistema.chamados.comentario;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.auth.UsuarioAutenticado;
import com.sistema.chamados.chamado.ChamadoService;
import com.sistema.chamados.comentario.dto.ComentarioRequest;
import com.sistema.chamados.comentario.dto.ComentarioResponse;
import com.sistema.chamados.role.Roles;
import com.sistema.chamados.usuario.Usuario;

import lombok.RequiredArgsConstructor;

/**
 * Comentários herdam o acesso do chamado: quem pode ver o chamado pode ler e
 * comentar. Editar e excluir é permitido apenas ao autor ou ao ADMIN.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class ComentarioService {

    private final ComentarioRepository comentarioRepository;
    private final ChamadoService chamadoService;
    private final UsuarioAutenticado usuarioAutenticado;

    /** Cria um comentário no chamado em nome do usuário autenticado. */
    public ComentarioResponse criar(ComentarioRequest request) {
        if (request.chamadoId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O ID do chamado é obrigatório.");
        }

        Comentario comentario = new Comentario();
        comentario.setConteudo(request.conteudo());
        comentario.setDataHoraCriacao(LocalDateTime.now());
        comentario.setUsuario(usuarioAutenticado.get());
        comentario.setChamado(chamadoService.buscarComAcesso(request.chamadoId()));

        return converterParaResponse(comentarioRepository.save(comentario));
    }

    @Transactional(readOnly = true)
    public ComentarioResponse buscarPorId(Long id) {
        return converterParaResponse(buscarComAcesso(id));
    }

    /** Comentários de um chamado, em ordem cronológica. */
    @Transactional(readOnly = true)
    public List<ComentarioResponse> listarPorChamado(Long chamadoId) {
        chamadoService.buscarComAcesso(chamadoId);
        return comentarioRepository.findByChamadoIdOrderByDataHoraCriacaoAsc(chamadoId)
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }

    /** Todos os comentários do sistema (o controller restringe ao ADMIN). */
    @Transactional(readOnly = true)
    public List<ComentarioResponse> listarTodos() {
        return comentarioRepository.findAll()
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }

    public ComentarioResponse atualizar(Long id, ComentarioRequest request) {
        Comentario comentario = buscarComoAutor(id);
        comentario.setConteudo(request.conteudo());
        return converterParaResponse(comentarioRepository.save(comentario));
    }

    public void deletar(Long id) {
        comentarioRepository.delete(buscarComoAutor(id));
    }

    /** Busca o comentário verificando se o usuário pode ver o chamado dele. */
    private Comentario buscarComAcesso(Long id) {
        Comentario comentario = comentarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Comentário não encontrado com ID: " + id));

        chamadoService.buscarComAcesso(comentario.getChamado().getId());
        return comentario;
    }

    /** Como {@link #buscarComAcesso}, mas exige que o usuário seja o autor ou ADMIN. */
    private Comentario buscarComoAutor(Long id) {
        Comentario comentario = buscarComAcesso(id);
        Usuario usuario = usuarioAutenticado.get();

        if (!usuario.possuiRole(Roles.ADMIN) && !comentario.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Apenas o autor pode alterar ou excluir o comentário.");
        }
        return comentario;
    }

    private ComentarioResponse converterParaResponse(Comentario comentario) {
        return new ComentarioResponse(
            comentario.getId(),
            comentario.getConteudo(),
            comentario.getDataHoraCriacao(),
            comentario.getUsuario().getId(),
            comentario.getUsuario().getNome(),
            comentario.getChamado().getId()
        );
    }
}
