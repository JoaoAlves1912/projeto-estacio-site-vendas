const mensagemSucesso = "Formulário validado com sucesso. Esta é uma demonstração acadêmica; nenhum dado foi enviado ou armazenado.";

function somenteDigitos(valor) {
    return valor.replace(/\D/g, "");
}

function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function cpfValido(cpfInformado) {
    const cpf = somenteDigitos(cpfInformado);

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    function calcularDigito(tamanho) {
        let soma = 0;

        for (let indice = 0; indice < tamanho; indice += 1) {
            soma += Number(cpf[indice]) * (tamanho + 1 - indice);
        }

        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    }

    return calcularDigito(9) === Number(cpf[9])
        && calcularDigito(10) === Number(cpf[10]);
}

function telefoneValido(telefone) {
    const quantidadeDigitos = somenteDigitos(telefone).length;
    return quantidadeDigitos === 10 || quantidadeDigitos === 11;
}

function obterElementoErro(campo) {
    const idErro = `erro-${campo.form.id}-${campo.id}`;
    let elementoErro = document.querySelector(`#${idErro}`);

    if (!elementoErro) {
        elementoErro = document.createElement("small");
        elementoErro.id = idErro;
        elementoErro.className = "mensagem-erro";
        elementoErro.setAttribute("aria-live", "polite");
        campo.closest(".campo").append(elementoErro);
        campo.setAttribute("aria-describedby", idErro);
    }

    return elementoErro;
}

function exibirErro(campo, mensagem) {
    const elementoErro = obterElementoErro(campo);
    elementoErro.textContent = mensagem;
    campo.classList.add("campo-invalido");
    campo.setAttribute("aria-invalid", "true");
}

function removerErro(campo) {
    const elementoErro = document.querySelector(`#erro-${campo.form.id}-${campo.id}`);

    if (elementoErro) {
        elementoErro.textContent = "";
    }

    campo.classList.remove("campo-invalido");
    campo.removeAttribute("aria-invalid");
}

function validarCampo(campo, regras) {
    const regra = regras[campo.name];

    if (!regra) {
        return true;
    }

    const mensagem = regra(campo.value);

    if (mensagem) {
        exibirErro(campo, mensagem);
        return false;
    }

    removerErro(campo);
    return true;
}

function configurarFormulario(formulario, regras, feedback) {
    if (!formulario || !feedback) {
        return;
    }

    formulario.noValidate = true;
    const campos = Array.from(formulario.querySelectorAll("input, textarea"));

    campos.forEach((campo) => {
        campo.addEventListener("blur", () => {
            validarCampo(campo, regras);
        });

        campo.addEventListener("input", () => {
            feedback.hidden = true;

            if (campo.classList.contains("campo-invalido")) {
                validarCampo(campo, regras);
            }
        });
    });

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const resultados = campos.map((campo) => validarCampo(campo, regras));
        const formularioValido = resultados.every(Boolean);

        feedback.hidden = false;
        feedback.classList.toggle("sucesso", formularioValido);
        feedback.classList.toggle("erro", !formularioValido);

        if (formularioValido) {
            feedback.textContent = mensagemSucesso;
            return;
        }

        feedback.textContent = "Revise os campos destacados antes de continuar.";
        const primeiroCampoInvalido = formulario.querySelector(".campo-invalido");

        if (primeiroCampoInvalido) {
            primeiroCampoInvalido.focus();
        }
    });
}

const regrasCliente = {
    nome: (valor) => valor.trim().length >= 3 ? "" : "Informe seu nome completo.",
    cpf: (valor) => cpfValido(valor) ? "" : "Informe um CPF válido com 11 dígitos.",
    telefone: (valor) => telefoneValido(valor) ? "" : "Informe um telefone com 10 ou 11 dígitos.",
    email: (valor) => emailValido(valor) ? "" : "Informe um endereço de e-mail válido.",
    endereco: (valor) => valor.trim() ? "" : "Informe seu endereço."
};

const regrasContato = {
    nome: (valor) => valor.trim().length >= 3 ? "" : "Informe seu nome.",
    email: (valor) => emailValido(valor) ? "" : "Informe um endereço de e-mail válido.",
    assunto: (valor) => valor.trim() ? "" : "Informe o assunto da mensagem.",
    mensagem: (valor) => valor.trim() ? "" : "Escreva sua mensagem."
};

configurarFormulario(
    document.querySelector("#formulario-cliente"),
    regrasCliente,
    document.querySelector("#feedback-cliente")
);

configurarFormulario(
    document.querySelector("#formulario-contato"),
    regrasContato,
    document.querySelector("#feedback-contato")
);
