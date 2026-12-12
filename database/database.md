**1. Qual é o impacto de criar índices em excesso em um banco de dados?**

R = Os índices tornam as consultas de leitura mais rápidas, pois ajudam o banco de dados a localizar informações sem precisar percorrer todos os registros. Entretanto, seu excesso pode prejudicar o desempenho das operações de inserção, atualização e exclusão, além de consumir mais espaço de armazenamento. Por isso, recomenda-se utilizá-los principalmente em colunas frequentemente consultadas, evitando sua criação desnecessária em tabelas com poucas informações ou com muitas operações de escrita.

**2. Por que o princípio do menor privilégio é fundamental para a segurança de um sistema?**

R = O princípio do menor privilégio garante que cada usuário tenha acesso apenas às funcionalidades e operações necessárias para realizar suas atividades. Isso evita que qualquer pessoa com acesso ao banco consiga excluir registros, inserir informações ou modificar dados sem autorização. Dessa forma, reduzimos os riscos de alterações acidentais ou mal-intencionadas, protegendo a integridade e a segurança das informações.