const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
let lista = [];
const aviso = (t) => ($("#aviso").textContent = t);

// ---- login ----
async function mostrar() {
  const { data: { session } } = await db.auth.getSession();
  $("#login").hidden = !!session; $("#painel").hidden = !session; $("#sair").hidden = !session;
  if (session) listar();
}
$("#form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await db.auth.signInWithPassword({ email: $("#email").value, password: $("#senha").value });
  $("#erro").textContent = error ? "E-mail ou senha incorretos." : "";
  if (!error) mostrar();
});
$("#sair").addEventListener("click", async () => { await db.auth.signOut(); mostrar(); });

// ---- fotos: reduz para no máximo 1200 px, para não encher o espaço gratuito ----
const reduzir = (arq) => new Promise((ok) => {
  const img = new Image();
  img.onload = () => {
    const e = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * e; c.height = img.height * e;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(ok, "image/jpeg", 0.82);
  };
  img.src = URL.createObjectURL(arq);
});
const apagarFoto = async (url) => { const c = url && url.split("/fotos/")[1]; if (c) await db.storage.from("fotos").remove([c]); };

// ---- cadastrar / editar ----
function limpar() { $("#form-obra").reset(); $("#id").value = ""; $("#titulo-form").textContent = "Nova obra"; $("#cancelar").hidden = true; }
$("#cancelar").addEventListener("click", limpar);
$("#form-obra").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = $("#id").value, arq = $("#foto").files[0];
  const obra = {
    tipo: $("#tipo").value, nome: $("#nome").value.trim(), tamanho: $("#tamanho").value.trim(),
    tecnica: $("#tecnica").value.trim(), tags: $("#tags").value.split(",").map((t) => t.trim()).filter(Boolean),
    preco: Number($("#preco").value), envio: $("#envio").value
  };
  if (arq) {
    const caminho = crypto.randomUUID() + ".jpg";
    const { error } = await db.storage.from("fotos").upload(caminho, await reduzir(arq), { contentType: "image/jpeg" });
    if (error) return aviso("Não consegui enviar a foto. Tente de novo.");
    if (id) await apagarFoto(lista.find((o) => o.id === id)?.foto);
    obra.foto = db.storage.from("fotos").getPublicUrl(caminho).data.publicUrl;
  }
  const r = id ? await db.from("obras").update(obra).eq("id", id) : await db.from("obras").insert(obra);
  if (r.error) return aviso("Não consegui salvar. Confira os campos.");
  limpar(); aviso("Salvo!"); listar();
});

// ---- lista: editar, marcar como vendido, remover ----
async function listar() {
  const { data } = await db.from("obras").select("*").order("criado_em", { ascending: false });
  lista = data || [];
  $("#lista").innerHTML = lista.length ? lista.map((o) => `<div class="linha">
    ${o.foto ? `<img src="${esc(o.foto)}" alt="">` : "<div class='mini'></div>"}
    <div><strong>${esc(o.nome)}</strong><br><span class="info">${o.tipo === "quadro" ? "Quadro" : "Arte em papel"} · R$ ${Number(o.preco).toFixed(2)} · ${o.vendido ? "Vendido" : "À venda"}</span></div>
    <div class="acoes"><button data-a="editar" data-id="${o.id}">Editar</button>
    <button data-a="vendido" data-id="${o.id}">${o.vendido ? "Voltar a vender" : "Marcar vendido"}</button>
    <button data-a="remover" data-id="${o.id}">Remover</button></div></div>`).join("") : "<p>Nenhuma obra cadastrada ainda.</p>";
}
$("#lista").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const o = lista.find((x) => x.id === b.dataset.id);
  if (b.dataset.a === "editar") {
    $("#id").value = o.id; $("#tipo").value = o.tipo; $("#nome").value = o.nome; $("#tamanho").value = o.tamanho;
    $("#tecnica").value = o.tecnica; $("#tags").value = o.tags.join(", "); $("#preco").value = o.preco; $("#envio").value = o.envio;
    $("#titulo-form").textContent = "Editando: " + o.nome; $("#cancelar").hidden = false; aviso("Para trocar a foto, escolha uma nova.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (b.dataset.a === "vendido") { await db.from("obras").update({ vendido: !o.vendido }).eq("id", o.id); listar(); }
  if (b.dataset.a === "remover" && confirm(`Remover "${o.nome}" para sempre? A foto também será apagada.`)) {
    await apagarFoto(o.foto); await db.from("obras").delete().eq("id", o.id); listar();
  }
});
mostrar();
