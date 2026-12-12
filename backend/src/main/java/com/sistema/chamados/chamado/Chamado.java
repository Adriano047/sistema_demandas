package com.sistema.chamados.chamado;
import java.time.LocalDate;

import com.sistema.chamados.categoria.Categoria;
import com.sistema.chamados.chamado.enums.*;
import com.sistema.chamados.usuario.Usuario;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@Table(name = "chamado")
@NoArgsConstructor
@Getter 
@Setter
public class Chamado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank 
    @Column(nullable = false)
    private String titulo;

    private String descricao;

    @NotNull 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Prioridade prioridade = Prioridade.A_DEFINIR;

    @NotNull 
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.ABERTO;

    private LocalDate dataAbertura;
    private LocalDate ultimaAtualizacao;
    private LocalDate dataFechamento;

    // Define o setor que atende o chamado (categoria.setor). O GESTOR só
    // gerencia chamados de categorias do próprio setor.
    @ManyToOne
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @ManyToOne
    @JoinColumn(name = "id_solicitante", nullable = false)
    private Usuario solicitante;
    
    @ManyToOne
    @JoinColumn(name = "id_responsavel")
    private Usuario responsavel;
    
    private String solucao;

}

