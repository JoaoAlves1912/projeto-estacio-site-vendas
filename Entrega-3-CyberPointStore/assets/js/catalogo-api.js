const endpointCatalogo = "api/produtos.php";

async function carregarCatalogoDoBanco() {
    const grade = document.querySelector("#catalogo-produtos");
    if (!grade) {
        return;
    }
    try {
        const resposta = await fetch(endpointCatalogo);
        const dados = await resposta.json();
        if (!resposta.ok) {
            throw new Error(dados.erro || "Não foi possível carregar o catálogo.");
        }
        const produtosBanco = dados.produtos.map((produto) => ({
            id: Number(produto.id),
            nome: produto.nome,
            categoria: produto.categoria,
            categoriaNome: { notebooks: "Notebooks", monitores: "Monitores", perifericos: "Periféricos", audio: "Áudio" }[produto.categoria],
            descricao: produto.descricao,
            preco: Number(produto.preco),
            estoque: Number(produto.estoque),
            imagem: produto.imagem,
            disponivel: Boolean(Number(produto.disponivel))
        }));
        produtos.splice(0, produtos.length, ...produtosBanco);
        atualizarCatalogo();
    } catch (erro) {
        produtos.splice(0, produtos.length);
        atualizarCatalogo();
        const mensagem = document.querySelector("#mensagem-sem-resultados");
        if (mensagem) {
            mensagem.hidden = false;
            mensagem.textContent = "Catálogo indisponível. Verifique a conexão com o banco de dados.";
        }
    }
}

carregarCatalogoDoBanco();
