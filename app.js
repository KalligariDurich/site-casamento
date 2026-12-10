/* Site público do casamento. Dados fixos em config.js; presentes e fotos vêm da Planilha. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const safeUrl = u => /^https:\/\//i.test(String(u || "")) ? String(u) : "";
const D = new Date(CFG.data);
const dTxt = D.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

$("#nomes").innerHTML = esc(CFG.noiva) + " <i>e</i> " + esc(CFG.noivo);
$("#footNames").textContent = CFG.noiva + " e " + CFG.noivo;
$("#mono").textContent = CFG.monograma;
document.title = CFG.noiva + " & " + CFG.noivo;
const p2 = n => String(n).padStart(2, "0"), sp = new Date(D.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
$("#dataBig").textContent = `${p2(sp.getDate())} | ${p2(sp.getMonth() + 1)} | ${sp.getFullYear()} | ${sp.getHours()}h`;
$("#dataTxt").textContent = dTxt[0].toUpperCase() + dTxt.slice(1);
$("#cidadeTxt").textContent = CFG.cidade;
$("#footDate").textContent = D.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) + " · " + CFG.cidade;
$("#rsvpPrazo").textContent = "Por favor, confirme até " + CFG.rsvpAte + ".";
if (CFG.traje) { $("#traje").hidden = false; $("#traje").innerHTML = "<b>Traje:</b> " + esc(CFG.traje); }

const tick = () => {
  let ms = D - new Date();
  if (ms < 0) { $("#count").innerHTML = "<div><b>Casados!</b><span>obrigado por tudo</span></div>"; return; }
  const u = [["dias", 864e5], ["horas", 36e5], ["minutos", 6e4]];
  $("#count").innerHTML = u.map(([n, v]) => { const q = Math.floor(ms / v); ms -= q * v; return `<div><b>${q}</b><span>${n}</span></div>`; }).join("");
};
tick(); setInterval(tick, 30000);

$("#tl").innerHTML = HIST.map(([y, t, p]) => `<div class="ev"><div class="y">${esc(y)}</div><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join("");
$("#locais").innerHTML = LOCAIS.map(l => `<div class="card"><h3>${esc(l.t)}</h3><div class="when">${esc(l.quando)}</div><b>${esc(l.nome)}</b><p>${esc(l.end)}</p>
<a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.nome + ", " + l.end)}" target="_blank" rel="noopener">Ver no mapa</a></div>`).join("");

/* ---- presentes e fotos ---- */
let GIFTS = [];
const renderGifts = () => {
  $("#gifts").innerHTML = GIFTS.map((g, i) => `<div class="gift"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONES[g.icone] || ICONES.presente}"/></svg>
<h3>${esc(g.titulo)}</h3><div class="p">${+g.valor ? brl(g.valor) : "Você escolhe"}</div>
${safeUrl(g.linkCartao) ? '<span class="card2">Pix ou cartão</span>' : ""}<button class="btn" data-i="${i}" type="button">Presentear</button></div>`).join("")
    || '<p class="lead">A lista de presentes será publicada em breve.</p>';
};
const renderFotos = fotos => {
  const ok = fotos.filter(f => safeUrl(f.url) || /^data:image\//.test(f.url || ""));
  $("#fotos").hidden = !ok.length; $("#navFotos").hidden = !ok.length;
  $("#gal").innerHTML = ok.map(f => `<figure><img src="${esc(f.url)}" alt="${esc(f.legenda || "Foto do casal")}" loading="lazy">${f.legenda ? `<figcaption>${esc(f.legenda)}</figcaption>` : ""}</figure>`).join("");
};
const step = d => { const g = $("#gal"), w = g.querySelector("figure")?.offsetWidth || 300; g.scrollBy({ left: d * (w + 16), behavior: "smooth" }); };
$("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
$("#gal").addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

if (CFG.endpoint) {
  API.ler().then(d => { GIFTS = d.presentes || []; renderGifts(); renderFotos(d.fotos || []); })
    .catch(() => { GIFTS = PRESENTES_EXEMPLO; renderGifts(); });
} else {
  GIFTS = PRESENTES_EXEMPLO; renderGifts();
  let demo = null; try { demo = JSON.parse(localStorage.getItem("casamento-demo") || "null"); } catch (e) {}
  if (demo) { GIFTS = demo.presentes || GIFTS; renderGifts(); renderFotos(demo.fotos || []); }
}

/* ---- Pix copia e cola (BR Code estático, padrão do Banco Central) ---- */
const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
const clean = (s, n) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, "").slice(0, n).toUpperCase();
const crc16 = s => { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, "0"); };
const pix = valor => {
  const p = f("00", "01") + f("26", f("00", "br.gov.bcb.pix") + f("01", CFG.pix.chave)) + f("52", "0000") + f("53", "986")
    + (valor > 0 ? f("54", valor.toFixed(2)) : "") + f("58", "BR") + f("59", clean(CFG.pix.nome, 25)) + f("60", clean(CFG.pix.cidade, 15))
    + f("62", f("05", "CASAMENTO")) + "6304";
  return p + crc16(p);
};
const dlg = $("#dlg");
const draw = v => {
  const code = pix(v); $("#code").textContent = code;
  if (window.qrcode) { const q = qrcode(0, "M"); q.addData(code); q.make(); $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 0 }); }
  else $("#qr").textContent = "QR code indisponível, use o código abaixo.";
};
$("#gifts").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]"); if (!b) return; const g = GIFTS[+b.dataset.i]; const v = +g.valor || 0;
  $("#dTitle").textContent = g.titulo; $("#dVal").textContent = v ? brl(v) : "";
  $("#livre").style.display = v ? "none" : "grid"; $("#livreVal").value = "";
  const c = safeUrl(g.linkCartao); $("#cartao").hidden = !c; if (c) $("#cartao").href = c;
  draw(v); $("#copy").textContent = "Copiar código Pix"; dlg.showModal();
});
$("#livreVal").addEventListener("input", e => { const v = parseFloat(e.target.value.replace(/\./g, "").replace(",", ".")); draw(v > 0 ? v : 0); });
$("#close").onclick = () => dlg.close();
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
$("#copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("#code").textContent); $("#copy").textContent = "Copiado!"; }
  catch (x) { const r = document.createRange(); r.selectNodeContents($("#code")); getSelection().removeAllRanges(); getSelection().addRange(r); $("#copy").textContent = "Selecionado, use Ctrl+C"; }
};

