
package com.sistema.chamados.comentario;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.chamado.Chamado;
import com.sistema.chamados.chamado.ChamadoRepository;
import com.sistema.chamados.comentario.dto.ComentarioRequest;
import com.sistema.chamados.comentario.dto.ComentarioResponse;
import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ComentarioService {

    private final ComentarioRepository comentarioRepository;
    private final UsuarioRepository usuarioRepository;
    private final ChamadoRepository chamadoRepository;

    // Cria um comentário
    public ComentarioResponse criar(
        ComentarioRequest request,
        Long usuarioId,
        Long chamadoId
    ) {

        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Usuário não encontrado"
            ));

        Chamado chamado = chamadoRepository.findById(chamadoId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Chamado não encontrado"
            ));

        Comentario comentario = new Comentario();

        comentario.setConteudo(request.conteudo());
        comentario.setDataHoraCriacao(LocalDateTime.now());
        comentario.setUsuario(usuario);
        comentario.setChamado(chamado);

        Comentario salvo = comentarioRepository.save(comentario);

        return converterParaResponse(salvo);
    }

    // Busca um comentário pelo ID
    @Transactional(readOnly = true)
    public ComentarioResponse buscarPorId(Long id) {

        Comentario comentario = buscarEntidade(id);

        return converterParaResponse(comentario);
    }

    // Lista todos os comentários
    @Transactional(readOnly = true)
    public List<ComentarioResponse> listarTodos() {

        return comentarioRepository.findAll()
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }

    // Atualiza o conteúdo de um comentário
    public ComentarioResponse atualizar(
        Long id,
        ComentarioRequest request
    ) {

        Comentario comentario = buscarEntidade(id);

        comentario.setConteudo(request.conteudo());

        Comentario atualizado = comentarioRepository.save(comentario);

        return converterParaResponse(atualizado);
    }

    // Busca a entidade ou retorna erro 404
    private Comentario buscarEntidade(Long id) {

        return comentarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Comentário não encontrado com ID: " + id
            ));
    }
    public void deletar(Long id) {
        Comentario comentario = buscarEntidade(id);
        comentarioRepository.delete(comentario);
    }
    // Converte entidade para DTO de resposta
    private ComentarioResponse converterParaResponse(
        Comentario comentario
    ) {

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
