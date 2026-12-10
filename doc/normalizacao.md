## Exemplo de desnormalização e aplicação da 3FN:

Uma tabela de chamados poderia armazenar repetidamente o nome da categoria e o nome do setor em cada registro. Isso provocaria redundância e anomalias de atualização, pois uma alteração no nome do setor exigiria atualizar diversos chamados.

Com a normalização até a 3FN, as informações foram separadas nas tabelas setor, categoria e chamado. Dessa forma, cada informação é armazenada em seu local apropriado e relacionada por chaves estrangeiras.

## Reflexão:

A normalização até a 3FN é importante para evitar redundância e anomalias de inserção, atualização e exclusão. Ela organiza os dados de forma que cada informação seja armazenada em seu local adequado.

A chave primária (PK) identifica exclusivamente cada registro de uma tabela. Já a chave estrangeira (FK) estabelece relacionamentos entre tabelas e garante a integridade referencial, impedindo referências a registros inexistentes.