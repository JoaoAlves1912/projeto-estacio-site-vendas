# CyberPointStore — Entrega 3

Projeto acadêmico de Desenvolvimento Full Stack da Estácio. A terceira etapa integra o catálogo HTML/CSS/JavaScript a uma API PHP com PDO e banco MySQL, permitindo cadastrar, consultar, editar e excluir produtos com Fetch API/AJAX.

## Tecnologias e requisitos

- PHP 8.1 ou superior, com PDO, pdo_mysql e mbstring. Revisão executada com PHP 8.5.4.
- MySQL 8.0.16 ou superior (CHECK constraints); testado no MySQL 8.0.32.
- Navegador moderno com JavaScript habilitado.
- Cliente MySQL para importar o SQL. Docker é opcional.
- Não há Composer, npm, frameworks ou bibliotecas a instalar para executar a aplicação.

## Estrutura

```text
Entrega-3-CyberPointStore/
├── api/produtos.php
├── assets/
│   ├── css/ (admin.css, global.css, index.css, produto.css, formularios.css)
│   ├── js/ (admin.js, catalogo-api.js, produtos.js, validacoes.js)
│   └── headset.svg, monitor.svg, mouse.svg, notebook.svg, teclado.svg
├── database/cyberpointstore.sql
├── admin.html, index.html, produto.html, cliente.html, contatos.html
├── configuracao.php
└── README.md
```

| Arquivos/pasta | Responsabilidade |
|---|---|
| [index.html](index.html) | Página inicial e destaques editoriais estáticos |
| [produto.html](produto.html), [produtos.js](assets/js/produtos.js), [catalogo-api.js](assets/js/catalogo-api.js) | Catálogo consultado no banco, busca, categorias e ordenação |
| [admin.html](admin.html), [admin.js](assets/js/admin.js), [admin.css](assets/css/admin.css) | Dashboard e gerenciamento de produtos |
| [cliente.html](cliente.html), [contatos.html](contatos.html), [validacoes.js](assets/js/validacoes.js) | Formulários demonstrativos com validação, sem persistência |
| [api/produtos.php](api/produtos.php) | Endpoint JSON para CRUD |
| [configuracao.php](configuracao.php) | Conexão PDO por variáveis de ambiente |
| [cyberpointstore.sql](database/cyberpointstore.sql) | Estrutura e seis produtos iniciais |
| [assets/](assets/) | Imagens locais dos produtos |
| [assets/css/](assets/css/) | Identidade visual e responsividade |
| [assets/js/](assets/js/) | Interações, validações e comunicação com a API |

## 1. Preparar o MySQL

Em uma instalação nova, instale o MySQL Community Server 8 e o cliente MySQL. No Ubuntu/WSL, uma opção é instalar os pacotes mysql-server e mysql-client pelo gerenciador de pacotes e iniciar o serviço MySQL. No Windows, pode ser utilizado o instalador oficial. Configure a conta administrativa e uma senha própria durante a instalação.

O ambiente já existente usa o container cyberpointstore_mysql, com a porta 3307 publicada no host. Se ele já contém o banco, não execute novamente a importação nem recrie o container. Uma instalação convencional normalmente usa 3306.

Extraia a pasta inteira da entrega. Abra o cliente MySQL com uma conta administrativa; a opção -p solicita a senha sem incluí-la no comando:

```bash
mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p
```

Para o ambiente existente com porta publicada, substitua 3306 por 3307. No terminal do MySQL, em uma instalação nova:

No Ubuntu, se a conta administrativa usar autenticação por socket, abra o cliente local com `sudo mysql --default-character-set=utf8mb4` em vez da conexão TCP como root.

```sql
SOURCE /caminho/para/Entrega-3-CyberPointStore/database/cyberpointstore.sql;
```

No Windows, use barras normais no caminho, por exemplo C:/Projetos/projeto-estacio/Entrega-3-CyberPointStore/database/cyberpointstore.sql. No WSL, o mesmo local é /mnt/c/Projetos/projeto-estacio/Entrega-3-CyberPointStore/database/cyberpointstore.sql.

O SQL cria o banco cyberpointstore, a tabela produtos e seis registros. Usa SET NAMES utf8mb4, InnoDB e utf8mb4_unicode_ci. É um instalador inicial, não uma migração: não importe sobre a tabela existente e não use a opção --force. A criação da tabela falha quando ela já existe, evitando que o cliente normal prossiga para inserir os seeds novamente.

Crie uma conta exclusiva da aplicação, por exemplo cyberpoint_app, usando o administrador do MySQL. Defina uma senha própria no ambiente local e conceda apenas SELECT, INSERT, UPDATE e DELETE em cyberpointstore.produtos. O host da conta deve corresponder à origem da conexão; em Docker, essa origem pode diferir de localhost. Não altere contas existentes para reproduzir esta entrega. Nenhuma senha é fornecida no pacote.

Após criar a conta local, o administrador pode conceder as permissões com `GRANT SELECT, INSERT, UPDATE, DELETE ON cyberpointstore.produtos TO 'cyberpoint_app'@'localhost';`. Ajuste o host apenas para corresponder à conta que foi criada. Confirme os seeds com `SELECT COUNT(*) FROM cyberpointstore.produtos;`, cujo resultado inicial deve ser 6.

## 2. Configurar o PHP

A configuração é lida do ambiente do processo PHP:

