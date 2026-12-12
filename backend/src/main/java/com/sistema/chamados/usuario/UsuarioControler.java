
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

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioControler {

    private final UsuarioService usuarioService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> create(
        @Valid @RequestBody UsuarioRequest usuarioRequest
    ) {
        UsuarioResponse usuarioResponse = usuarioService.create(usuarioRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioResponse);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> findAll(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int limit,
        @RequestParam(defaultValue = "nome") String sort,
        @RequestParam(defaultValue = "asc") String order,
        @RequestParam(required = false) String nome,
        @RequestParam(required = false) Long setorId,
        @RequestParam(required = false) NivelAcesso nivelAcesso
    ) {

        page = Math.max(page, 1);
        limit = Math.max(1, Math.min(limit, 100));

        Set<String> camposPermitidos = Set.of(
            "id", "nome", "emailInstitucional", "registroFuncionario"
        );

        if (!camposPermitidos.contains(sort)) {
            sort = "nome";
        }

        Sort.Direction direction = order.equalsIgnoreCase("desc")
            ? Sort.Direction.DESC
            : Sort.Direction.ASC;

        Pageable pageable = PageRequest.of(
            page - 1,
            limit,
            Sort.by(direction, sort)
        );

        Page<UsuarioResponse> resultado = usuarioService.findAll(
            nome, setorId, nivelAcesso, pageable
        );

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
    @PreAuthorize("hasRole('ADMIN')")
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

}
