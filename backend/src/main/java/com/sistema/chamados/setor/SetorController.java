package com.sistema.chamados.setor;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Leitura liberada a qualquer usuário autenticado; escrita somente ADMIN. */
@RestController
@RequestMapping("/api/setores")
@RequiredArgsConstructor
public class SetorController {
    private final SetorService setorService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public Setor criar(@Valid @RequestBody Setor setor) {
        return setorService.criar(setor);
    }

    @GetMapping
    public List<Setor> listar() {
        return setorService.listarTodos();
    }

    @GetMapping("/{id}")
    public Setor buscarPorId(@PathVariable Long id) {
        return setorService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Setor atualizar(@PathVariable Long id, @Valid @RequestBody Setor setorAtualizado) {
        return setorService.atualizar(id, setorAtualizado);
    }
}
