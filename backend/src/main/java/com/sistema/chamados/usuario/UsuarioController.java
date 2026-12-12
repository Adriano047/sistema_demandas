
package com.sistema.chamados.usuario;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sistema.chamados.usuario.dto.UsuarioRequest;
import com.sistema.chamados.usuario.dto.UsuarioResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * Gestão de usuários.
 * Escrita: somente ADMIN. Leitura: ADMIN e GESTOR (o gestor precisa
 * consultar os técnicos para atribuir chamados na triagem).
 */
@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private static final Set<String> CAMPOS_ORDENACAO =
        Set.of("id", "nome", "emailInstitucional", "registroFuncionario");

    private final UsuarioService usuarioService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> create(@Valid @RequestBody UsuarioRequest usuarioRequest) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.create(usuarioRequest));
    }

    /**
     * Lista paginada. {@code page} começa em 1; {@code limit} é limitado a 100;
     * campos de ordenação fora da lista permitida voltam para "nome".
     * Filtro {@code role}: SOLICITANTE, TECNICO, GESTOR ou ADMIN.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTOR')")
    public ResponseEntity<Map<String, Object>> findAll(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int limit,
        @RequestParam(defaultValue = "nome") String sort,
        @RequestParam(defaultValue = "asc") String order,
        @RequestParam(required = false) String nome,
        @RequestParam(required = false) Long setorId,
        @RequestParam(required = false) String role
    ) {
        page = Math.max(page, 1);
        limit = Math.max(1, Math.min(limit, 100));

        if (!CAMPOS_ORDENACAO.contains(sort)) {
            sort = "nome";
        }

        Sort.Direction direction = order.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page - 1, limit, Sort.by(direction, sort));

        Page<UsuarioResponse> resultado = usuarioService.findAll(
            nome, setorId, role != null ? role.toUpperCase() : null, pageable);

        Map<String, Object> meta = new HashMap<>();
        meta.put("totalItems", resultado.getTotalElements());
        meta.put("itemsPerPage", limit);
        meta.put("currentPage", page);
        meta.put("totalPages", resultado.getTotalPages());

        Map<String, Object> resposta = new HashMap<>();
        resposta.put("data", resultado.getContent());
        resposta.put("meta", meta);

        return ResponseEntity.ok(resposta);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'GESTOR')")
    public ResponseEntity<UsuarioResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.findById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody UsuarioRequest usuarioRequest
    ) {
        return ResponseEntity.ok(usuarioService.update(id, usuarioRequest));
    }

    /** Desativa o usuário (exclusão lógica). Ver {@link UsuarioService#desativar}. */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        usuarioService.desativar(id);
        return ResponseEntity.noContent().build();
    }

    /** Reativa um usuário desativado, devolvendo o acesso ao sistema. */
    @PatchMapping("/{id}/reativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> reativar(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.reativar(id));
    }
}
