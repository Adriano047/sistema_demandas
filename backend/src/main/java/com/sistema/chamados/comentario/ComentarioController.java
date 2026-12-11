package com.sistema.chamados.comentario;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.sistema.chamados.comentario.dto.ComentarioRequest;
import com.sistema.chamados.comentario.dto.ComentarioResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/comentarios")
@RequiredArgsConstructor
public class ComentarioController {
    private final ComentarioService comentarioService;

    @PostMapping
    public ResponseEntity<ComentarioResponse> criar(
            @Valid @RequestBody ComentarioRequest request,
            @RequestParam Long usuarioId,
            @RequestParam Long chamadoId) {

        ComentarioResponse response = comentarioService.criar(request, usuarioId, chamadoId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<ComentarioResponse>> listarTodos() {

        return ResponseEntity.ok(comentarioService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComentarioResponse> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(comentarioService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ComentarioResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ComentarioRequest request) {

        return ResponseEntity.ok(
                comentarioService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable Long id) {
        comentarioService.deletar(id);
    }
}
