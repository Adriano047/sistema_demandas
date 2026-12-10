package com.sistema.chamados.setor;

import java.util.List;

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
    public Setor criar(Setor setor) {
        return setorService.criar(setor);
    }
    
    @GetMapping
    public List<Setor> listar() {
        return setorService.listarTodos();
    }

    @GetMapping("/{id}")
    public Setor buscarPorId(Long id) { 
        return setorService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    public Setor atualizar(Long id, Setor setorAtualizado) {
        return setorService.atualizar(id, setorAtualizado);
    }

    @DeleteMapping("/{id}")
    public void deletar(Long id) {
        setorService.deletar(id);
    }

}
