package com.sistema.chamados.chamado;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChamadoRepository extends JpaRepository<Chamado, Long> {

    /** Visão do SOLICITANTE: chamados abertos por ele. */
    List<Chamado> findBySolicitanteIdOrderByIdDesc(Long solicitanteId);

    /** Visão do TECNICO: chamados atribuídos a ele ou abertos por ele. */
    @Query("""
        SELECT c FROM Chamado c LEFT JOIN c.responsavel r
        WHERE r.id = :usuarioId OR c.solicitante.id = :usuarioId
        ORDER BY c.id DESC
    """)
    List<Chamado> buscarDoTecnico(@Param("usuarioId") Long usuarioId);

    /** Visão do GESTOR: chamados de categorias do seu setor, ou abertos por ele. */
    @Query("""
        SELECT c FROM Chamado c
        WHERE c.categoria.setor.id = :setorId OR c.solicitante.id = :usuarioId
        ORDER BY c.id DESC
    """)
    List<Chamado> buscarDoGestor(@Param("setorId") Long setorId, @Param("usuarioId") Long usuarioId);

    List<Chamado> findAllByOrderByIdDesc();
}
