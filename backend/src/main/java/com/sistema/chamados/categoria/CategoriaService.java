package com.sistema.chamados.categoria;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoriaService {
    private final CategoriaRepository categoriaRepository;

    public Categoria criar(Categoria categoria) {
        return categoriaRepository.save(categoria);
    }

    public List<Categoria> listarTodos() {
        return categoriaRepository.findAll();
    }

    public Categoria buscarPorId(Long id) {
        return categoriaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Categoria não encontrada."));
    }

    public Categoria atualizar(Long id, Categoria categoriaAtualizada) {
        Categoria categoriaExistente = buscarPorId(id);

        categoriaExistente.setNome(categoriaAtualizada.getNome());
        categoriaExistente.setDescricao(categoriaAtualizada.getDescricao());
        categoriaExistente.setSetor_id(categoriaAtualizada.getSetor_id());
        categoriaExistente.setAtivo(categoriaAtualizada.isAtivo());

        return categoriaRepository.save(categoriaExistente);
    }

    public void deletar(Long id) {
        Categoria categoriaExistente = buscarPorId(id);
        categoriaRepository.delete(categoriaExistente);
    }
}
