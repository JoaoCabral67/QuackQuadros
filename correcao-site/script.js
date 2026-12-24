// Funções de ajuda
const $ = (s) => document.querySelector(s);
const reais = (v) => "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
// tira acentos e maiúsculas para a busca achar "pôr" digitando "por"
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Mascote: patinho pintor provisório (boina e pincel). Quando o mascote final ficar pronto,
// coloque a imagem na pasta fotos e escreva o caminho em "mascote" no js/dados.js
const pato = (t = 64) => ATELIE.mascote
  ? `<img src="${ATELIE.mascote.replace(/^fotos\//, "")}" alt="Mascote da Quack Quadros" height="${t}">`
  : `<svg width="${t}" height="${t}" viewBox="0 0 100 100" role="img" aria-label="Patinho pintor, mascote da Quack Quadros">
<path d="M20 62q-10-6-8-16 8 4 14 10z" fill="#F6C945"/>
<ellipse cx="46" cy="66" rx="30" ry="22" fill="#FFD84D"/>
<ellipse cx="42" cy="68" rx="14" ry="9" fill="#F6C945" transform="rotate(-15 42 68)"/>
<rect x="30" y="52" width="30" height="3.5" rx="1.7" fill="#B98A5C" transform="rotate(-38 45 54)"/>
<circle cx="31" cy="68" r="4" fill="#8FC5E8"/>
<circle cx="62" cy="38" r="20" fill="#FFD84D"/>
<path d="M78 38q14 2 16 7-8 6-18 2z" fill="#F4A259"/>
<circle cx="67" cy="34" r="3.2" fill="#2F3447"/><circle cx="68.2" cy="32.8" r="1" fill="#fff"/>
<circle cx="72" cy="44" r="3.6" fill="#F9B4C4" opacity=".85"/>
<ellipse cx="60" cy="19" rx="17" ry="7" fill="#F9D5DE" stroke="#E7A9BB" stroke-width="1.5"/>
<circle cx="60" cy="11.5" r="2.6" fill="#E7A9BB"/>
<path d="M38 87l-4 6h10zM56 87l-4 6h10z" fill="#F4A259"/></svg>`;
const INSTA = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`;
const LINK_INSTA = `https://instagram.com/${ATELIE.instagram}`;

// Cabeçalho e rodapé (aparecem em todas as páginas)
const pagina = document.body.dataset.pagina;
const links = [["quadros", "index.html", "Quadros"], ["papel", "papel.html", "Artes em papel"], ["sobre", "sobre.html", "Sobre o ateliê"], ["pesquisa", "pesquisa.html", "Pesquisar"]];
$("#topo").innerHTML = `<a class="logo" href="index.html">${pato(40)}<span>${ATELIE.nome}</span></a>
<nav>${links.map(([id, url, nome]) => `<a href="${url}" ${id === pagina ? 'class="ativo"' : ""}>${nome}</a>`).join("")}<a class="insta" href="${LINK_INSTA}" target="_blank" rel="noopener">${INSTA} Instagram</a></nav>`;
$("#rodape").innerHTML = `<a class="insta grande" href="${LINK_INSTA}" target="_blank" rel="noopener">${INSTA} Siga @${ATELIE.instagram} no Instagram</a>
<p>© ${ATELIE.nome} · Pintado à mão com carinho · <a href="https://wa.me/${ATELIE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p>`;

// Cartão de cada obra
function cartao(o) {
  const foto = o.foto ? `<img src="${o.foto}" alt="${o.nome}" loading="lazy">` : `<div class="sem-foto">${pato(80)}<span>foto em breve</span></div>`;
  const tags = o.tags.map((t) => `<span class="tag">${t}</span>`).join("");
  const regioes = Object.keys(FRETE).map((r) => `<option>${r}</option>`).join("");
  const acao = o.vendido
    ? `<p class="vendido">Vendido</p>`
    : `<label>Para onde vai?<select data-id="${o.id}"><option value="">Escolha a região</option>${regioes}</select></label>
       <p class="frete" id="frete-${o.id}"></p>
       <a class="botao desligado" id="btn-${o.id}" target="_blank" rel="noopener">Quero este</a>`;
  return `<article class="cartao">${foto}<h3>${o.nome}</h3>
    <p class="info">${o.tamanho} · ${o.tecnica}</p><div>${tags}</div>
    <p class="preco">${reais(o.preco)}</p>${acao}</article>`;
}

// Quando o cliente escolhe a região: mostra o frete e libera o botão do WhatsApp
document.addEventListener("change", (e) => {
  if (!e.target.matches("select[data-id]")) return;
  const o = OBRAS.find((x) => x.id === e.target.dataset.id);
  const regiao = e.target.value;
  const texto = $("#frete-" + o.id), botao = $("#btn-" + o.id);
  if (!regiao) { texto.textContent = ""; botao.classList.add("desligado"); botao.removeAttribute("href"); return; }
  const frete = FRETE[regiao][o.envio];
  texto.textContent = `Frete para ${regiao}: ${reais(frete)} · Total: ${reais(Number(o.preco) + frete)}`;
  const msg = `Olá! Quero a obra “${o.nome}” (${o.tamanho}). Envio para ${regiao}, frete ${reais(frete)}, total ${reais(Number(o.preco) + frete)}.`;
  botao.href = `https://wa.me/${ATELIE.whatsapp}?text=${encodeURIComponent(msg)}`;
  botao.classList.remove("desligado");
});

if ($("#mascote")) $("#mascote").innerHTML = pato(110);

// Carrega as obras do Supabase e monta cada página
let OBRAS = [];
const grade = $("#grade");
async function iniciar() {
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data, error } = await db.from("obras").select("*").order("criado_em", { ascending: false });
  if (error) { grade.innerHTML = "<p>Não consegui carregar as obras agora. Tente de novo em instantes.</p>"; return; }
  OBRAS = data;
  if (pagina === "quadros" || pagina === "papel") {
    const tipo = pagina === "quadros" ? "quadro" : "papel";
    const lista = OBRAS.filter((o) => o.tipo === tipo);
    grade.innerHTML = lista.length ? lista.map(cartao).join("") : "<p>Em breve, novidades por aqui.</p>";
  }
  if (pagina === "pesquisa") {
    const campo = $("#busca");
    const desenhar = () => {
      const q = norm(campo.value);
      const achadas = OBRAS.filter((o) => norm([o.nome, o.tecnica, o.tags.join(" ")].join(" ")).includes(q));
      grade.innerHTML = achadas.length ? achadas.map(cartao).join("") : "<p>Nenhuma obra encontrada.</p>";
    };
    campo.addEventListener("input", desenhar);
    desenhar();
  }
}
if (pagina === "sobre") $("#pato-grande").innerHTML = pato(160);
else iniciar();
