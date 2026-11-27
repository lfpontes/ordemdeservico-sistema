import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQphgZ2Y2jH3DYHtXKEn-FJTSegBIO_vs",
  authDomain: "ordemdeservico-31022.firebaseapp.com",
  projectId: "ordemdeservico-31022",
  storageBucket: "ordemdeservico-31022.firebasestorage.app",
  messagingSenderId: "628827954140",
  appId: "1:628827954140:web:b1ac2cf87e36f07dadcd19"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

var clientes = [];
var tecnicos = [];
var catalogo = [];
var ordens = [];
var osSelecionadaId = null;

function buscarPorId(lista, id) {
  for (var i = 0; i < lista.length; i++) {
    if (lista[i].id === id) return lista[i];
  }
  return null;
}

window.mostrarAba = function(nomeAba) {
  var abas = document.getElementsByClassName("aba");
  for (var i = 0; i < abas.length; i++) {
    abas[i].classList.add("escondido");
  }
  document.getElementById("aba-" + nomeAba).classList.remove("escondido");
};

onSnapshot(collection(db, "clientes"), (snapshot) => {
  clientes = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  atualizarCadastros();
  atualizarTabelaOS();
});

onSnapshot(collection(db, "tecnicos"), (snapshot) => {
  tecnicos = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  atualizarCadastros();
  atualizarTabelaOS();
});

onSnapshot(collection(db, "catalogo"), (snapshot) => {
  catalogo = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  atualizarCadastros();
});

onSnapshot(collection(db, "ordens"), (snapshot) => {
  ordens = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  atualizarTabelaOS();
  if (osSelecionadaId) {
    var osAtual = buscarPorId(ordens, osSelecionadaId);
    if (osAtual) atualizarItensDetalhes(osAtual);
  }
});

window.cadastrarCliente = async function(event) {
  event.preventDefault();
  var nome = document.getElementById("nome-cliente").value;
  var cpf = document.getElementById("cpf-cliente").value;
  var tel = document.getElementById("tel-cliente").value;

  await addDoc(collection(db, "clientes"), { nome: nome, cpf: cpf, telefone: tel });
  event.target.reset();
};

window.excluirCliente = async function(id) {
  await deleteDoc(doc(db, "clientes", id));
};

window.cadastrarTecnico = async function(event) {
  event.preventDefault();
  var nome = document.getElementById("nome-tecnico").value;
  var esp = document.getElementById("esp-tecnico").value;

  await addDoc(collection(db, "tecnicos"), { nome: nome, especialidade: esp });
  event.target.reset();
};

window.excluirTecnico = async function(id) {
  await deleteDoc(doc(db, "tecnicos", id));
};

window.cadastrarItem = async function(event) {
  event.preventDefault();
  var nome = document.getElementById("nome-item").value;
  var tipo = document.getElementById("tipo-item").value;
  var preco = parseFloat(document.getElementById("preco-item").value);
  var estoque = parseInt(document.getElementById("estoque-item").value) || 0;

  await addDoc(collection(db, "catalogo"), { nome: nome, tipo: tipo, preco: preco, estoque: estoque });
  event.target.reset();
};

window.excluirItem = async function(id) {
  await deleteDoc(doc(db, "catalogo", id));
};

