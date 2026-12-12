
package com.sistema.chamados.chamado.dto;

import java.time.LocalDate;

import com.sistema.chamados.chamado.enums.Prioridade;
import com.sistema.chamados.chamado.enums.Status;

public record ChamadoResponse(
    Long id,
    String titulo,
    String descricao,
    Prioridade prioridade,
    Status status,
    LocalDate dataAbertura,
    LocalDate ultimaAtualizacao,
    LocalDate dataFechamento,
    Long categoriaId,
    String categoriaNome,
    Long solicitanteId,
    String solicitanteNome,
    Long responsavelId,
    String responsavelNome,
    String solucao
) {}
