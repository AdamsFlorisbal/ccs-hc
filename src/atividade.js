// Dados gerados pelo workflow do perfil, só com informação pública do GitHub.
const FONTE = "https://raw.githubusercontent.com/AdamsFlorisbal/AdamsFlorisbal/output/atividade.json";

const $ = (id) => document.getElementById(id);
const numero = (n) => n.toLocaleString("pt-BR");
const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`;
const formatar = (data, opcoes) => new Date(`${data}T12:00:00Z`).toLocaleDateString("pt-BR", { timeZone: "UTC", ...opcoes });
const criar = (tag, texto = "") => Object.assign(document.createElement(tag), { textContent: texto });

function mostrarCalendario(dias) {
  const grade = $("grade"), porMes = new Map();
  const inicio = new Date(`${dias[0][0]}T12:00:00Z`).getUTCDay();
  const semanas = Math.ceil((dias.length + inicio) / 7);
  $("rolagem").style.setProperty("--semanas", semanas);

  const rotulos = [];
  dias.forEach(([data, total, nivel], i) => {
    const coluna = Math.floor((i + inicio) / 7);
    const quadro = criar("i");
    quadro.dataset.n = nivel;
    quadro.dataset.dica = `${total ? plural(total, "contribuição", "contribuições") : "Nenhuma contribuição"} em ${formatar(data, { day: "numeric", month: "long" })}`;
    quadro.style.setProperty("--c", coluna);
    if (i === 0) quadro.style.gridRowStart = inicio + 1;
    grade.append(quadro);

    const mes = data.slice(0, 7);
    if (!porMes.has(mes)) {
      rotulos.push([coluna, formatar(data, { month: "short" }).replace(".", "")]);
      porMes.set(mes, 0);
    }
    porMes.set(mes, porMes.get(mes) + total);
  });

  rotulos.forEach(([coluna, texto], i) => {
    // Pula o rótulo que ficaria colado no próximo ou cortado no fim
    if ((rotulos[i + 1]?.[0] ?? semanas) - coluna < 3) return;
    const rotulo = criar("span", texto);
    rotulo.style.gridColumn = coluna + 1;
    $("meses").append(rotulo);
  });

  for (const [mes, total] of porMes) {
    const linha = criar("tr");
    linha.append(criar("td", formatar(`${mes}-01`, { month: "long", year: "numeric" })), criar("td", numero(total)));
    $("tabela").append(linha);
  }

  const dica = $("dica");
  grade.addEventListener("pointerover", ({ target }) => {
    if (!target.dataset.dica) return;
    dica.textContent = target.dataset.dica;
    dica.hidden = false;
    const q = target.getBoundingClientRect(), meio = q.left + q.width / 2 - dica.offsetWidth / 2;
    dica.style.left = `${Math.max(8, Math.min(meio, document.documentElement.clientWidth - dica.offsetWidth - 8))}px`;
    dica.style.top = `${q.top - dica.offsetHeight - 8}px`;
  });
  grade.addEventListener("pointerleave", () => { dica.hidden = true; });
  addEventListener("scroll", () => { dica.hidden = true; }, { passive: true });
  $("rolagem").scrollLeft = $("rolagem").scrollWidth;
}

function mostrarCommits(commits) {
  for (const c of commits.slice(0, 6)) {
    if (!c.url.startsWith("https://github.com/")) continue;
    const item = criar("li"), link = criar("a", c.mensagem), nota = criar("p", `${c.repo}, ${formatar(c.data, { day: "numeric", month: "long", year: "numeric" })}`);
    Object.assign(link, { href: c.url, target: "_blank", rel: "noopener" });
    nota.className = "nota";
    item.append(link, nota);
    $("commits").append(item);
  }
}

function mostrarLinguagens(linguagens) {
  const maior = linguagens[0]?.[1] || 1;
  for (const [nome, total] of linguagens.slice(0, 6)) {
    const item = criar("li"), barra = criar("b");
    barra.style.width = `${(total / maior) * 100}%`;
    item.append(criar("span", nome), criar("span", numero(total)), barra);
    $("linguagens").append(item);
  }
}

try {
  const resposta = await fetch(FONTE);
  if (!resposta.ok) throw new Error(resposta.status);
  const d = await resposta.json();
  $("total").textContent = numero(d.total);
  $("dias-ativos").textContent = numero(d.diasAtivos);
  $("sequencia").textContent = plural(d.maiorSequencia, "dia", "dias");
  $("commits-total").textContent = numero(d.commits.total);
  $("aviso").textContent = `Só dados públicos do GitHub, atualizados em ${new Date(d.atualizado).toLocaleDateString("pt-BR")}.`;
  mostrarCalendario(d.dias);
  mostrarCommits(d.commits.recentes);
  mostrarLinguagens(d.linguagens);
  $("atividade").dataset.estado = "pronto";
} catch (erro) {
  console.error("Atividade do GitHub indisponível:", erro);
  $("atividade").dataset.estado = "falha";
  $("dupla").hidden = true;
}
