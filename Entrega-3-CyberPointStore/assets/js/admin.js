const endpointProdutos = "api/produtos.php";
const formularioProduto = document.querySelector("#formulario-produto");
const listaProdutos = document.querySelector("#lista-produtos");
const feedbackAdmin = document.querySelector("#feedback-admin");
const cancelarEdicao = document.querySelector("#cancelar-edicao");
const botaoSalvar = document.querySelector("#salvar-produto");
const botaoAtualizar = document.querySelector("#atualizar-dados");
const categorias = { notebooks: "Notebooks", monitores: "Monitores", perifericos: "Periféricos", audio: "Áudio" };
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
let produtosAdmin = [];
let operacaoEmCurso = false;

function mostrarFeedback(mensagem, erro = false) {
    feedbackAdmin.hidden = false;
    feedbackAdmin.textContent = mensagem;
    feedbackAdmin.className = "feedback-admin " + (erro ? "erro" : "sucesso");
    feedbackAdmin.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function requisitar(url, opcoes = {}) {
    let resposta;
    try {
        resposta = await fetch(url, { cache: "no-store", ...opcoes });
    } catch {
        throw new Error("Não foi possível conectar ao servidor. Verifique a conexão antes de tentar novamente.");
    }
    let dados;
    try {
        dados = await resposta.json();
    } catch {
        throw new Error("O servidor retornou uma resposta inválida. Verifique se o PHP está ativo.");
    }
    if (!resposta.ok) throw new Error(dados.erro || "Não foi possível concluir a operação.");
    return dados;
}

function mostrarSecao() {
    const secao = window.location.hash === "#produtos" ? "produtos" : "dashboard";
    document.querySelector("#dashboard").hidden = secao !== "dashboard";
    document.querySelector("#produtos").hidden = secao !== "produtos";
    document.querySelectorAll("[data-secao]").forEach((link) => {
        if (link.dataset.secao === secao) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
}

function atualizarIndicadores() {
    document.querySelector("#total-produtos").textContent = produtosAdmin.length;
    document.querySelector("#total-disponiveis").textContent = produtosAdmin.filter((p) => Number(p.disponivel) === 1 && Number(p.estoque) > 0).length;
    document.querySelector("#total-sem-estoque").textContent = produtosAdmin.filter((p) => Number(p.estoque) === 0).length;
    const centavos = produtosAdmin.reduce((total, p) => total + Math.round(Number(p.preco) * 100) * Number(p.estoque), 0);
    document.querySelector("#valor-estoque").textContent = moeda.format(centavos / 100);
}

function normalizar(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function dadosDoFormulario() {
    return {
        nome: document.querySelector("#produto-nome").value.trim(),
        categoria: document.querySelector("#produto-categoria").value,
        descricao: document.querySelector("#produto-descricao").value.trim(),
        preco: Number(document.querySelector("#produto-preco").value),
        estoque: Number(document.querySelector("#produto-estoque").value),
        imagem: document.querySelector("#produto-imagem").value.trim(),
        disponivel: document.querySelector("#produto-disponivel").checked
    };
}

function limparFormulario() {
    formularioProduto.reset();
    document.querySelector("#produto-id").value = "";
    document.querySelector("#titulo-formulario").textContent = "Cadastrar produto";
    botaoSalvar.textContent = "Cadastrar produto";
    cancelarEdicao.hidden = true;
}

function preencherFormulario(produto) {
    document.querySelector("#produto-id").value = produto.id;
    for (const campo of ["nome", "categoria", "descricao", "preco", "estoque", "imagem"]) {
        document.querySelector("#produto-" + campo).value = produto[campo];
    }
    document.querySelector("#produto-disponivel").checked = Boolean(Number(produto.disponivel));
    document.querySelector("#titulo-formulario").textContent = "Editar produto";
    botaoSalvar.textContent = "Salvar alterações";
    cancelarEdicao.hidden = false;
    document.querySelector("#produto-nome").focus();
}

function criarCelula(texto) {
    const celula = document.createElement("td");
    celula.textContent = texto;
    return celula;
}

function renderizarProdutos() {
    const busca = normalizar(document.querySelector("#busca-admin").value);
    const categoria = document.querySelector("#filtro-categoria").value;
    const filtrados = produtosAdmin.filter((p) => normalizar(p.nome).includes(busca) && (categoria === "todos" || p.categoria === categoria));
    listaProdutos.replaceChildren();
    document.querySelector("#contagem-lista").textContent = filtrados.length + " de " + produtosAdmin.length + " produtos";
    document.querySelector("#lista-vazia").hidden = filtrados.length !== 0;
    filtrados.forEach((produto) => {
        const linha = document.createElement("tr");
        linha.append(criarCelula(produto.nome), criarCelula(categorias[produto.categoria]), criarCelula(moeda.format(produto.preco)), criarCelula(String(produto.estoque)));
        const situacao = criarCelula("");
        const selo = document.createElement("span");
        const ativo = Number(produto.disponivel) === 1;
        const semEstoque = Number(produto.estoque) === 0;
        selo.className = "situacao" + (!ativo ? " inativo" : semEstoque ? " sem-estoque" : "");
        selo.textContent = !ativo ? "Inativo" : semEstoque ? "Sem estoque" : "Disponível";
        situacao.append(selo);
        const acoes = criarCelula("");
        const grupo = document.createElement("div");
        grupo.className = "acoes";
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "editar";
        editar.textContent = "Editar";
        editar.disabled = operacaoEmCurso;
        editar.addEventListener("click", () => preencherFormulario(produto));
        const excluir = document.createElement("button");
        excluir.type = "button";
        excluir.className = "excluir";
        excluir.textContent = "Excluir";
        excluir.disabled = operacaoEmCurso;
        excluir.addEventListener("click", () => excluirProduto(produto).catch((erro) => mostrarFeedback(erro.message, true)));
        grupo.append(editar, excluir);
        acoes.append(grupo);
        linha.append(situacao, acoes);
        listaProdutos.append(linha);
    });
}

async function consultarProdutos() {
    botaoAtualizar.disabled = true;
    document.querySelector("#estado-dados").textContent = "Consultando produtos…";
    try {
        const dados = await requisitar(endpointProdutos);
        if (!Array.isArray(dados.produtos)) throw new Error("A resposta do catálogo está incompleta.");
        produtosAdmin = dados.produtos;
        atualizarIndicadores();
        renderizarProdutos();
        document.querySelector("#estado-dados").textContent = "Dados do banco atualizados às " + new Date().toLocaleTimeString("pt-BR") + ".";
    } catch (erro) {
        produtosAdmin = [];
        listaProdutos.replaceChildren();
        document.querySelectorAll(".indicador strong").forEach((el) => { el.textContent = "—"; });
        document.querySelector("#contagem-lista").textContent = "Consulta indisponível";
        document.querySelector("#lista-vazia").hidden = true;
        document.querySelector("#estado-dados").textContent = "Dados indisponíveis. Use Atualizar dados para tentar novamente.";
        throw erro;
    } finally {
        botaoAtualizar.disabled = operacaoEmCurso;
    }
}

function definirOcupado(ocupado) {
    operacaoEmCurso = ocupado;
    formularioProduto.querySelectorAll("input, select, textarea, button").forEach((el) => { el.disabled = ocupado; });
    document.querySelector("#novo-produto").disabled = ocupado;
    botaoAtualizar.disabled = ocupado;
    listaProdutos.querySelectorAll("button").forEach((el) => { el.disabled = ocupado; });
    formularioProduto.setAttribute("aria-busy", String(ocupado));
}

async function atualizarAposOperacao(mensagem) {
    try {
        await consultarProdutos();
        mostrarFeedback(mensagem);
    } catch {
        mostrarFeedback(mensagem + " Porém, a lista não pôde ser atualizada. Clique em Atualizar dados.", true);
    }
}

async function salvarProduto(evento) {
    evento.preventDefault();
    if (operacaoEmCurso || !formularioProduto.reportValidity()) return;
    const produto = dadosDoFormulario();
    if (!produto.nome || !produto.descricao) throw new Error("Informe nome e descrição, sem usar apenas espaços.");
    if (!/^assets\/[a-z0-9_-]+\.(svg|png|jpe?g|webp|gif)$/i.test(produto.imagem)) {
        throw new Error("Informe uma imagem local em assets/, como assets/notebook.svg.");
    }
    const id = document.querySelector("#produto-id").value;
    definirOcupado(true);
    botaoSalvar.textContent = "Salvando…";
    try {
        const dados = await requisitar(id ? endpointProdutos + "?id=" + id : endpointProdutos, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(produto)
        });
        limparFormulario();
        await atualizarAposOperacao(dados.mensagem);
    } finally {
        definirOcupado(false);
        botaoSalvar.textContent = document.querySelector("#produto-id").value ? "Salvar alterações" : "Cadastrar produto";
    }
}

async function excluirProduto(produto) {
    if (operacaoEmCurso || !window.confirm('Excluir "' + produto.nome + '"? Esta ação não pode ser desfeita.')) return;
    definirOcupado(true);
    try {
        const dados = await requisitar(endpointProdutos + "?id=" + produto.id, { method: "DELETE" });
        if (document.querySelector("#produto-id").value === String(produto.id)) limparFormulario();
        await atualizarAposOperacao(dados.mensagem);
    } finally {
        definirOcupado(false);
    }
}

formularioProduto.addEventListener("submit", (evento) => salvarProduto(evento).catch((erro) => mostrarFeedback(erro.message, true)));
cancelarEdicao.addEventListener("click", () => { limparFormulario(); mostrarFeedback("Edição cancelada. Nenhuma alteração foi enviada."); });
document.querySelector("#novo-produto").addEventListener("click", () => { limparFormulario(); feedbackAdmin.hidden = true; document.querySelector("#produto-nome").focus(); });
document.querySelector("#busca-admin").addEventListener("input", renderizarProdutos);
document.querySelector("#filtro-categoria").addEventListener("change", renderizarProdutos);
botaoAtualizar.addEventListener("click", () => { feedbackAdmin.hidden = true; consultarProdutos().catch((erro) => mostrarFeedback(erro.message, true)); });
window.addEventListener("hashchange", mostrarSecao);
mostrarSecao();
consultarProdutos().catch((erro) => mostrarFeedback(erro.message, true));
