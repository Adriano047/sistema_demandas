
package com.sistema.chamados.usuario;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    boolean existsByEmailInstitucional(String emailInstitucional);

    @Query("""
        SELECT u FROM Usuario u
        WHERE (:nome IS NULL OR LOWER(u.nome) LIKE LOWER(CONCAT('%', :nome, '%')))
        AND (:setorId IS NULL OR u.setor.id = :setorId)
        AND (:nivelAcesso IS NULL OR u.nivelAcesso = :nivelAcesso)
    """)
    Page<Usuario> buscarComFiltros(
        @Param("nome") String nome,
        @Param("setorId") Long setorId,
        @Param("nivelAcesso") NivelAcesso nivelAcesso,
        Pageable pageable
    );
}
