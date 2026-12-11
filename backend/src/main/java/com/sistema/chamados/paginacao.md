## Reflexão: Paginação e desempenho da API

### Por que uma API não deve retornar todos os registros de uma vez?

Retornar todos os registros do banco de dados em uma única requisição, como em um `SELECT *` sem `LIMIT`, pode causar problemas de desempenho e segurança operacional.

Quando a quantidade de registros é muito grande, a aplicação pode consumir memória excessiva, causando um erro de falta de memória (OOM), podendo derrubar o servidor. Além disso, o envio de grandes volumes de dados pode sobrecarregar a rede, aumentar o tempo de resposta e prejudicar a experiência do usuário.

Por isso, a paginação permite dividir os resultados em partes menores, retornando apenas a quantidade de registros solicitada pelo cliente.

### Como os metadados de paginação ajudam o Frontend?

Um padrão consistente de metadados facilita a comunicação entre o Frontend e a API.

Ao retornar informações como `totalItems`, `itemsPerPage`, `currentPage` e `totalPages`, o Frontend consegue identificar quantos registros existem e quais páginas estão disponíveis.

Com essas informações padronizadas, os desenvolvedores podem criar componentes genéricos de paginação, reutilizáveis em diferentes telas e funcionalidades, sem precisar adivinhar a quantidade de páginas ou implementar regras específicas para cada endpoint.

Dessa forma, a API oferece uma comunicação mais previsível, organizada e eficiente, facilitando a integração e melhorando a escalabilidade do sistema.