"use strict";

const cepInput = document.getElementById("cep");
const cepStatus = document.getElementById("cep-status");
const erroCep = document.getElementById("erro-cep");

// máscara no CEP
cepInput.addEventListener("input", () => {
  let val = cepInput.value.replace(/\D/g, "").slice(0, 8);
  if (val.length > 5) val = val.slice(0, 5) + "-" + val.slice(5);
  cepInput.value = val;
});

const limparFormulario = () => {
  ["endereco", "bairro", "cidade"].forEach((id) => {
    document.getElementById(id).value = "";
    document.getElementById(id).classList.remove("filled", "success");
  });
  document.getElementById("estado").value = "";
};

const preencherFormulario = (endereco) => {
  const campos = {
    endereco: endereco.logradouro || "",
    bairro: endereco.bairro || "",
    cidade: endereco.localidade || "",
  };

  Object.entries(campos).forEach(([id, valor]) => {
    const el = document.getElementById(id);
    el.value = valor;
    if (valor) {
      el.classList.add("filled", "success");
    }
  });

  // estado
  const estadoSelect = document.getElementById("estado");
  estadoSelect.value = endereco.uf || "";
};

const eNumero = (str) => /^[0-9]+$/.test(str);
const cepValido = (cep) => cep.length === 8 && eNumero(cep);

const setStatus = (icon, className) => {
  cepStatus.textContent = icon;
  cepStatus.className = "cep-status " + className;
};

const pesquisarCep = async () => {
  const cep = cepInput.value.replace("-", "").trim();

  limparFormulario();
  erroCep.classList.remove("visible");
  cepInput.classList.remove("error", "success");

  if (!cep) return;

  if (!cepValido(cep)) {
    cepInput.classList.add("error");
    erroCep.textContent = "CEP deve ter 8 números.";
    erroCep.classList.add("visible");
    setStatus("✕", "hidden");
    return;
  }

  setStatus("↻", "loading");

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    if (!response.ok) throw new Error("Erro na requisição");

    const endereco = await response.json();

    if (endereco.erro) {
      cepInput.classList.add("error");
      erroCep.textContent = "CEP não encontrado.";
      erroCep.classList.add("visible");
      setStatus("✕", "hidden");
    } else {
      preencherFormulario(endereco);
      cepInput.classList.add("success");
      setStatus("✓", "hidden");
      document.getElementById("numero").focus();
    }
  } catch (err) {
    cepInput.classList.add("error");
    erroCep.textContent = "Erro ao buscar CEP. Tente novamente.";
    erroCep.classList.add("visible");
    setStatus("✕", "hidden");
  }
};

cepInput.addEventListener("focusout", pesquisarCep);

// toast
const showToast = (msg, type = "") => {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
};

// validação e submit
document.getElementById("form-cadastro").addEventListener("submit", (e) => {
  e.preventDefault();

  let valido = true;

  // nome
  const nome = document.getElementById("nome");
  const erroNome = document.getElementById("erro-nome");
  if (!nome.value.trim()) {
    nome.classList.add("error");
    erroNome.classList.add("visible");
    valido = false;
  } else {
    nome.classList.remove("error");
    erroNome.classList.remove("visible");
  }

  // email
  const email = document.getElementById("email");
  const erroEmail = document.getElementById("erro-email");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value.trim())) {
    email.classList.add("error");
    erroEmail.classList.add("visible");
    valido = false;
  } else {
    email.classList.remove("error");
    erroEmail.classList.remove("visible");
  }

  if (!valido) {
    showToast("Corrija os erros antes de enviar.", "error-toast");
    return;
  }

  showToast("Cadastro enviado com sucesso!", "success");
  // aqui você faria o fetch pro backend
});
