
package com.sistema.chamados;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
        LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> tratarValidacao(
            MethodArgumentNotValidException ex) {

        Map<String, String> detalhes = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
            detalhes.put(error.getField(), error.getDefaultMessage())
        );

        return criarResposta(
            HttpStatus.BAD_REQUEST,
            "VALIDATION_ERROR",
            "Os dados fornecidos são inválidos.",
            detalhes
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> tratarJsonInvalido(
            HttpMessageNotReadableException ex) {

        return criarResposta(
            HttpStatus.BAD_REQUEST,
            "INVALID_JSON",
            "O JSON enviado é inválido.",
            null
        );
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> tratarStatus(
            ResponseStatusException ex) {

        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());

        return criarResposta(
            status,
            "REQUEST_ERROR",
            ex.getReason(),
            null
        );
    }

    // Negado por @PreAuthorize ou por regra de acesso. Precisa vir antes do
    // handler genérico, senão a negação seria respondida como 500.
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> tratarAcessoNegado(AccessDeniedException ex) {
        return criarResposta(HttpStatus.FORBIDDEN, "FORBIDDEN",
            "Você não tem permissão para esta operação.", null);
    }

    // Falha no POST /api/auth/login (senha errada, usuário inexistente ou inativo).
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String, Object>> tratarFalhaAutenticacao(AuthenticationException ex) {
        return criarResposta(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED",
            "E-mail ou senha inválidos.", null);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, Object>> tratarRotaInexistente(NoResourceFoundException ex) {
        return criarResposta(HttpStatus.NOT_FOUND, "NOT_FOUND", "Recurso não encontrado.", null);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> tratarMetodoNaoSuportado(HttpRequestMethodNotSupportedException ex) {
        return criarResposta(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED",
            "Método HTTP não suportado nesta rota.", null);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> tratarParametroInvalido(MethodArgumentTypeMismatchException ex) {
        return criarResposta(HttpStatus.BAD_REQUEST, "INVALID_PARAMETER",
            "Parâmetro inválido: " + ex.getName(), null);
    }

    // Violação de unicidade ou de chave estrangeira não tratada antes no service.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> tratarIntegridade(DataIntegrityViolationException ex) {
        logger.warn("Violação de integridade: {}", ex.getMostSpecificCause().getMessage());
        return criarResposta(HttpStatus.CONFLICT, "CONFLICT",
            "Operação conflita com dados existentes (registro duplicado ou em uso).", null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> tratarErroInterno(
            Exception ex) {

        logger.error("Erro interno no servidor: ", ex);

        return criarResposta(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "INTERNAL_ERROR",
            "Erro interno no servidor.",
            null
        );
    }

    private ResponseEntity<Map<String, Object>> criarResposta(
            HttpStatus status,
            String error,
            String message,
            Object details) {

        Map<String, Object> resposta = new HashMap<>();

        resposta.put("status", status.value());
        resposta.put("error", error);
        resposta.put("message", message);
        resposta.put("details", details);
        resposta.put("timestamp", LocalDateTime.now());

        return ResponseEntity.status(status).body(resposta);
    }
}
