# CyberPointStore

Loja virtual acadêmica desenvolvida para a Estácio. A terceira entrega reúne catálogo conectado ao banco de dados e painel administrativo para demonstrar o gerenciamento de produtos.

## Tecnologias

- HTML5, CSS3 e JavaScript no front-end;
- PHP 8 com PDO na API;
- MySQL 8 para persistência;
- Fetch API para comunicação assíncrona (AJAX).

## Funcionalidades

- Catálogo com pesquisa, filtro por categoria e ordenação por preço;
- Cadastro, consulta, edição e exclusão de produtos;
- Dashboard administrativo com indicadores e atualização sem recarregar a página;
- Validação no navegador e no servidor;
- Formulários de cliente e contato demonstrativos, sem persistência.

## Estrutura

```text
Entrega-3-CyberPointStore/  versão principal: HTML, CSS, JS, PHP, SQL e instruções
```

A pasta principal inclui `api/`, `assets/`, `database/` e `scripts/`. O arquivo `database/cyberpointstore.sql` cria o banco, a tabela e seis produtos de exemplo. As duas entregas anteriores são preservadas em seus snapshots e tags de versão.

## Requisitos acadêmicos

| Requisito | Atendimento |
|---|---|
| HTML, CSS e JavaScript | Interface e validações do catálogo e painel |
| PHP | API de produtos |
| MySQL via PDO | Persistência com consultas preparadas |
| Cadastro, consulta, edição e exclusão | Operações CRUD pela API e pelo painel |
| Comunicação AJAX | Fetch API com respostas JSON |
| Apresentação do sistema funcionando | Catálogo e painel administrativo locais |

## Instalação e execução

Requisitos: PHP 8 ou superior com extensões `pdo_mysql` e `mbstring`, MySQL 8 e um navegador atualizado. Não há dependências JavaScript para instalar.

1. Instale e inicie o MySQL. Extraia a terceira entrega e abra um terminal na pasta `Entrega-3-CyberPointStore`.
2. Importe o banco inicial. No Linux/macOS ou WSL:

   ```bash
   mysql -u root -p < database/cyberpointstore.sql
   ```

   No Windows, abra o cliente MySQL e execute `SOURCE C:/caminho/Entrega-3-CyberPointStore/database/cyberpointstore.sql;`.

   O script é de instalação inicial. Ele cria `cyberpointstore`, `produtos` e os seis registros de demonstração. Não o reimporte sobre uma tabela já existente.

3. Crie uma conta MySQL exclusiva para a aplicação e conceda acesso apenas à tabela `cyberpointstore.produtos`. Exemplo, executado pelo administrador do MySQL:

   ```sql
   CREATE USER 'cyberpoint_app'@'localhost' IDENTIFIED BY 'DEFINA_UMA_SENHA_LOCAL';
   GRANT SELECT, INSERT, UPDATE, DELETE ON cyberpointstore.produtos TO 'cyberpoint_app'@'localhost';
   ```

   Use uma senha própria no seu ambiente. Se o PHP se conectar por outro host, ajuste o host da conta para corresponder à conexão.

4. Na mesma sessão de terminal, defina a senha e inicie o servidor PHP na pasta da terceira entrega:

   ```bash
   export CYBERPOINT_DB_PASSWORD='sua-senha-local'
   # Use 3306 para MySQL convencional; o padrão configurado é 3307.
   export CYBERPOINT_DB_PORT=3306
   php -S 127.0.0.1:8000
   ```

   No PowerShell, defina as variáveis com `$env:CYBERPOINT_DB_PASSWORD='sua-senha-local'` e `$env:CYBERPOINT_DB_PORT='3306'`, depois execute `php -S 127.0.0.1:8000`.

5. Acesse `http://127.0.0.1:8000/index.html`. A configuração aceita `CYBERPOINT_DB_HOST`, `CYBERPOINT_DB_PORT`, `CYBERPOINT_DB_NAME`, `CYBERPOINT_DB_USER` e `CYBERPOINT_DB_PASSWORD`; veja [as instruções completas da entrega 3](Entrega-3-CyberPointStore/README.md).

## Acesso à avaliação

- Início: `http://127.0.0.1:8000/index.html`
- Catálogo conectado: `http://127.0.0.1:8000/produto.html`
- Painel administrativo: `http://127.0.0.1:8000/admin.html`
- API JSON: `http://127.0.0.1:8000/api/produtos.php`

O painel não exige login. Para demonstrar o CRUD, cadastre um produto temporário, consulte e edite esse registro e, ao final, exclua somente o produto temporário. Os seis registros iniciais podem permanecer intactos.

## Entregas e Releases

- [Entrega 1 — v1.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v1.0.0)
- [Entrega 2 — v2.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v2.0.0)
- [Entrega 3 — v3.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v3.0.0)

Download direto do pacote da terceira entrega: [CyberPointStore-Entrega-3.zip](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/download/v3.0.0/CyberPointStore-Entrega-3.zip).

## Limitações

O painel é uma demonstração local sem autenticação, autorização, CSRF ou HTTPS; não deve ser publicado aberto na internet. Os formulários de cliente e contato não enviam nem armazenam dados. A página inicial contém destaques estáticos; o catálogo completo consulta o banco. Não há pedidos, pagamentos, upload de imagens, paginação ou sincronização automática entre abas.
