package com.sistema.chamados.setor;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/setores")
@RequiredArgsConstructor 
public class SetorController {
    private final SetorService setorService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Setor criar(Setor setor) {
        return setorService.criar(setor);
    }
    
    @GetMapping
    public List<Setor> listar() {
        return setorService.listarTodos();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Setor buscarPorId(Long id) { 
        return setorService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Setor atualizar(Long id, Setor setorAtualizado) {
        return setorService.atualizar(id, setorAtualizado);
    }

}
