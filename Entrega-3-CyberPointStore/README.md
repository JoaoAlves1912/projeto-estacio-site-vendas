# CyberPointStore — Entrega 3

Projeto acadêmico de Desenvolvimento Full Stack da Estácio. Esta entrega integra o catálogo HTML/CSS/JavaScript a uma API PHP com PDO e banco MySQL, permitindo cadastrar, consultar, editar e excluir produtos com Fetch API/AJAX.

## Requisitos

- Windows 10 ou Windows 11 (fluxo principal deste manual);
- PHP 8.1 ou superior, com `pdo_mysql` e `mbstring` habilitados;
- MySQL Community Server 8.0 ou superior e cliente `mysql`;
- Navegador atualizado.

Não é necessário VS Code, Composer, npm ou framework. O projeto não lê `.env`; a configuração vem das variáveis de ambiente do processo PHP.

## Instalação no Windows

### PHP

1. Baixe o PHP 8.1+ ZIP para Windows em [windows.php.net/download](https://windows.php.net/download/), preferencialmente Non Thread Safe (NTS), e extraia-o, por exemplo, em `C:\PHP`.
2. Instale o [Microsoft Visual C++ Redistributable](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist) compatível com a arquitetura do PHP.
3. Copie `php.ini-development` para `php.ini`. Em `php.ini`, confirme `extension_dir = "ext"` e habilite `extension=pdo_mysql` e `extension=mbstring` removendo o `;` inicial.
4. Adicione `C:\PHP` ao `Path` do Windows e abra um novo terminal.

PowerShell:

```powershell
php --version
php -m | Select-String 'PDO|pdo_mysql|mbstring'
```

CMD:

```cmd
php --version
php -m | findstr /I "PDO pdo_mysql mbstring"
```

### MySQL

Instale o [MySQL Community Server para Windows](https://dev.mysql.com/downloads/mysql/), defina a senha de `root`, mantenha o serviço ativo e use a porta `3306`, salvo se ela estiver ocupada. Confirme `mysql --version`. Se o comando não for localizado, adicione a pasta `bin` do MySQL ao `Path` e abra outro terminal.

Extraia o ZIP completo da entrega e abra o terminal na pasta `Entrega-3-CyberPointStore`.

PowerShell:

```powershell
Set-Location 'C:\caminho\para\Entrega-3-CyberPointStore'
Get-Content -Raw .\database\cyberpointstore.sql | mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p
```

CMD:

```cmd
cd /d C:\caminho\para\Entrega-3-CyberPointStore
type database\cyberpointstore.sql | mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p
```

O SQL é um instalador inicial: cria `cyberpointstore`, `produtos` e seis registros. Não o reimporte sobre uma tabela existente.

No cliente MySQL, crie a conta da aplicação uma única vez:

```sql
CREATE USER 'cyberpoint_app'@'localhost' IDENTIFIED BY 'SUA_SENHA_LOCAL';
GRANT SELECT, INSERT, UPDATE, DELETE ON cyberpointstore.produtos TO 'cyberpoint_app'@'localhost';
FLUSH PRIVILEGES;
SELECT COUNT(*) FROM cyberpointstore.produtos;
```

O resultado inicial deve ser `6`. Use uma senha própria e nunca a grave no projeto.

## Executar no Windows

Defina as variáveis no mesmo terminal que inicia o PHP. Para MySQL nativo na porta padrão, use `3306`.

### PowerShell

```powershell
$env:CYBERPOINT_DB_HOST = '127.0.0.1'
$env:CYBERPOINT_DB_PORT = '3306'
$env:CYBERPOINT_DB_NAME = 'cyberpointstore'
$env:CYBERPOINT_DB_USER = 'cyberpoint_app'
$env:CYBERPOINT_DB_PASSWORD = 'SUA_SENHA_LOCAL'
php -S 127.0.0.1:8000 -t .
```

### CMD

```cmd
set "CYBERPOINT_DB_HOST=127.0.0.1"
set "CYBERPOINT_DB_PORT=3306"
set "CYBERPOINT_DB_NAME=cyberpointstore"
set "CYBERPOINT_DB_USER=cyberpoint_app"
set "CYBERPOINT_DB_PASSWORD=SUA_SENHA_LOCAL"
php -S 127.0.0.1:8000 -t .
```

Para parar, pressione `Ctrl+C`. As variáveis não são persistentes nem são lidas de `.env`.

## Variáveis usadas pelo projeto

`configuracao.php` lê estas variáveis com estes padrões:

| Variável | Padrão | Função |
|---|---|---|
| `CYBERPOINT_DB_HOST` | `127.0.0.1` | Host do MySQL |
| `CYBERPOINT_DB_PORT` | `3307` | Porta do MySQL; use `3306` no Windows nativo |
| `CYBERPOINT_DB_NAME` | `cyberpointstore` | Banco |
| `CYBERPOINT_DB_USER` | `cyberpoint_app` | Usuário |
| `CYBERPOINT_DB_PASSWORD` | obrigatório, sem padrão | Senha |

A senha não pode ser vazia. A porta deve ser numérica. As variáveis precisam estar disponíveis no processo que executa `php -S`.

## Endereços

- Início: <http://127.0.0.1:8000/index.html>
- Catálogo: <http://127.0.0.1:8000/produto.html>
- Painel administrativo: <http://127.0.0.1:8000/admin.html>
- Produtos: <http://127.0.0.1:8000/admin.html#produtos>
- API: <http://127.0.0.1:8000/api/produtos.php>

Para avaliar o CRUD, mantenha os seis registros iniciais, crie um produto temporário, edite-o e exclua somente esse produto.

## Alternativas

Em Linux e macOS, instale PHP 8.1+, MySQL 8+ e `pdo_mysql`/`mbstring`; use `mysql ... < database/cyberpointstore.sql`, defina as cinco variáveis com `export` e execute `php -S 127.0.0.1:8000 -t .`.

No WSL, use os mesmos comandos Linux e o caminho `/mnt/c/...`. WSL não é necessário no Windows nativo.

Docker também é opcional. Se um container MySQL já publicar `3307` no host, use `CYBERPOINT_DB_PORT=3307`; o pacote não exige Docker nem um container específico. Não remova volumes ou bancos existentes sem confirmar o ambiente.

## Estrutura e limitações

`api/produtos.php` implementa o CRUD; `configuracao.php` abre a conexão PDO; `database/cyberpointstore.sql` cria o banco; `assets/` contém imagens, CSS e JavaScript; `admin.html` é o painel. A API e o painel não têm autenticação, autorização, CSRF ou HTTPS e devem ser usados apenas localmente. Cliente e contato são demonstrativos e não armazenam dados.

## Validação

Foram conferidos os nomes das variáveis, os caminhos, as páginas e os exemplos de comandos. A execução efetiva do MySQL, a importação do banco e o acesso HTTP não foram realizados neste ambiente; os comandos de Linux, macOS, WSL e Docker também não foram testados aqui.
