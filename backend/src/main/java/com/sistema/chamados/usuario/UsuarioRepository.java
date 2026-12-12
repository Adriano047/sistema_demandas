
package com.sistema.chamados.usuario;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    boolean existsByEmailInstitucional(String emailInstitucional);

    boolean existsByRegistroFuncionario(String registroFuncionario);

    Optional<Usuario> findByEmailInstitucional(String emailInstitucional);

    boolean existsByRoleNome(String nomeRole);

    /**
     * Busca paginada com filtros opcionais.
     * {@code nome} nunca deve ser nulo (use "" para "sem filtro"): no PostgreSQL,
     * um parâmetro nulo dentro de LOWER/CONCAT causa o erro "lower(bytea)".
     */
    @Query("""
        SELECT u FROM Usuario u
        WHERE LOWER(u.nome) LIKE LOWER(CONCAT('%', :nome, '%'))
        AND (:setorId IS NULL OR u.setor.id = :setorId)
        AND (:role IS NULL OR u.role.nome = :role)
    """)
    Page<Usuario> buscarComFiltros(
        @Param("nome") String nome,
        @Param("setorId") Long setorId,
        @Param("role") String role,
        Pageable pageable
    );
}
