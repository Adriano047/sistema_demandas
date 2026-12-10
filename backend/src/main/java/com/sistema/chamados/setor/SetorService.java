package com.sistema.chamados.setor;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class SetorService {
    private final SetorRepository setorRepository;

    public Setor criar(Setor setor) {
        return setorRepository.save(setor);
    }

    public List<Setor> listarTodos() {
        return setorRepository.findAll();
    }
    
    public Setor buscarPorId(Long id) {
        return setorRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Setor não encontrado."));
    }

    public Setor atualizar(Long id, Setor setorAtualizado) {
        Setor setorExistente = buscarPorId(id);

        setorExistente.setNome(setorAtualizado.getNome());
        setorExistente.setDescricao(setorAtualizado.getDescricao());

        return setorRepository.save(setorExistente);
    }

    public void deletar(Long id) {
        Setor setorExistente = buscarPorId(id);
        setorRepository.delete(setorExistente);
    }
}
