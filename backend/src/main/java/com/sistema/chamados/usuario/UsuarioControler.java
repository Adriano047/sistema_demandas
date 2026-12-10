package com.sistema.chamados.usuario;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sistema.chamados.usuario.dto.UsuarioRequest;
import com.sistema.chamados.usuario.dto.UsuarioResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController 
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor 
public class UsuarioControler {

    private final UsuarioService usuarioService;

    @PostMapping
    public ResponseEntity<UsuarioResponse> create(
        @Valid @RequestBody UsuarioRequest usuarioRequest
    ) {
        UsuarioResponse usuarioResponse = usuarioService.create(usuarioRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioResponse);
    }
    
    @GetMapping
    public ResponseEntity<java.util.List<UsuarioResponse>> findAll() {
        return ResponseEntity.ok(usuarioService.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.findById(id));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody UsuarioRequest usuarioRequest
    ) {
        return ResponseEntity.ok( usuarioService.update(id, usuarioRequest));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        usuarioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