| Variável | Padrão | Uso |
|---|---|---|
| CYBERPOINT_DB_HOST | 127.0.0.1 | Endereço do MySQL |
| CYBERPOINT_DB_PORT | 3307 | Use 3306 na instalação convencional |
| CYBERPOINT_DB_NAME | cyberpointstore | Nome do banco |
| CYBERPOINT_DB_USER | cyberpoint_app | Conta da aplicação |
| CYBERPOINT_DB_PASSWORD | Sem padrão; obrigatória | Senha da conta |

No Bash do Ubuntu/WSL, entre na pasta extraída e execute:

```bash
export CYBERPOINT_DB_HOST=127.0.0.1
export CYBERPOINT_DB_PORT=3307
export CYBERPOINT_DB_NAME=cyberpointstore
export CYBERPOINT_DB_USER=cyberpoint_app
read -r -s -p "Senha do banco: " CYBERPOINT_DB_PASSWORD
printf '\n'
export CYBERPOINT_DB_PASSWORD
php -S 127.0.0.1:8000
```

Para MySQL convencional, ajuste a porta para 3306 antes de iniciar. A senha digitada não aparece na tela nem fica escrita no comando. Ao encerrar o servidor, pode removê-la da sessão com unset CYBERPOINT_DB_PASSWORD. As variáveis devem ser definidas no mesmo terminal que inicia o PHP. Alterações exigem reiniciar o processo PHP. Arquivos .env não são lidos automaticamente.

Se já houver um servidor na porta 8000, use o processo existente ou encerre-o conscientemente antes de iniciar outro. Execute o servidor na raiz da Entrega 3, nunca na raiz das entregas anteriores.

## 3. URLs e roteiro de avaliação

- Início: http://127.0.0.1:8000/index.html
- Catálogo real: http://127.0.0.1:8000/produto.html
- Dashboard: http://127.0.0.1:8000/admin.html#dashboard
- Produtos: http://127.0.0.1:8000/admin.html#produtos
- API: http://127.0.0.1:8000/api/produtos.php

1. Confira o JSON da API e os seis produtos no catálogo.
2. Pesquise “mecanico”, filtre Periféricos e alterne menor/maior preço.
3. Abra Administração pelo rodapé.
4. Confira o Dashboard. Com os seeds intactos: 6 produtos, 6 disponíveis, 0 sem estoque e R$ 91.110,50 de valor estimado.
5. Em Produtos, cadastre um produto de teste com nome, categoria, descrição, preço, estoque e imagem existente.
6. Edite esse produto, confira a confirmação e recarregue a página para verificar a persistência.
7. Exclua somente o produto de teste, confirmando a operação. Confira o retorno dos indicadores.
8. Não remova nem modifique os seis produtos originais para demonstrar o CRUD.

## CRUD, validação e AJAX

GET lista produtos; GET com ?id= consulta um produto; POST cadastra; PUT com ?id= atualiza; DELETE com ?id= exclui. PATCH é preservado por compatibilidade e exige o objeto completo, assim como PUT.

O objeto JSON usa nome, categoria, descricao, preco (número), estoque (inteiro), imagem e disponivel (booleano true/false). Categorias: notebooks, monitores, perifericos e audio. Nome tem até 120 caracteres e descrição até 255. Preço vai de zero a 99999999.99, com até duas casas decimais. Estoque vai de zero a 4294967295. Imagem deve ser um arquivo existente diretamente em assets/, com nome formado por letras, números, hífen ou sublinhado e extensão svg, png, jpg, jpeg, webp ou gif. Não há upload pelo painel.

O navegador valida os campos; o PHP valida novamente antes de persistir. Consultas parametrizadas usam prepared statements. Erros retornam JSON e status apropriado: 400, 404, 405, 422 ou 500. A API não revela detalhes da conexão em falhas.

O painel busca a lista na API e atualiza tabela e indicadores após cada alteração, sem recarregar a página. Os filtros de nome e categoria operam sobre essa lista real. Os indicadores são globais e não mudam com os filtros:

- Total: quantidade de registros.
- Disponíveis: produto ativo e estoque maior que zero, como no catálogo.
- Sem estoque: estoque igual a zero, independentemente da ativação.
- Valor estimado: soma de preço de venda × estoque de todos os produtos, inclusive inativos; não representa receita ou custo.

Use Atualizar dados para refletir mudanças realizadas em outra aba. Em falha de consulta, indicadores ficam sem valor e a interface exibe o erro, sem dados fictícios.

## Limitações

Painel e API não têm autenticação, autorização ou proteção CSRF. O servidor de demonstração usa HTTP local, sem HTTPS. Use apenas em ambiente local confiável; não publique esse painel na internet. Não há pedidos, pagamentos, login, carrinho ou controle concorrente de edições.

Cliente e contato são demonstrativos e não armazenam nem enviam informações. Os destaques da página inicial são editoriais estáticos; o catálogo completo e todo o painel consultam o banco. Não há sincronização automática entre abas, paginação ou auditoria de operações.

## Verificações e entrega

PHP, JavaScript, CRUD real pela interface, persistência, erros da API, Dashboard, filtros, navegação e importação isolada foram testados em 02/12/2026. Os relatórios internos de auditoria e avaliação são mantidos localmente e não fazem parte do repositório público nem do pacote acadêmico. A porta 3306 foi documentada, mas não testada com um segundo servidor. Também não foram testados outros motores de navegador ou aparelhos físicos.

O pacote acadêmico contém esta pasta com código, imagens, SQL e este README. Não inclui relatórios internos, credenciais, arquivos de ambiente, banco em execução, logs ou ferramentas temporárias. Para o professor, basta extrair, preparar o banco e seguir a configuração acima.
