package com.sistema.chamados.usuario;

import com.sistema.chamados.setor.Setor;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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

    @NotBlank
    @Column(nullable = false)
    @NotBlank(message = "O nome é obrigatório")
    private String nome;

    @NotBlank
    @Column(unique = true, nullable = false)
    @NotBlank(message = "O e-mail é obrigatório")
    @Email(message = "E-mail inválido")
    private String emailInstitucional;

    @NotBlank
    @Column(unique = true, nullable = false)
    private String registroFuncionario;
    
    @NotBlank(message = "A senha é obrigatória")
    @Column(nullable = false)
    @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres")
    private String senhaHash;

    @ManyToOne
    @JoinColumn(name = "setor_id", nullable = false)
    private Setor setor;
    
    @ManyToOne 
    @JoinColumn(name = "gestor_id")
    private Usuario gestor;

    @NotNull 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NivelAcesso nivelAcesso;
}
