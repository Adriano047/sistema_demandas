package com.sistema.chamados.role;

/**
 * Nomes das roles gravados na tabela {@code role}.
 * As mesmas strings são usadas em {@code @PreAuthorize("hasRole('...')")}.
 */
public final class Roles {
    public static final String SOLICITANTE = "SOLICITANTE";
    public static final String TECNICO = "TECNICO";
    public static final String GESTOR = "GESTOR";
    public static final String ADMIN = "ADMIN";

    public static final String[] TODAS = { SOLICITANTE, TECNICO, GESTOR, ADMIN };

    private Roles() {}
}
