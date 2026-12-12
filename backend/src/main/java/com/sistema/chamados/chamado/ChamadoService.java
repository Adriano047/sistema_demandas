
package com.sistema.chamados.chamado;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.auth.UsuarioAutenticado;
import com.sistema.chamados.categoria.Categoria;
import com.sistema.chamados.categoria.CategoriaService;
import com.sistema.chamados.chamado.dto.ChamadoResponse;
import com.sistema.chamados.chamado.dto.request.ChamadoRequest;
import com.sistema.chamados.chamado.dto.request.SolucaoRequest;
import com.sistema.chamados.chamado.dto.request.StatusRequest;
import com.sistema.chamados.chamado.dto.request.TriagemRequest;
import com.sistema.chamados.chamado.enums.Status;
import com.sistema.chamados.role.Roles;
import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

/**
 * Regras de negócio e de acesso dos chamados.
 *
 * <p>Quem pode ver um chamado (ver {@link #podeVisualizar}):
 * <ul>
 *   <li>ADMIN: todos;</li>
 *   <li>GESTOR: os de categorias do seu setor (a "equipe");</li>
 *   <li>TECNICO: os atribuídos a ele;</li>
 *   <li>qualquer usuário: os que ele mesmo abriu.</li>
 * </ul>
 * O {@code @PreAuthorize} do controller filtra por role; aqui ficam as regras
 * que dependem de qual chamado está sendo acessado.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class ChamadoService {

    /** Status que encerram o atendimento e preenchem a data de fechamento. */
    private static final Set<Status> STATUS_FINAIS =
        Set.of(Status.RESOLVIDO, Status.SEM_SOLUCAO, Status.FECHADO);

    /** Status que o técnico pode definir; os demais são exclusivos de GESTOR/ADMIN. */
    private static final Set<Status> STATUS_DO_TECNICO = Set.of(
        Status.EM_ANDAMENTO, Status.PENDENTE, Status.AGUARDANDO_GESTOR,
        Status.RESOLVIDO, Status.SEM_SOLUCAO);

    private final ChamadoRepository chamadoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaService categoriaService;
    private final UsuarioAutenticado usuarioAutenticado;

    /** Abre um chamado em nome do usuário autenticado (qualquer role). */
    public ChamadoResponse criar(ChamadoRequest request) {
        Chamado chamado = new Chamado();
        chamado.setTitulo(request.titulo());
        chamado.setDescricao(request.descricao());
        chamado.setCategoria(buscarCategoriaAtiva(request.categoriaId()));
        chamado.setSolicitante(usuarioAutenticado.get());

        LocalDate hoje = LocalDate.now();
        chamado.setDataAbertura(hoje);
        chamado.setUltimaAtualizacao(hoje);

        return converterParaResponse(chamadoRepository.save(chamado));
    }

    @Transactional(readOnly = true)
    public ChamadoResponse buscarPorId(Long id) {
        return converterParaResponse(buscarComAcesso(id));
    }

    /** Lista apenas os chamados que o usuário autenticado pode ver, do mais recente ao mais antigo. */
    @Transactional(readOnly = true)
    public List<ChamadoResponse> listar() {
        Usuario usuario = usuarioAutenticado.get();

        List<Chamado> chamados;
        if (usuario.possuiRole(Roles.ADMIN)) {
            chamados = chamadoRepository.findAllByOrderByIdDesc();
        } else if (usuario.possuiRole(Roles.GESTOR)) {
            chamados = chamadoRepository.buscarDoGestor(usuario.getSetor().getId(), usuario.getId());
        } else if (usuario.possuiRole(Roles.TECNICO)) {
            chamados = chamadoRepository.buscarDoTecnico(usuario.getId());
        } else {
            chamados = chamadoRepository.findBySolicitanteIdOrderByIdDesc(usuario.getId());
        }

        return chamados.stream().map(this::converterParaResponse).toList();
    }

    /**
     * Edita título, descrição e categoria. Permitido ao próprio solicitante
     * enquanto o chamado estiver ABERTO (antes da triagem), ou ao ADMIN.
     */
    public ChamadoResponse atualizar(Long id, ChamadoRequest request) {
        Chamado chamado = buscarComAcesso(id);
        Usuario usuario = usuarioAutenticado.get();

        if (!usuario.possuiRole(Roles.ADMIN)) {
            if (!chamado.getSolicitante().getId().equals(usuario.getId())) {
                throw proibido("Apenas o solicitante pode editar o chamado.");
            }
            if (chamado.getStatus() != Status.ABERTO) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "O chamado só pode ser editado enquanto estiver ABERTO.");
            }
        }

        chamado.setTitulo(request.titulo());
        chamado.setDescricao(request.descricao());
        chamado.setCategoria(buscarCategoriaAtiva(request.categoriaId()));
        chamado.setUltimaAtualizacao(LocalDate.now());

        return converterParaResponse(chamadoRepository.save(chamado));
    }

    /**
     * Triagem (GESTOR/ADMIN): define prioridade e técnico responsável e muda o
     * status para ATRIBUIDO. O responsável precisa ser um TECNICO ativo do mesmo
     * setor da categoria do chamado. Chamados encerrados não passam por triagem.
     */
    public ChamadoResponse realizarTriagem(Long id, TriagemRequest request) {
        Chamado chamado = buscarComAcesso(id);
        verificarGestao(chamado);

        if (STATUS_FINAIS.contains(chamado.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chamado já encerrado.");
        }

        Usuario responsavel = usuarioRepository.findById(request.responsavelId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responsável não encontrado."));

        if (!responsavel.possuiRole(Roles.TECNICO) || !Boolean.TRUE.equals(responsavel.getAtivo())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "O responsável deve ser um usuário TECNICO ativo.");
        }
        if (!responsavel.getSetor().getId().equals(chamado.getCategoria().getSetor().getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "O técnico deve pertencer ao setor responsável pela categoria do chamado.");
        }

        chamado.setPrioridade(request.prioridade());
        chamado.setResponsavel(responsavel);
        chamado.setStatus(Status.ATRIBUIDO);
        chamado.setUltimaAtualizacao(LocalDate.now());

        return converterParaResponse(chamadoRepository.save(chamado));
    }

    /**
     * Registra a solução (TECNICO responsável ou ADMIN) e encerra o chamado
     * como RESOLVIDO.
     */
    public ChamadoResponse registrarSolucao(Long id, SolucaoRequest request) {
        Chamado chamado = buscarComAcesso(id);
        verificarResponsavel(chamado);

        chamado.setSolucao(request.solucao());
        aplicarStatus(chamado, Status.RESOLVIDO);

        return converterParaResponse(chamadoRepository.save(chamado));
    }

    /**
     * Altera o status. TECNICO: só nos chamados atribuídos a ele e só para os
     * status de {@link #STATUS_DO_TECNICO}. GESTOR (do setor) e ADMIN: qualquer
     * status, inclusive FECHADO ou reabrir.
     */
    public ChamadoResponse alterarStatus(Long id, StatusRequest request) {
        Chamado chamado = buscarComAcesso(id);
        Usuario usuario = usuarioAutenticado.get();

        if (usuario.possuiRole(Roles.TECNICO)) {
            verificarResponsavel(chamado);
            if (!STATUS_DO_TECNICO.contains(request.status())) {
                throw proibido("O técnico não pode definir o status " + request.status() + ".");
            }
        } else {
            verificarGestao(chamado);
        }

        aplicarStatus(chamado, request.status());
        return converterParaResponse(chamadoRepository.save(chamado));
    }

    /**
     * Busca o chamado e garante que o usuário autenticado pode vê-lo.
     * Também usado pelo ComentarioService para proteger os comentários.
     */
    @Transactional(readOnly = true)
    public Chamado buscarComAcesso(Long id) {
        Chamado chamado = chamadoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Chamado não encontrado com ID: " + id));

        if (!podeVisualizar(chamado, usuarioAutenticado.get())) {
            throw proibido("Você não tem acesso a este chamado.");
        }
        return chamado;
    }

    private boolean podeVisualizar(Chamado chamado, Usuario usuario) {
        if (usuario.possuiRole(Roles.ADMIN) || chamado.getSolicitante().getId().equals(usuario.getId())) {
            return true;
        }
        if (usuario.possuiRole(Roles.GESTOR)) {
            return mesmoSetor(chamado, usuario);
        }
        if (usuario.possuiRole(Roles.TECNICO)) {
            return ehResponsavel(chamado, usuario);
        }
        return false;
    }

    /** ADMIN, ou GESTOR do setor da categoria do chamado. */
    private void verificarGestao(Chamado chamado) {
        Usuario usuario = usuarioAutenticado.get();
        boolean podeGerir = usuario.possuiRole(Roles.ADMIN)
            || (usuario.possuiRole(Roles.GESTOR) && mesmoSetor(chamado, usuario));
        if (!podeGerir) {
            throw proibido("Apenas o gestor do setor responsável pode gerenciar este chamado.");
        }
    }

    /** ADMIN, ou o TECNICO atribuído ao chamado. */
    private void verificarResponsavel(Chamado chamado) {
        Usuario usuario = usuarioAutenticado.get();
        if (!usuario.possuiRole(Roles.ADMIN) && !ehResponsavel(chamado, usuario)) {
            throw proibido("Apenas o técnico responsável pode atender este chamado.");
        }
    }

    private boolean mesmoSetor(Chamado chamado, Usuario usuario) {
        return chamado.getCategoria().getSetor().getId().equals(usuario.getSetor().getId());
    }

    private boolean ehResponsavel(Chamado chamado, Usuario usuario) {
        return chamado.getResponsavel() != null && chamado.getResponsavel().getId().equals(usuario.getId());
    }

    /** Atualiza o status e mantém a data de fechamento coerente (preenchida só em status finais). */
    private void aplicarStatus(Chamado chamado, Status status) {
        LocalDate hoje = LocalDate.now();
        chamado.setStatus(status);
        chamado.setDataFechamento(STATUS_FINAIS.contains(status) ? hoje : null);
        chamado.setUltimaAtualizacao(hoje);
    }

    private Categoria buscarCategoriaAtiva(Long categoriaId) {
        Categoria categoria = categoriaService.buscarPorId(categoriaId);
        if (!categoria.isAtivo()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria inativa.");
        }
        return categoria;
    }

    private ResponseStatusException proibido(String mensagem) {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, mensagem);
    }

    private ChamadoResponse converterParaResponse(Chamado chamado) {
        Usuario responsavel = chamado.getResponsavel();
        return new ChamadoResponse(
            chamado.getId(),
            chamado.getTitulo(),
            chamado.getDescricao(),
            chamado.getPrioridade(),
            chamado.getStatus(),
            chamado.getDataAbertura(),
            chamado.getUltimaAtualizacao(),
            chamado.getDataFechamento(),
            chamado.getCategoria().getId(),
            chamado.getCategoria().getNome(),
            chamado.getSolicitante().getId(),
            chamado.getSolicitante().getNome(),
            responsavel != null ? responsavel.getId() : null,
            responsavel != null ? responsavel.getNome() : null,
            chamado.getSolucao()
        );
    }
}
