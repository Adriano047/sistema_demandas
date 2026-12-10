
package com.sistema.chamados.chamado;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sistema.chamados.chamado.dto.ChamadoResponse;
import com.sistema.chamados.chamado.dto.request.ChamadoRequest;
import com.sistema.chamados.chamado.dto.request.SolucaoRequest;
import com.sistema.chamados.chamado.dto.request.TriagemRequest;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/chamados")
@RequiredArgsConstructor
public class ChamadoController {

    private final ChamadoService chamadoService;

    // Abrir chamado
    @PostMapping
    public ResponseEntity<ChamadoResponse> criar(
        @Valid @RequestBody ChamadoRequest request
    ) {

        ChamadoResponse response = chamadoService.criar(request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }

    // Listar todos os chamados
    @GetMapping
    public ResponseEntity<List<ChamadoResponse>> listarTodos() {

        return ResponseEntity.ok(chamadoService.listarTodos());
    }

    // Buscar chamado por ID
    @GetMapping("/{id}")
    public ResponseEntity<ChamadoResponse> buscarPorId(
        @PathVariable Long id
    ) {

        return ResponseEntity.ok(chamadoService.buscarPorId(id));
    }

    // Atualizar título e descrição
    @PutMapping("/{id}")
    public ResponseEntity<ChamadoResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody ChamadoRequest request
    ) {

        return ResponseEntity.ok(
            chamadoService.atualizar(id, request)
        );
    }

    // Realizar triagem e atribuir responsável
    @PatchMapping("/{id}/triagem")
    public ResponseEntity<ChamadoResponse> realizarTriagem(
        @PathVariable Long id,
        @Valid @RequestBody TriagemRequest request
    ) {

        return ResponseEntity.ok(
            chamadoService.realizarTriagem(id, request)
        );
    }

    // Registrar solução
    @PatchMapping("/{id}/solucao")
    public ResponseEntity<ChamadoResponse> registrarSolucao(
        @PathVariable Long id,
        @Valid @RequestBody SolucaoRequest request
    ) {

        return ResponseEntity.ok(
            chamadoService.registrarSolucao(id, request)
        );
    }
}
