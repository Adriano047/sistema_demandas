
package com.sistema.chamados.chamado;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.chamado.dto.request.ChamadoRequest;
import com.sistema.chamados.chamado.dto.ChamadoResponse;
import com.sistema.chamados.chamado.dto.request.SolucaoRequest;
import com.sistema.chamados.chamado.dto.request.TriagemRequest;
import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ChamadoService {

    private final ChamadoRepository chamadoRepository;
    private final UsuarioRepository usuarioRepository;

    // Abertura do chamado pelo solicitante
    public ChamadoResponse criar(ChamadoRequest request) {

        Usuario solicitante = usuarioRepository.findById(request.solicitanteId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Solicitante não encontrado."
            ));

        Chamado chamado = new Chamado();

        chamado.setTitulo(request.titulo());
        chamado.setDescricao(request.descricao());
        chamado.setSolicitante(solicitante);

        LocalDate hoje = LocalDate.now();

        chamado.setDataAbertura(hoje);
        chamado.setUltimaAtualizacao(hoje);

        Chamado salvo = chamadoRepository.save(chamado);

        return converterParaResponse(salvo);
    }

    // Busca um chamado pelo ID
    @Transactional(readOnly = true)
    public ChamadoResponse buscarPorId(Long id) {

        Chamado chamado = buscarEntidade(id);

        return converterParaResponse(chamado);
    }

    // Lista todos os chamados
    @Transactional(readOnly = true)
    public List<ChamadoResponse> listarTodos() {

        return chamadoRepository.findAll()
            .stream()
            .map(this::converterParaResponse)
            .toList();
    }

    // Atualização dos dados básicos do chamado
    public ChamadoResponse atualizar(
        Long id,
        ChamadoRequest request
    ) {

        Chamado chamado = buscarEntidade(id);

        chamado.setTitulo(request.titulo());
        chamado.setDescricao(request.descricao());
        chamado.setUltimaAtualizacao(LocalDate.now());

        Chamado atualizado = chamadoRepository.save(chamado);

        return converterParaResponse(atualizado);
    }

    // Triagem realizada pelo gestor
    public ChamadoResponse realizarTriagem(
        Long id,
        TriagemRequest request
    ) {

        Chamado chamado = buscarEntidade(id);

        Usuario responsavel = usuarioRepository.findById(request.responsavelId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Responsável não encontrado."
            ));

        chamado.setPrioridade(request.prioridade());
        chamado.setResponsavel(responsavel);
        chamado.setUltimaAtualizacao(LocalDate.now());

        Chamado atualizado = chamadoRepository.save(chamado);

        return converterParaResponse(atualizado);
    }

    // Registro da solução pelo técnico
    public ChamadoResponse registrarSolucao(
        Long id,
        SolucaoRequest request
    ) {

        Chamado chamado = buscarEntidade(id);

        chamado.setSolucao(request.solucao());
        chamado.setUltimaAtualizacao(LocalDate.now());

        Chamado atualizado = chamadoRepository.save(chamado);

        return converterParaResponse(atualizado);
    }

    // Busca a entidade ou retorna erro 404
    private Chamado buscarEntidade(Long id) {

        return chamadoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Chamado não encontrado com ID: " + id
            ));
    }

    // Converte entidade para DTO de resposta
    private ChamadoResponse converterParaResponse(Chamado chamado) {

        return new ChamadoResponse(
            chamado.getId(),
            chamado.getTitulo(),
            chamado.getDescricao(),
            chamado.getPrioridade(),
            chamado.getStatus(),
            chamado.getDataAbertura(),
            chamado.getUltimaAtualizacao(),
            chamado.getDataFechamento(),
            chamado.getSolicitante().getId(),
            chamado.getResponsavel() != null
                ? chamado.getResponsavel().getId()
                : null,
            chamado.getSolucao()
        );
    }
}
