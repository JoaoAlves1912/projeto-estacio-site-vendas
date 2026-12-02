<?php

declare(strict_types=1);

require_once __DIR__ . '/../configuracao.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors', '0');

function responder(array $dados, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function corpoJson(): array
{
    $conteudo = file_get_contents('php://input');
    $dados = json_decode($conteudo ?: '', false);
    if (json_last_error() !== JSON_ERROR_NONE || !is_object($dados)) {
        responder(['erro' => 'Envie um objeto JSON válido.'], 400);
    }
    return (array) $dados;
}

function validarProduto(array $dados): array
{
    foreach (['nome', 'categoria', 'descricao', 'imagem'] as $campo) {
        if (!isset($dados[$campo]) || !is_string($dados[$campo])) {
            responder(['erro' => 'Nome, categoria, descrição e imagem devem ser textos.'], 422);
        }
    }
    foreach (['preco', 'estoque'] as $campo) {
        if (!isset($dados[$campo]) || (!is_int($dados[$campo]) && !is_float($dados[$campo]))) {
            responder(['erro' => 'Preço e estoque devem ser números.'], 422);
        }
    }
    if (!isset($dados['disponivel']) || !is_bool($dados['disponivel'])) {
        responder(['erro' => 'Disponibilidade deve ser true ou false.'], 422);
    }
    $nome = trim((string) ($dados['nome'] ?? ''));
    $categoria = trim((string) ($dados['categoria'] ?? ''));
    $descricao = trim((string) ($dados['descricao'] ?? ''));
    $preco = filter_var($dados['preco'] ?? null, FILTER_VALIDATE_FLOAT);
    $estoque = filter_var($dados['estoque'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 4294967295]]);
    $imagem = trim((string) ($dados['imagem'] ?? ''));
    $disponivel = filter_var($dados['disponivel'] ?? true, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
    $categorias = ['notebooks', 'monitores', 'perifericos', 'audio'];

    if ($nome === '' || mb_strlen($nome) > 120) {
        responder(['erro' => 'O nome deve ser informado e ter no máximo 120 caracteres.'], 422);
    }
    if (!in_array($categoria, $categorias, true)) {
        responder(['erro' => 'A categoria informada é inválida.'], 422);
    }
    if ($descricao === '' || mb_strlen($descricao) > 255) {
        responder(['erro' => 'A descrição deve ser informada e ter no máximo 255 caracteres.'], 422);
    }
    if ($preco === false || !is_finite($preco) || $preco < 0 || $preco > 99999999.99
        || abs($preco * 100 - round($preco * 100)) > 0.000001) {
        responder(['erro' => 'O preço informado é inválido.'], 422);
    }
    if ($estoque === false) {
        responder(['erro' => 'O estoque deve ser um número inteiro não negativo.'], 422);
    }
    if (strlen($imagem) > 180 || !preg_match('/^assets\/[a-z0-9_-]+\.(svg|png|jpe?g|webp|gif)$/i', $imagem)
        || !is_file(__DIR__ . '/../' . $imagem)) {
        responder(['erro' => 'O caminho da imagem é inválido.'], 422);
    }

    return [$nome, $categoria, $descricao, number_format((float) $preco, 2, '.', ''), $estoque, $imagem, (int) $disponivel];
}

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

if (!in_array($metodo, ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], true)) {
    header('Allow: GET, POST, PUT, PATCH, DELETE');
    responder(['erro' => 'Método HTTP não permitido.'], 405);
}
if ((isset($_GET['id']) && !$id) || (in_array($metodo, ['PUT', 'PATCH', 'DELETE'], true) && !$id)) {
    responder(['erro' => 'Informe um id inteiro positivo.'], 400);
}

try {
    $pdo = conectarBanco();

    if ($metodo === 'GET') {
        if ($id) {
            $consulta = $pdo->prepare('SELECT id, nome, categoria, descricao, preco, estoque, imagem, disponivel FROM produtos WHERE id = :id');
            $consulta->execute(['id' => $id]);
            $produto = $consulta->fetch();
            if (!$produto) {
                responder(['erro' => 'Produto não encontrado.'], 404);
            }
            responder(['produto' => $produto]);
        }
        $consulta = $pdo->query('SELECT id, nome, categoria, descricao, preco, estoque, imagem, disponivel FROM produtos ORDER BY id');
        responder(['produtos' => $consulta->fetchAll()]);
    }

    if ($metodo === 'POST') {
        [$nome, $categoria, $descricao, $preco, $estoque, $imagem, $disponivel] = validarProduto(corpoJson());
        $consulta = $pdo->prepare('INSERT INTO produtos (nome, categoria, descricao, preco, estoque, imagem, disponivel) VALUES (:nome, :categoria, :descricao, :preco, :estoque, :imagem, :disponivel)');
        $consulta->execute(compact('nome', 'categoria', 'descricao', 'preco', 'estoque', 'imagem', 'disponivel'));
        responder(['mensagem' => 'Produto criado com sucesso.', 'id' => (int) $pdo->lastInsertId()], 201);
    }

    if ($metodo === 'PUT' || $metodo === 'PATCH') {
        if (!$id) {
            responder(['erro' => 'O id do produto é obrigatório.'], 400);
        }
        [$nome, $categoria, $descricao, $preco, $estoque, $imagem, $disponivel] = validarProduto(corpoJson());
        $consulta = $pdo->prepare('UPDATE produtos SET nome = :nome, categoria = :categoria, descricao = :descricao, preco = :preco, estoque = :estoque, imagem = :imagem, disponivel = :disponivel WHERE id = :id');
        $consulta->execute(compact('nome', 'categoria', 'descricao', 'preco', 'estoque', 'imagem', 'disponivel', 'id'));
        if ($consulta->rowCount() === 0) {
            $verificacao = $pdo->prepare('SELECT id FROM produtos WHERE id = :id');
            $verificacao->execute(['id' => $id]);
            if (!$verificacao->fetch()) {
                responder(['erro' => 'Produto não encontrado.'], 404);
            }
        }
        responder(['mensagem' => 'Produto atualizado com sucesso.']);
    }

    if ($metodo === 'DELETE') {
        if (!$id) {
            responder(['erro' => 'O id do produto é obrigatório.'], 400);
        }
        $consulta = $pdo->prepare('DELETE FROM produtos WHERE id = :id');
        $consulta->execute(['id' => $id]);
        if ($consulta->rowCount() === 0) {
            responder(['erro' => 'Produto não encontrado.'], 404);
        }
        responder(['mensagem' => 'Produto removido com sucesso.']);
    }

    responder(['erro' => 'Método HTTP não permitido.'], 405);
} catch (Throwable $erro) {
    responder(['erro' => 'Não foi possível acessar o banco de dados.'], 500);
}
