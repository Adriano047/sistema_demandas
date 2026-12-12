
package com.sistema.chamados.chamado;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sistema.chamados.chamado.dto.ChamadoResponse;
import com.sistema.chamados.chamado.dto.request.ChamadoRequest;
import com.sistema.chamados.chamado.dto.request.SolucaoRequest;
import com.sistema.chamados.chamado.dto.request.StatusRequest;
import com.sistema.chamados.chamado.dto.request.TriagemRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * Endpoints de chamados. As anotações {@code @PreAuthorize} definem qual role
 * acessa cada operação; o {@link ChamadoService} restringe a quais chamados.
 */
@RestController
@RequestMapping("/api/chamados")
@RequiredArgsConstructor
public class ChamadoController {

    private final ChamadoService chamadoService;

    /** Qualquer usuário autenticado pode abrir chamado; ele será o solicitante. */
    @PostMapping
    public ResponseEntity<ChamadoResponse> criar(@Valid @RequestBody ChamadoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(chamadoService.criar(request));
    }

    /** Retorna somente os chamados visíveis para o usuário autenticado. */
    @GetMapping
    public ResponseEntity<List<ChamadoResponse>> listar() {
        return ResponseEntity.ok(chamadoService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ChamadoResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(chamadoService.buscarPorId(id));
    }

    /** Edita título, descrição e categoria (solicitante, enquanto ABERTO, ou ADMIN). */
    @PutMapping("/{id}")
    public ResponseEntity<ChamadoResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody ChamadoRequest request
    ) {
        return ResponseEntity.ok(chamadoService.atualizar(id, request));
    }

    @PatchMapping("/{id}/triagem")
    @PreAuthorize("hasAnyRole('GESTOR', 'ADMIN')")
    public ResponseEntity<ChamadoResponse> realizarTriagem(
        @PathVariable Long id,
        @Valid @RequestBody TriagemRequest request
    ) {
        return ResponseEntity.ok(chamadoService.realizarTriagem(id, request));
    }

    @PatchMapping("/{id}/solucao")
    @PreAuthorize("hasAnyRole('TECNICO', 'ADMIN')")
    public ResponseEntity<ChamadoResponse> registrarSolucao(
        @PathVariable Long id,
        @Valid @RequestBody SolucaoRequest request
    ) {
        return ResponseEntity.ok(chamadoService.registrarSolucao(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('TECNICO', 'GESTOR', 'ADMIN')")
    public ResponseEntity<ChamadoResponse> alterarStatus(
        @PathVariable Long id,
        @Valid @RequestBody StatusRequest request
    ) {
        return ResponseEntity.ok(chamadoService.alterarStatus(id, request));
    }
}
