package com.sistema.chamados.comentario;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.sistema.chamados.auth.UsuarioAutenticado;
import com.sistema.chamados.comentario.dto.ComentarioRequest;
import com.sistema.chamados.comentario.dto.ComentarioResponse;
import com.sistema.chamados.role.Roles;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/comentarios")
@RequiredArgsConstructor
public class ComentarioController {
    private final ComentarioService comentarioService;
    private final UsuarioAutenticado usuarioAutenticado;

    @PostMapping
    public ResponseEntity<ComentarioResponse> criar(@Valid @RequestBody ComentarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(comentarioService.criar(request));
    }

    /**
     * Com {@code ?chamadoId=}: comentários desse chamado (se o usuário tiver
     * acesso a ele). Sem o parâmetro: todos os comentários, apenas para ADMIN.
     */
    @GetMapping
    public ResponseEntity<List<ComentarioResponse>> listar(@RequestParam(required = false) Long chamadoId) {
        if (chamadoId != null) {
            return ResponseEntity.ok(comentarioService.listarPorChamado(chamadoId));
        }
        if (!usuarioAutenticado.get().possuiRole(Roles.ADMIN)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Informe o parâmetro chamadoId.");
        }
        return ResponseEntity.ok(comentarioService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComentarioResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(comentarioService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ComentarioResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ComentarioRequest request) {
        return ResponseEntity.ok(comentarioService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable Long id) {
        comentarioService.deletar(id);
    }
}
