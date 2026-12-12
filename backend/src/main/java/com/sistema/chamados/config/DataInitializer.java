package com.sistema.chamados.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.sistema.chamados.role.Role;
import com.sistema.chamados.role.RoleRepository;
import com.sistema.chamados.role.Roles;
import com.sistema.chamados.setor.Setor;
import com.sistema.chamados.setor.SetorRepository;
import com.sistema.chamados.usuario.Usuario;
import com.sistema.chamados.usuario.UsuarioRepository;

import lombok.RequiredArgsConstructor;

/**
 * Carga inicial executada a cada inicialização, sem duplicar dados:
 * cria as 4 roles que faltarem e, se não houver nenhum ADMIN, cria o
 * administrador inicial (sem ele ninguém conseguiria cadastrar usuários).
 *
 * <p>E-mail e senha do ADMIN podem ser definidos pelas variáveis de ambiente
 * {@code APP_ADMIN_EMAIL} e {@code APP_ADMIN_SENHA}; os valores padrão servem
 * apenas para desenvolvimento e devem ser trocados após o primeiro acesso.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UsuarioRepository usuarioRepository;
    private final SetorRepository setorRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@sistema.com}")
    private String adminEmail;

    @Value("${app.admin.senha:admin12345}")
    private String adminSenha;

    @Override
    @Transactional
    public void run(String... args) {
        for (String nome : Roles.TODAS) {
            if (roleRepository.findByNome(nome).isEmpty()) {
                Role role = new Role();
                role.setNome(nome);
                roleRepository.save(role);
            }
        }

        if (!usuarioRepository.existsByRoleNome(Roles.ADMIN)) {
            criarAdminInicial();
        }
    }

    private void criarAdminInicial() {
        // Todo usuário precisa de um setor; reaproveita "Administração" se já existir.
        Setor setor = setorRepository.findAll().stream()
            .filter(s -> s.getNome().equalsIgnoreCase("Administração"))
            .findFirst()
            .orElseGet(() -> {
                Setor novo = new Setor();
                novo.setNome("Administração");
                novo.setDescricao("Administração do sistema");
                return setorRepository.save(novo);
            });

        Usuario admin = new Usuario();
        admin.setNome("Administrador");
        admin.setEmailInstitucional(adminEmail);
        admin.setRegistroFuncionario("ADMIN-001");
        admin.setSenhaHash(passwordEncoder.encode(adminSenha));
        admin.setSetor(setor);
        admin.setRole(roleRepository.findByNome(Roles.ADMIN).orElseThrow());
        admin.setAtivo(true);
        usuarioRepository.save(admin);

        logger.warn("Usuário ADMIN inicial criado: {} (altere a senha padrão).", adminEmail);
    }
}
