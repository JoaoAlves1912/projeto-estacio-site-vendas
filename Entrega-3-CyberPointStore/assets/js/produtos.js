const produtos = [];

const estadoCatalogo = {
    busca: "",
    categoria: "todos",
    ordem: "padrao"
};

const categoriasValidas = ["notebooks", "monitores", "perifericos", "audio"];
const gradeProdutos = document.querySelector("#catalogo-produtos");
const contadorProdutos = document.querySelector("#contador-produtos");
const mensagemSemResultados = document.querySelector("#mensagem-sem-resultados");
const campoBusca = document.querySelector("#busca");
const formularioBusca = document.querySelector(".busca");
const seletorOrdenacao = document.querySelector("#ordenar");
const botoesCategoria = document.querySelectorAll("[data-categoria]");

function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function formatarPreco(preco) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(preco);
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto) {
        elemento.textContent = texto;
    }

    return elemento;
}

function criarCardProduto(produto, categoriasComAncora) {
    const card = criarElemento("article", "card-produto card-catalogo");
    card.dataset.produtoId = produto.id;

    if (!categoriasComAncora.has(produto.categoria)) {
        card.id = produto.categoria;
        categoriasComAncora.add(produto.categoria);
    }

    const areaImagem = criarElemento("div", "imagem-produto");
    const imagem = document.createElement("img");
    imagem.src = produto.imagem;
    imagem.alt = produto.nome;
    areaImagem.append(imagem);

    const categoria = criarElemento("p", "categoria-card", produto.categoriaNome);
    const nome = criarElemento("h2", "", produto.nome);
    const descricao = criarElemento("p", "", produto.descricao);
    const preco = criarElemento("p", "preco", formatarPreco(produto.preco));
    const estoque = criarElemento("p", "estoque", `Estoque: ${produto.estoque}`);
    const produtoAtivo = produto.disponivel && produto.estoque > 0;
    const disponibilidade = criarElemento(
        "p",
        "disponibilidade",
        !produto.disponivel ? "Indisponível" : produto.estoque > 0 ? "Disponível" : "Sem estoque"
    );
    const botao = criarElemento(
        "a",
        "botao botao-azul",
        produtoAtivo ? "Tenho interesse" : "Indisponível"
    );
    botao.href = produtoAtivo ? "contatos.html" : "#";

    if (!produtoAtivo) {
        botao.setAttribute("aria-disabled", "true");
    }

    card.append(areaImagem, categoria, nome, descricao, preco, estoque, disponibilidade, botao);
    return card;
}

function filtrarEOrdenarProdutos() {
    const buscaNormalizada = normalizarTexto(estadoCatalogo.busca);
    const produtosFiltrados = produtos.filter((produto) => {
        const textoPesquisavel = normalizarTexto(
            `${produto.nome} ${produto.categoriaNome} ${produto.descricao}`
        );
        const correspondeBusca = textoPesquisavel.includes(buscaNormalizada);
        const correspondeCategoria = estadoCatalogo.categoria === "todos"
            || produto.categoria === estadoCatalogo.categoria;

        return correspondeBusca && correspondeCategoria;
    });

    if (estadoCatalogo.ordem === "menor-preco") {
        produtosFiltrados.sort((a, b) => a.preco - b.preco);
    }

    if (estadoCatalogo.ordem === "maior-preco") {
        produtosFiltrados.sort((a, b) => b.preco - a.preco);
    }

    return produtosFiltrados;
}

function atualizarFiltroAtivo() {
    botoesCategoria.forEach((botao) => {
        const estaAtivo = botao.dataset.categoria === estadoCatalogo.categoria;
        botao.classList.toggle("filtro-ativo", estaAtivo);
        botao.setAttribute("aria-pressed", String(estaAtivo));
    });
}

function atualizarCatalogo() {
    const produtosExibidos = filtrarEOrdenarProdutos();
    const categoriasComAncora = new Set();
    const fragmento = document.createDocumentFragment();

    produtosExibidos.forEach((produto) => {
        fragmento.append(criarCardProduto(produto, categoriasComAncora));
    });

    gradeProdutos.replaceChildren(fragmento);
    contadorProdutos.textContent = produtosExibidos.length === 1
        ? "1 produto selecionado"
        : `${produtosExibidos.length} produtos selecionados`;
    mensagemSemResultados.hidden = produtosExibidos.length !== 0;
    atualizarFiltroAtivo();
}

function atualizarParametroBusca() {
    const url = new URL(window.location.href);

    if (estadoCatalogo.busca.trim()) {
        url.searchParams.set("busca", estadoCatalogo.busca.trim());
    } else {
        url.searchParams.delete("busca");
    }

    window.history.replaceState({}, "", url);
}

function iniciarCatalogo() {
    if (!gradeProdutos || !contadorProdutos || !mensagemSemResultados || !campoBusca
        || !formularioBusca || !seletorOrdenacao) {
        return;
    }

    const parametros = new URLSearchParams(window.location.search);
    const buscaInicial = parametros.get("busca") || "";
    const categoriaInicial = window.location.hash.replace("#", "");

    estadoCatalogo.busca = buscaInicial;
    campoBusca.value = buscaInicial;

    if (categoriasValidas.includes(categoriaInicial)) {
        estadoCatalogo.categoria = categoriaInicial;
    }

    formularioBusca.addEventListener("submit", (evento) => {
        evento.preventDefault();
        estadoCatalogo.busca = campoBusca.value;
        atualizarParametroBusca();
        atualizarCatalogo();
    });

    campoBusca.addEventListener("input", () => {
        estadoCatalogo.busca = campoBusca.value;
        atualizarCatalogo();
    });

    botoesCategoria.forEach((botao) => {
        botao.addEventListener("click", () => {
            estadoCatalogo.categoria = botao.dataset.categoria;
            atualizarCatalogo();
        });
    });

    seletorOrdenacao.addEventListener("change", () => {
        estadoCatalogo.ordem = seletorOrdenacao.value;
        atualizarCatalogo();
    });

    atualizarCatalogo();
}

iniciarCatalogo();
