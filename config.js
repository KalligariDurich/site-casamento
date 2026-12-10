/* ===== CONFIGURAÇÃO DO SITE: edite aqui ===== */
window.CFG = {
  noiva: "Ana Victória", noivo: "Bernardo", monograma: "A & B",
  data: "2027-08-28T16:00:00-03:00",
  cidade: "Brasília, DF",
  rsvpAte: "28 de julho de 2027",
  traje: "", /* ex.: "Esporte fino. Pedimos que evitem branco e off-white." */
  /* Chave Pix ainda de EXEMPLO: troque pela de vocês */
  pix: { chave: "pix.exemplo@exemplo.com.br", nome: "Bernardo", cidade: "Brasilia" },
  /* URL do Apps Script (termina em /exec). Vazio = modo demonstração, com os dados abaixo */
  endpoint: "https://script.google.com/macros/s/AKfycbwe2ebey3I2-phbpo3tPo9TADstr0wBc9GZm9G5GPLJ4sxultUDa_sstM2l0k6JDUcT/exec"
};

window.LOCAIS = [
  { t: "Cerimônia", quando: "Sábado, 28 de agosto de 2027, 16h",
    nome: "Paróquia Nossa Senhora das Graças da Medalha Milagrosa",
    end: "SGAN 908, Asa Norte, Brasília - DF, 70790-080" },
  { t: "Recepção", quando: "Logo após a cerimônia",
    nome: "Villa Real Eventos",
    end: "Colônia Agrícola Samambaia, Lote 1A, Vicente Pires, Brasília - DF, 72002-055" }
];

/* Texto de EXEMPLO: mande a história de vocês que eu substituo */
window.HIST = [
  ["Ano", "Como nos conhecemos", "Conte aqui como vocês se conheceram."],
  ["Ano", "Um momento marcante", "Uma viagem, a primeira casa, um bichinho..."],
  ["Ano", "O pedido", "Onde e como foi o pedido."]
];

/* Usados no modo demonstração e como ponto de partida */
window.PRESENTES_EXEMPLO = [
  { id: "a1", titulo: "Jantar romântico na lua de mel", valor: 250, icone: "jantar", linkCartao: "" },
  { id: "a2", titulo: "Passeio de barco", valor: 400, icone: "barco", linkCartao: "" },
  { id: "a3", titulo: "Diária no hotel", valor: 600, icone: "hotel", linkCartao: "" },
  { id: "a4", titulo: "Jogo de panelas", valor: 350, icone: "panela", linkCartao: "" },
  { id: "a5", titulo: "Cota para as passagens", valor: 500, icone: "aviao", linkCartao: "" },
  { id: "a6", titulo: "Presente livre", valor: 0, icone: "presente", linkCartao: "" }
];

window.ICONES = {
  presente: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0",
  jantar: "M4 20h16M6 20V9h12v11M9 9V5h6v4",
  barco: "M3 17l2 3h14l2-3M5 17h14l-2-6H7zM12 11V4l5 4",
  hotel: "M3 18V8m0 6h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 12a2 2 0 1 0 0-.1",
  panela: "M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 11h2M20 11h2M9 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4",
  cafe: "M6 4h10v4H6zM6 8h10l-1 12H7zM16 11h2a2 2 0 0 1 0 4h-2",
  aviao: "M2 16l20-8-3-2-7 3-5-3-2 1 4 4-4 2-2-1-1 1 3 3z",
  planta: "M12 21v-8M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2-5-5-5 0 3 2 5 5 5zM8 21h8",
  casa: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  coracao: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"
};

/* Acesso ao backend (Planilha Google) */
window.API = {
  async ler(chave) {
    const u = CFG.endpoint + (chave ? "?chave=" + encodeURIComponent(chave) : "");
    const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
  },
  async enviar(corpo) {
    const r = await fetch(CFG.endpoint, { method: "POST", body: JSON.stringify(corpo) });
    const j = await r.json(); if (!j.ok) throw new Error(j.erro || "Falha ao salvar"); return j;
  }
};
