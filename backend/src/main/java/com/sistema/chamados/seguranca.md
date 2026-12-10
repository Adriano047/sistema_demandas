## Segurança e padronização de erros

### Por que não expor o Stack Trace ao usuário final?

Expor o Stack Trace diretamente ao usuário final é uma falha grave de segurança porque ele pode revelar informações internas da aplicação, como estrutura de pastas, nomes de classes, bibliotecas utilizadas e detalhes da infraestrutura do servidor.

Essas informações podem ser utilizadas por pessoas mal-intencionadas para identificar vulnerabilidades e planejar ataques contra o sistema.

Por isso, a API deve registrar os detalhes técnicos do erro nos logs internos, enquanto retorna ao usuário apenas uma mensagem genérica e segura.

### Como a padronização de erros ajuda o Frontend?

Um padrão consistente de mensagens de erro facilita a integração entre o Frontend e a API.

Quando todas as respostas seguem uma estrutura previsível, contendo informações como código HTTP, tipo do erro e mensagem, os desenvolvedores Frontend conseguem identificar e tratar falhas automaticamente.

Por exemplo, o Frontend pode:
- Exibir mensagens de validação quando receber um erro `400`.
- Informar que um recurso não foi encontrado ao receber `404`.
- Avisar sobre conflitos de cadastro ao receber `409`.
- Exibir uma mensagem genérica quando ocorrer um erro `500`.

Dessa forma, o Frontend não precisa adivinhar o motivo da falha nem depender de mensagens diferentes para cada endpoint. Isso torna a comunicação entre as aplicações mais previsível, organizada e confiável.