/* ---- RSVP ---- */
$("#f").addEventListener("submit", async e => {
  e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target));
  if (!fd.nome.trim()) { $("#err").textContent = "Por favor, informe seu nome."; $("#nome").focus(); return; }
  $("#err").textContent = ""; $("#send").disabled = true; $("#send").textContent = "Enviando...";
  try {
    if (CFG.endpoint) await API.enviar({ acao: "rsvp", ...fd });
    else { try { const k = "casamento-demo-rsvp", a = JSON.parse(localStorage.getItem(k) || "[]"); a.push({ data: new Date().toISOString(), ...fd }); localStorage.setItem(k, JSON.stringify(a)); } catch (x) {} }
    $("#f").style.display = "none"; $("#ok").style.display = "block";
    $("#okTxt").textContent = (fd.vai === "Sim" ? "Que alegria! Sua presença (" + fd.qtd + " pessoa(s)) está anotada." : "Sentiremos sua falta, obrigado por avisar.")
      + (CFG.endpoint ? "" : " (Modo demonstração: a resposta ficou só neste navegador.)");
  } catch (x) {
    $("#err").textContent = "Não foi possível enviar agora. Tente de novo em instantes.";
    $("#send").disabled = false; $("#send").textContent = "Enviar confirmação";
  }
});
}
