package com.sistema.chamados.usuario;

import com.sistema.chamados.role.Role;
import com.sistema.chamados.setor.Setor;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "usuario")
@Getter
@Setter
@NoArgsConstructor
public class Usuario {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    @NotBlank(message = "O nome é obrigatório")
    @Column(nullable = false)
    private String nome;

    @NotBlank(message = "O e-mail é obrigatório")
    @Email(message = "E-mail inválido")
    @Column(unique = true, nullable = false)
    private String emailInstitucional;

    @NotBlank
    @Column(unique = true, nullable = false)
    private String registroFuncionario;

    // Guarda o hash BCrypt. A regra de tamanho mínimo da senha fica no UsuarioRequest.
    @NotBlank
    @Column(nullable = false)
    private String senhaHash;

    @ManyToOne
    @JoinColumn(name = "setor_id", nullable = false)
    private Setor setor;

    @Column(nullable = false)
    private Boolean ativo = true;

    @ManyToOne
    @JoinColumn(name = "gestor_id")
    private Usuario gestor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    /** Verifica o nível de acesso pelo nome da role (ex.: "ADMIN", "TECNICO"). */
    public boolean possuiRole(String nomeRole) {
        return role != null && role.getNome().equals(nomeRole);
    }
}
