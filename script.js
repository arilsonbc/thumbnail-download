// Da maior para a menor resolução
const QUALITIES = [
  { file: "maxresdefault", name: "Máxima (HD)", size: "1280 × 720" },
  { file: "sddefault",     name: "Padrão (SD)", size: "640 × 480" },
  { file: "hqdefault",     name: "Alta",        size: "480 × 360" },
  { file: "mqdefault",     name: "Média",       size: "320 × 180" },
  { file: "default",       name: "Pequena",     size: "120 × 90" },
];

const form = document.getElementById("form");
const input = document.getElementById("url");
const button = form.querySelector("button");
const statusEl = document.getElementById("status");
const results = document.getElementById("results");

// Aceita watch?v=, youtu.be, shorts, live, embed ou só o ID de 11 caracteres
function extractVideoId(text) {
  const value = text.trim();
  const isId = (id) => /^[A-Za-z0-9_-]{11}$/.test(id || "");

  if (isId(value)) return value;

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id = null;

  if (host === "youtu.be") {
    id = parts[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["shorts", "live", "embed", "v"].includes(parts[0])) id = parts[1];
  }

  return isId(id) ? id : null;
}

// Retorna null quando o vídeo não tem essa resolução (o servidor responde 404)
async function fetchThumbnail(videoId, quality) {
  const src = `https://i.ytimg.com/vi/${videoId}/${quality.file}.jpg`;
  const response = await fetch(src);
  if (!response.ok) return null;

  const blob = await response.blob();
  return { ...quality, src, objectUrl: URL.createObjectURL(blob) };
}

function createCard(videoId, thumb) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.src = thumb.objectUrl;
  img.alt = `Thumbnail na resolução ${thumb.size}`;

  const info = document.createElement("div");
  info.className = "info";

  const label = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = thumb.name;
  const size = document.createElement("small");
  size.textContent = thumb.size;
  label.append(name, size);

  const actions = document.createElement("div");
  actions.className = "actions";

  const open = document.createElement("a");
  open.href = thumb.src;
  open.target = "_blank";
  open.rel = "noopener";
  open.textContent = "Abrir";

  const download = document.createElement("button");
  download.type = "button";
  download.textContent = "Baixar";
  download.addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = thumb.objectUrl;
    link.download = `thumbnail-${videoId}-${thumb.file}.jpg`;
    link.click();
  });

  actions.append(open, download);
  info.append(label, actions);
  card.append(img, info);
  return card;
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function clearResults() {
  results.querySelectorAll("img").forEach((img) => URL.revokeObjectURL(img.src));
  results.replaceChildren();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  clearResults();

  const videoId = extractVideoId(input.value);
  if (!videoId) {
    setStatus("Link inválido. Cole o endereço de um vídeo do YouTube.", true);
    input.focus();
    return;
  }

  button.disabled = true;
  setStatus("Buscando thumbnails...");

  const responses = await Promise.allSettled(
    QUALITIES.map((quality) => fetchThumbnail(videoId, quality))
  );
  const thumbs = responses.map((r) => r.value).filter(Boolean);

  if (thumbs.length) {
    results.append(...thumbs.map((thumb) => createCard(videoId, thumb)));
    setStatus(`${thumbs.length} resoluções disponíveis.`);
  } else if (responses.some((r) => r.status === "rejected")) {
    setStatus("Não foi possível conectar. Verifique sua internet e tente novamente.", true);
  } else {
    setStatus("Nenhuma thumbnail encontrada. O vídeo existe?", true);
  }

  button.disabled = false;
});
