package com.sistema.chamados.categoria;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/categorias")
@RequiredArgsConstructor 
public class CategoriaController {
    private final CategoriaService categoriaService;

    @PostMapping
    public Categoria criar(Categoria categoria) {
        return categoriaService.criar(categoria);
    }

    @GetMapping
    public List<Categoria> listar() {
        return categoriaService.listarTodos();
    }

    @GetMapping("/{id}")
    public Categoria     buscarPorId(Long id) { 
        return categoriaService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    public Categoria atualizar(Long id, Categoria categoriaAtualizada) {
        return categoriaService.atualizar(id, categoriaAtualizada);
    }

    @DeleteMapping("/{id}")
    public void deletar(Long id) {
        categoriaService.deletar(id);
    }
}