function atualizarCadastros() {
  var htmlClientes = "";
  var opcoesClientes = "<option value=''>Selecione o Cliente</option>";
  for (var i = 0; i < clientes.length; i++) {
    htmlClientes += "<tr><td>" + clientes[i].nome + "</td><td>" + clientes[i].cpf + "</td><td>" + clientes[i].telefone + "</td>" +
                    "<td><button type='button' class='btn btn-excluir' onclick='excluirCliente(\"" + clientes[i].id + "\")'>Excluir</button></td></tr>";
    opcoesClientes += "<option value='" + clientes[i].id + "'>" + clientes[i].nome + "</option>";
  }
  document.getElementById("lista-clientes").innerHTML = htmlClientes;
  document.getElementById("select-cliente-os").innerHTML = opcoesClientes;

  var htmlTecnicos = "";
  var opcoesTecnicos = "<option value=''>Selecione o Técnico</option>";
  for (var j = 0; j < tecnicos.length; j++) {
    htmlTecnicos += "<tr><td>" + tecnicos[j].nome + "</td><td>" + tecnicos[j].especialidade + "</td>" +
                    "<td><button type='button' class='btn btn-excluir' onclick='excluirTecnico(\"" + tecnicos[j].id + "\")'>Excluir</button></td></tr>";
    opcoesTecnicos += "<option value='" + tecnicos[j].id + "'>" + tecnicos[j].nome + "</option>";
  }
  document.getElementById("lista-tecnicos").innerHTML = htmlTecnicos;
  document.getElementById("select-tecnico-os").innerHTML = opcoesTecnicos;

  var htmlCatalogo = "";
  for (var k = 0; k < catalogo.length; k++) {
    var textoEstoque = catalogo[k].tipo === "Serviço" ? "-" : catalogo[k].estoque + " un.";
    htmlCatalogo += "<tr><td>" + catalogo[k].nome + "</td><td>" + catalogo[k].tipo + "</td><td>R$ " + catalogo[k].preco.toFixed(2) + "</td><td>" + textoEstoque + "</td>" +
                    "<td><button type='button' class='btn btn-excluir' onclick='excluirItem(\"" + catalogo[k].id + "\")'>Excluir</button></td></tr>";
  }
  document.getElementById("lista-catalogo").innerHTML = htmlCatalogo;
}

window.cadastrarOS = async function(event) {
  event.preventDefault();
  var clienteId = document.getElementById("select-cliente-os").value;
  var tecnicoId = document.getElementById("select-tecnico-os").value;
  var equipamento = document.getElementById("equipamento-os").value;
  var defeito = document.getElementById("defeito-os").value;
  var numeroProtocolo = "OS-00" + (ordens.length + 1);

  await addDoc(collection(db, "ordens"), {
    protocolo: numeroProtocolo,
    clienteId: clienteId,
    tecnicoId: tecnicoId,
    equipamento: equipamento,
    defeito: defeito,
    status: "Aberta",
    itens: [],
    baixouEstoque: false
  });

  event.target.reset();
};

function calcularTotalOS(os) {
  var soma = 0;
  for (var i = 0; i < os.itens.length; i++) {
    soma += os.itens[i].preco;
  }
  return soma;
}

function atualizarTabelaOS() {
  var htmlOS = "";
  var abertas = 0, execucao = 0, concluidas = 0, faturamento = 0;

  for (var i = 0; i < ordens.length; i++) {
    var os = ordens[i];
    var total = calcularTotalOS(os);
    var cli = buscarPorId(clientes, os.clienteId);
    var tec = buscarPorId(tecnicos, os.tecnicoId);

    var classeStatus = "status-aberta";
    if (os.status === "Aberta") { abertas++; }
    if (os.status === "Em Execução") { execucao++; classeStatus = "status-execucao"; }
    if (os.status === "Concluída") { concluidas++; faturamento += total; classeStatus = "status-concluida"; }

    htmlOS += "<tr>" +
      "<td><strong>" + os.protocolo + "</strong></td>" +
      "<td>" + (cli ? cli.nome : "Removido") + "</td>" +
      "<td>" + (tec ? tec.nome : "Removido") + "</td>" +
      "<td>" + os.equipamento + "</td>" +
      "<td class='" + classeStatus + "'>" + os.status + "</td>" +
      "<td>R$ " + total.toFixed(2) + "</td>" +
      "<td class='no-print'>" +
        "<button type='button' class='btn btn-acao' onclick='abrirDetalhes(\"" + os.id + "\")'>Abrir</button>" +
        "<button type='button' class='btn btn-excluir' onclick='excluirOS(\"" + os.id + "\")'>Excluir</button>" +
      "</td>" +
    "</tr>";
  }

  document.getElementById("lista-os").innerHTML = htmlOS;
  document.getElementById("qtd-abertas").innerText = abertas;
  document.getElementById("qtd-execucao").innerText = execucao;
  document.getElementById("qtd-concluidas").innerText = concluidas;
  document.getElementById("valor-faturamento").innerText = "R$ " + faturamento.toFixed(2);
}

