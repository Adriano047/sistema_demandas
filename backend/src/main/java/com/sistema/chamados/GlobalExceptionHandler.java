
package com.sistema.chamados;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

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
