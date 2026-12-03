# CyberPointStore

Loja virtual acadêmica desenvolvida para a Estácio. A terceira entrega reúne catálogo conectado ao banco de dados e painel administrativo para demonstrar o gerenciamento de produtos.

## O que é necessário

- Windows 10 ou Windows 11 (instruções principais abaixo);
- PHP 8.1 ou superior, com `pdo_mysql` e `mbstring` habilitados;
- MySQL Community Server 8.0 ou superior e o cliente `mysql`;
- Navegador atualizado.

Não é necessário VS Code, Composer, npm ou qualquer framework. O projeto não lê arquivos `.env`: as configurações são recebidas pelas variáveis de ambiente do processo PHP.

## Instalação no Windows

### 1. Instalar o PHP

1. Baixe uma distribuição oficial do PHP para Windows em [windows.php.net/download](https://windows.php.net/download/). Prefira uma versão 8.1 ou superior **Non Thread Safe (NTS)** em ZIP, compatível com a arquitetura do Windows.
2. Instale o [Microsoft Visual C++ Redistributable](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist) correspondente à arquitetura do PHP, se ainda não estiver instalado.
3. Extraia o PHP, por exemplo, em `C:\PHP`.
4. Copie `php.ini-development` para `php.ini` e abra o novo arquivo.
5. Em `php.ini`, confirme ou ajuste `extension_dir = "ext"` e habilite estas extensões removendo o `;` do início das linhas:

   ```ini
   extension=pdo_mysql
   extension=mbstring
   ```

6. Adicione `C:\PHP` ao `Path` do Windows e abra um novo terminal.

Verifique no PowerShell:

```powershell
php --version
php -m | Select-String 'PDO|pdo_mysql|mbstring'
```

Verifique no CMD:

```cmd
php --version
php -m | findstr /I "PDO pdo_mysql mbstring"
```

O comando deve localizar `php.exe` e a lista deve conter `PDO`, `pdo_mysql` e `mbstring`.

### 2. Instalar o MySQL

1. Baixe o [MySQL Community Server para Windows](https://dev.mysql.com/downloads/mysql/) e execute o instalador oficial.
2. Durante a instalação, defina a senha da conta administrativa `root` e mantenha o serviço MySQL habilitado para iniciar com o Windows.
3. Use a porta padrão `3306`, salvo se ela já estiver ocupada.
4. Confirme que o cliente está no `Path` abrindo um novo terminal:

PowerShell:

```powershell
mysql --version
```

CMD:

```cmd
mysql --version
```

Se `mysql` não for reconhecido, adicione ao `Path` a pasta `bin` da instalação, normalmente semelhante a `C:\Program Files\MySQL\MySQL Server 8.0\bin`, e abra outro terminal.

### 3. Extrair a entrega

Baixe o ZIP da [Release v3.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v3.0.0), extraia-o para uma pasta sem espaços ou acentos, se possível, e entre na pasta `Entrega-3-CyberPointStore`.

PowerShell:

```powershell
Set-Location 'C:\caminho\para\Entrega-3-CyberPointStore'
```

CMD:

```cmd
cd /d C:\caminho\para\Entrega-3-CyberPointStore
```

### 4. Importar o banco de dados

O arquivo `database\cyberpointstore.sql` é um instalador inicial. Ele cria o banco `cyberpointstore`, a tabela `produtos` e seis produtos de demonstração. Não o importe novamente sobre uma instalação já inicializada.

No **PowerShell**, execute na pasta da entrega:

```powershell
Get-Content -Raw .\database\cyberpointstore.sql | mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p
```

No **CMD**, execute na pasta da entrega:

```cmd
type database\cyberpointstore.sql | mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p
```

Digite a senha do `root` quando solicitado. Se o seu MySQL estiver em outra porta, substitua `3306` nos comandos.

Depois, crie uma conta exclusiva para a aplicação. Entre no cliente MySQL:

```text
mysql -h 127.0.0.1 -P 3306 -u root -p
```

No prompt do MySQL, execute uma vez, usando uma senha criada por você:

```sql
CREATE USER 'cyberpoint_app'@'localhost' IDENTIFIED BY 'SUA_SENHA_LOCAL';
GRANT SELECT, INSERT, UPDATE, DELETE ON cyberpointstore.produtos TO 'cyberpoint_app'@'localhost';
FLUSH PRIVILEGES;
SELECT COUNT(*) FROM cyberpointstore.produtos;
```

O último comando deve retornar `6` em uma instalação nova. Não coloque essa senha em arquivos do projeto ou no Git.

## Executar no Windows

As variáveis devem ser definidas no mesmo terminal que inicia o PHP. Os valores abaixo correspondem a uma instalação MySQL convencional na porta `3306`.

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

Mantenha essa janela aberta enquanto usar a aplicação. Para interromper o servidor, pressione `Ctrl+C`. As variáveis definidas com `set` ou `$env:` valem apenas para a janela atual e não são gravadas no repositório.

## Variáveis de ambiente reais

Estas são as variáveis lidas por `configuracao.php`:

| Variável | Padrão no código | Uso |
|---|---|---|
| `CYBERPOINT_DB_HOST` | `127.0.0.1` | Endereço do MySQL |
| `CYBERPOINT_DB_PORT` | `3307` | Porta do MySQL; use `3306` na instalação convencional do Windows |
| `CYBERPOINT_DB_NAME` | `cyberpointstore` | Nome do banco |
| `CYBERPOINT_DB_USER` | `cyberpoint_app` | Usuário da aplicação |
| `CYBERPOINT_DB_PASSWORD` | sem padrão; obrigatória | Senha do usuário da aplicação |

O valor da senha não pode ficar vazio. `CYBERPOINT_DB_PORT` deve ser numérica; o host e o nome do banco também passam por validação. Se você fechar o terminal, defina as variáveis novamente antes de iniciar o PHP.

## Endereços da aplicação

Com o servidor PHP em execução:

- Início: <http://127.0.0.1:8000/index.html>
- Catálogo conectado: <http://127.0.0.1:8000/produto.html>
- Painel administrativo: <http://127.0.0.1:8000/admin.html>
- Produtos no painel: <http://127.0.0.1:8000/admin.html#produtos>
- API JSON: <http://127.0.0.1:8000/api/produtos.php>

O painel não exige login. Para a demonstração, cadastre um produto temporário, consulte e edite-o e, ao final, exclua apenas esse produto. Preserve os seis produtos iniciais.

## Alternativas

### Linux e macOS

Instale PHP 8.1+, MySQL 8+ e as extensões `pdo_mysql` e `mbstring` pelo gerenciador do sistema. Na pasta da entrega, importe o SQL com:

```bash
mysql --default-character-set=utf8mb4 -h 127.0.0.1 -P 3306 -u root -p < database/cyberpointstore.sql
```

Defina as mesmas cinco variáveis com `export` e inicie:

```bash
export CYBERPOINT_DB_HOST=127.0.0.1
export CYBERPOINT_DB_PORT=3306
export CYBERPOINT_DB_NAME=cyberpointstore
export CYBERPOINT_DB_USER=cyberpoint_app
export CYBERPOINT_DB_PASSWORD='SUA_SENHA_LOCAL'
php -S 127.0.0.1:8000 -t .
```

### WSL

Use os comandos Linux dentro da distribuição WSL, apontando para o caminho montado em `/mnt/c/...`. A porta e as cinco variáveis seguem a mesma regra. WSL não é necessário para o fluxo nativo do Windows.

### Docker

Docker é opcional. Se você já tiver um MySQL em container publicado no host, use a porta publicada pelo container (o ambiente de desenvolvimento deste projeto usava `3307`) em `CYBERPOINT_DB_PORT` e nos comandos `mysql`. O pacote não exige Docker nem inclui um container obrigatório; não remova volumes ou bancos existentes sem confirmar o ambiente.

## Entregas e Releases

- [Entrega 1 — v1.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v1.0.0)
- [Entrega 2 — v2.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v2.0.0)
- [Entrega 3 — v3.0.0](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/tag/v3.0.0)
- [Download direto do pacote da terceira entrega](https://github.com/JoaoAlves1912/projeto-estacio-site-vendas/releases/download/v3.0.0/CyberPointStore-Entrega-3.zip)

## Limitações

O painel e a API não têm autenticação, autorização, CSRF ou HTTPS. Use-os somente em ambiente local confiável; não publique o painel na internet. Os formulários de cliente e contato são demonstrativos e não armazenam dados. Não há pedidos, pagamentos, login, carrinho ou upload de imagens.

## Validação desta documentação

Neste ambiente foram confirmados os nomes das variáveis no código, os caminhos dos arquivos, a existência das páginas e a sintaxe dos exemplos de comandos. A execução completa do MySQL, a importação efetiva do banco e o acesso HTTP dependem de PHP/MySQL instalados e não foram realizados aqui. Os comandos específicos de WSL, Docker, Linux e macOS também não foram testados nesta máquina Windows.