window.excluirOS = async function(id) {
  await deleteDoc(doc(db, "ordens", id));
  if (osSelecionadaId === id) fecharDetalhes();
};

window.abrirDetalhes = function(id) {
  osSelecionadaId = id;
  var os = buscarPorId(ordens, id);
  var cli = buscarPorId(clientes, os.clienteId);
  var tec = buscarPorId(tecnicos, os.tecnicoId);

  document.getElementById("titulo-detalhes").innerText = os.protocolo + " - " + os.equipamento;
  document.getElementById("info-detalhes").innerText = "Cliente: " + (cli ? cli.nome : "") + " | Técnico: " + (tec ? tec.nome : "");
  document.getElementById("texto-defeito").innerText = os.defeito;
  document.getElementById("select-status-os").value = os.status;

  var opcoesCatalogo = "";
  for (var i = 0; i < catalogo.length; i++) {
    opcoesCatalogo += "<option value='" + catalogo[i].id + "'>" + catalogo[i].nome + " (" + catalogo[i].tipo + ") - R$ " + catalogo[i].preco.toFixed(2) + "</option>";
  }
  document.getElementById("select-item-catalogo").innerHTML = opcoesCatalogo;

  atualizarItensDetalhes(os);
  document.getElementById("caixa-detalhes").classList.remove("escondido");
};

function atualizarItensDetalhes(os) {
  var htmlItens = "";
  for (var i = 0; i < os.itens.length; i++) {
    htmlItens += "<tr><td>" + os.itens[i].nome + "</td><td>" + os.itens[i].tipo + "</td><td>R$ " + os.itens[i].preco.toFixed(2) + "</td></tr>";
  }
  document.getElementById("tabela-itens-os").innerHTML = htmlItens;
  document.getElementById("total-os-detalhes").innerText = "R$ " + calcularTotalOS(os).toFixed(2);
}

window.adicionarItemNaOS = async function() {
  var idItem = document.getElementById("select-item-catalogo").value;
  var itemEscolhido = buscarPorId(catalogo, idItem);
  var os = buscarPorId(ordens, osSelecionadaId);
  if (!itemEscolhido || !os) return;

  var novosItens = [...os.itens, {
    id: itemEscolhido.id,
    nome: itemEscolhido.nome,
    tipo: itemEscolhido.tipo,
    preco: itemEscolhido.preco
  }];

  await updateDoc(doc(db, "ordens", os.id), { itens: novosItens });
};

window.alterarStatusOS = async function() {
  var os = buscarPorId(ordens, osSelecionadaId);
  var novoStatus = document.getElementById("select-status-os").value;
  var jaBaixou = os.baixouEstoque;

  if (novoStatus === "Concluída" && !os.baixouEstoque) {
    for (var i = 0; i < os.itens.length; i++) {
      var prod = buscarPorId(catalogo, os.itens[i].id);
      if (prod && prod.tipo === "Peça" && prod.estoque > 0) {
        await updateDoc(doc(db, "catalogo", prod.id), { estoque: prod.estoque - 1 });
      }
    }
    jaBaixou = true;
  }

  await updateDoc(doc(db, "ordens", os.id), {
    status: novoStatus,
    baixouEstoque: jaBaixou
  });
};

window.fecharDetalhes = function() {
  document.getElementById("caixa-detalhes").classList.add("escondido");
  osSelecionadaId = null;
};