// =====================================================================
//  Página "Colmeias" — leituras atuais vindas do banco
//  Rotas usadas (src/routes/dashboard.js):
//    GET /dashboard/colmeias/:idEndereco -> última leitura de cada colmeia
//    GET /dashboard/config/:idEndereco   -> limites configurados
// =====================================================================

const ID_ENDERECO = sessionStorage.getItem("ID_ENDERECO") || 1;
const INTERVALO_ATUALIZACAO = 5 * 1000;

// mesmos valores padrão da dashboard (app.js)
let limites = {
  tempMin: 33,
  tempMax: 36,
  tempFrio: 32,
  tempCalor: 38,
  umidMin: 50,
  umidMax: 75,
  umidSeca: 40,
  umidRisco: 85,
};

let colmeias = []; // [{ id, nome, temp, umid }]

function buscarJson(url) {
  return fetch(url).then(function (resposta) {
    if (resposta.status === 204) return null;
    if (!resposta.ok) throw new Error(url + " -> HTTP " + resposta.status);
    return resposta.json();
  });
}

function numero(valor) {
  if (valor === null || valor === undefined || valor === "") return null;
  return Number(valor);
}

function formatar(n) {
  return n.toFixed(1).replace(".", ",").replace(",0", "");
}

// ---------------------------------------------------------------------
//  Limites: banco primeiro, depois o que estiver salvo no navegador
// ---------------------------------------------------------------------

function carregarLimitesSalvos() {
  try {
    const salvos = JSON.parse(localStorage.getItem("tetria_configuracoes") || "null");
    if (salvos) limites = { ...limites, ...salvos };
  } catch (e) {}
  limites.umidRisco = Number(limites.umidRisco ?? limites.umidUmida);
}

function carregarLimitesDoBanco() {
  return buscarJson(`/dashboard/config/${ID_ENDERECO}`)
    .then(function (config) {
      if (!config) return;
      limites = {
        tempMin: Number(config.temp_min_ideal),
        tempMax: Number(config.temp_max_ideal),
        tempFrio: Number(config.temp_alerta_frio),
        tempCalor: Number(config.temp_alerta_calor),
        umidMin: Number(config.umid_min_ideal),
        umidMax: Number(config.umid_max_ideal),
        umidSeca: Number(config.umid_alerta_seco),
        umidRisco: Number(config.umid_alerta_excessiva),
      };
      try {
        localStorage.setItem("tetria_configuracoes", JSON.stringify(limites));
      } catch (e) {}
    })
    .catch(function (erro) {
      console.warn("Configurações do banco indisponíveis, usando as salvas no navegador.", erro);
    });
}

// ---------------------------------------------------------------------
//  Classificação (mesma regra da dashboard)
// ---------------------------------------------------------------------

function classificar(temp, umid) {
  const c = limites;
  if (temp === null || umid === null) return "Sem dados";
  if (temp < c.tempFrio || temp > c.tempCalor || umid >= c.umidRisco || umid < c.umidSeca) return "Risco";
  if (temp < c.tempMin || temp > c.tempMax || umid < c.umidMin || umid > c.umidMax) return "Atenção";
  return "Ideal";
}

function comparar(valor, minimo, maximo, limiteBaixo, limiteAlto, unidade) {
  if (valor === null) return `<span class="tag-comparacao">Sem leitura</span>`;
  if (valor < limiteBaixo)
    return `<span class="tag-comparacao comp-vermelho">▼ Crítica · ${formatar(minimo - valor)}${unidade} abaixo</span>`;
  if (valor > limiteAlto)
    return `<span class="tag-comparacao comp-vermelho">▲ Crítica · ${formatar(valor - maximo)}${unidade} acima</span>`;
  if (valor < minimo)
    return `<span class="tag-comparacao comp-amarelo">▼ Atenção · ${formatar(minimo - valor)}${unidade} abaixo</span>`;
  if (valor > maximo)
    return `<span class="tag-comparacao comp-amarelo">▲ Atenção · ${formatar(valor - maximo)}${unidade} acima</span>`;
  return `<span class="tag-comparacao comp-verde">Na faixa · ${formatar(minimo)}–${formatar(maximo)}${unidade}</span>`;
}

// ---------------------------------------------------------------------
//  Tabela
// ---------------------------------------------------------------------

