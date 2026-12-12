package com.sistema.chamados.setor;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class SetorService {
    private final SetorRepository setorRepository;

    public Setor criar(Setor setor) {
        setor.setId(null); // garante inserção, mesmo que o JSON traga um id
        return setorRepository.save(setor);
    }

    @Transactional(readOnly = true)
    public List<Setor> listarTodos() {
        return setorRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Setor buscarPorId(Long id) {
        return setorRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Setor não encontrado."));
    }

    public Setor atualizar(Long id, Setor setorAtualizado) {
        Setor setorExistente = buscarPorId(id);

        setorExistente.setNome(setorAtualizado.getNome());
        setorExistente.setDescricao(setorAtualizado.getDescricao());
        if (setorAtualizado.getAtivo() != null) {
            setorExistente.setAtivo(setorAtualizado.getAtivo());
        }

        return setorRepository.save(setorExistente);
    }
}