function carregarColmeias() {
  return buscarJson(`/dashboard/colmeias/${ID_ENDERECO}`)
    .then(function (dados) {
      colmeias = (dados ? dados.colmeias : []).map(function (c) {
        return {
          id: c.idcolmeia,
          nome: c.codigo,
          temp: numero(c.temperatura),
          umid: numero(c.umidade),
        };
      });
      montarTabela();
    })
    .catch(function (erro) {
      console.error("Erro ao buscar as colmeias:", erro);
      if (colmeias.length === 0) {
        listaTabelaDashboard.innerHTML =
          `<tr><td colspan="6" class="col-valor">Não foi possível carregar as colmeias.</td></tr>`;
      }
    });
}

function montarTabela() {
  const c = limites;
  let qtd = { Risco: 0, "Atenção": 0, Ideal: 0 };

  if (colmeias.length === 0) {
    listaTabelaDashboard.innerHTML =
      `<tr><td colspan="6" class="col-valor">Nenhuma colmeia cadastrada neste apiário.</td></tr>`;
  } else {
    listaTabelaDashboard.innerHTML = colmeias
      .map(function (colmeia, i) {
        const status = classificar(colmeia.temp, colmeia.umid);
        if (qtd[status] !== undefined) qtd[status]++;
        const cor =
          status === "Risco" ? "vermelho" : status === "Atenção" ? "amarelo" : status === "Ideal" ? "verde" : "";
        const texto = status === "Risco" ? "Risco" : status;
        return `
          <tr data-situacao="${status}" data-indice="${i}" class="linha-clicavel" tabindex="0" title="Abrir ${colmeia.nome}">
            <td><span class="nome-colmeia">${colmeia.nome}</span></td>
            <td><span class="tag-status ${cor ? "tag-" + cor : ""}"><i class="ponto ${cor}"></i> ${texto}</span></td>
            <td class="col-valor">${colmeia.temp === null ? "—" : formatar(colmeia.temp) + " °C"}</td>
            <td>${comparar(colmeia.temp, c.tempMin, c.tempMax, c.tempFrio, c.tempCalor, " °C")}</td>
            <td class="col-valor">${colmeia.umid === null ? "—" : Math.round(colmeia.umid) + "%"}</td>
            <td>${comparar(colmeia.umid, c.umidMin, c.umidMax, c.umidSeca, c.umidRisco, "%")}</td>
          </tr>`;
      })
      .join("");
  }

  const opcoes = {
    todas: `Todas as colmeias (${colmeias.length})`,
    Risco: `Em risco (${qtd.Risco})`,
    "Atenção": `Em atenção (${qtd["Atenção"]})`,
    Ideal: `Ideais (${qtd.Ideal})`,
  };
  Object.keys(opcoes).forEach(function (valor) {
    const opt = select_filtro.querySelector(`option[value="${valor}"]`);
    if (opt) opt.textContent = opcoes[valor];
  });

  filtrarTabelaDashboard();
}

function filtrarTabelaDashboard() {
  const filtro = select_filtro.value;
  const linhas = listaTabelaDashboard.querySelectorAll("tr[data-situacao]");
  linhas.forEach(function (linha) {
    const situacao = linha.getAttribute("data-situacao");
    linha.style.display = filtro === "todas" || situacao === filtro ? "" : "none";
  });
}

function resetarFiltroDashboard() {
  select_filtro.value = "todas";
  filtrarTabelaDashboard();
}

// clicar numa linha abre a colmeia na dashboard (dashboard.html?colmeia=N, N = posição na lista)
function abrirLinha(evento) {
  const linha = evento.target.closest("tr[data-indice]");
  if (linha) location.href = "dashboard.html?colmeia=" + linha.dataset.indice;
}
listaTabelaDashboard.addEventListener("click", abrirLinha);
listaTabelaDashboard.addEventListener("keydown", function (e) {
  if (e.key === "Enter") abrirLinha(e);
});

// ---------------------------------------------------------------------
//  Inicialização
// ---------------------------------------------------------------------

const filtroDaUrl = new URLSearchParams(location.search).get("filtro");
if (filtroDaUrl && select_filtro.querySelector(`option[value="${filtroDaUrl}"]`)) {
  select_filtro.value = filtroDaUrl;
}

window.addEventListener("storage", function (e) {
  if (e.key === "tetria_configuracoes") {
    carregarLimitesSalvos();
    montarTabela();
  }
});

carregarLimitesSalvos();
carregarLimitesDoBanco().then(carregarColmeias);
setInterval(carregarColmeias, INTERVALO_ATUALIZACAO);
