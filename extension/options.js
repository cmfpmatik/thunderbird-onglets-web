"use strict";

const EMOJIS = {
  "🌐": "Web",
  "🏠": "Maison",
  "📅": "Calendrier",
  "✅": "Tâches",
  "📁": "Dossier",
  "📊": "Graphique",
  "📈": "Courbe",
  "💶": "Argent",
  "🧾": "Facture",
  "📦": "Colis",
  "🛒": "Achats",
  "👥": "Contacts",
  "💬": "Discussion",
  "📞": "Téléphone",
  "📧": "E-mail",
  "📰": "Actualités",
  "🎓": "Formation",
  "🔧": "Outils",
  "🖥": "Ordinateur",
  "🔒": "Sécurité",
  "☁": "Nuage",
  "🤖": "Robot",
  "🗺": "Carte",
  "🎬": "Vidéo",
  "🎵": "Musique",
  "⭐": "Étoile",
};
const ICON_SIZE = 64;
const $ = (id) => document.getElementById(id);
let links = [];

function status(text) {
  $("status").textContent = text;
}

async function save(done = "Enregistré.") {
  try {
    await saveLinks(links);
    status(done);
  } catch (e) {
    status(`Enregistrement impossible : ${e.message}`);
  }
}

// --- Icônes

// Réduit une image à 64 × 64 et la renvoie en data:.
async function shrink(blob) {
  const src = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    // Un SVG peut ne pas avoir de dimensions.
    const w = img.naturalWidth || ICON_SIZE;
    const h = img.naturalHeight || ICON_SIZE;
    const scale = ICON_SIZE / Math.max(w, h);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = ICON_SIZE;
    canvas.getContext("2d").drawImage(
      img, (ICON_SIZE - w * scale) / 2, (ICON_SIZE - h * scale) / 2, w * scale, h * scale
    );
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(src);
  }
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`réponse ${response.status}`);
  return response;
}

// Icônes annoncées par la page (la plus grande d'abord) et /favicon.ico. Quand le
// site renvoie vers un autre (page de connexion), son propre /favicon.ico passe devant.
async function siteIcon(url) {
  const favicon = new URL("/favicon.ico", url).href;
  let candidates = [favicon];
  try {
    const page = await download(url);
    const doc = new DOMParser().parseFromString(await page.text(), "text/html");
    const found = [...doc.querySelectorAll('link[rel~="icon" i], link[rel="apple-touch-icon" i]')]
      .filter((l) => l.getAttribute("href"))
      .map((l) => ({
        href: new URL(l.getAttribute("href"), page.url).href,
        size: parseInt(l.getAttribute("sizes"), 10) || (l.rel.includes("apple") ? 180 : 16),
      }))
      .sort((a, b) => b.size - a.size)
      .map((f) => f.href);
    const moved = new URL(page.url).host !== new URL(url).host;
    candidates = moved ? [favicon, ...found] : [...found, favicon];
  } catch {
    // Page inaccessible : il reste /favicon.ico.
  }
  if (SUGGESTED_ICONS[url]) candidates.unshift(SUGGESTED_ICONS[url]);
  for (const candidate of candidates) {
    try {
      return await shrink(await (await download(candidate)).blob());
    } catch {
      // Icône suivante.
    }
  }
  return "";
}

// Récupère l'icône des sites qui n'en ont pas encore et dont l'icône n'a pas été
// choisie à la main.
const showers = new WeakMap(); // lien -> rafraîchit l'icône de sa ligne
const fetching = new Set();

async function fetchIcons() {
  const pending = links.filter((l) => l.auto && l.url && !l.icon && !fetching.has(l.url));
  await Promise.all(pending.map(async (link) => {
    const url = link.url;
    fetching.add(url);
    status("Recherche de l'icône…");
    const icon = await siteIcon(url);
    fetching.delete(url);
    // L'adresse ou l'icône a pu être changée, ou le lien supprimé, entre-temps.
    if (link.url !== url || !link.auto || !links.includes(link)) return;
    if (!icon) return status(`Pas d'icône trouvée pour « ${linkTitle(link)} » : choisissez un emoji ou une image.`);
    link.icon = icon;
    showers.get(link)();
    await save();
  }));
}

// --- Lignes

const ROW_ACTIONS = {
  ".icon": "Changer l'icône", ".up": "Monter", ".down": "Descendre", ".remove": "Supprimer",
};

function addRow(link) {
  const row = $("row").content.cloneNode(true).querySelector(".row");
  const q = (selector) => row.querySelector(selector);
  const showIcon = () => { q(".icon img").src = linkIcon(link); };
  // Choix manuel : l'icône ne suivra plus l'adresse du site.
  const showName = () => {
    const name = link.name || (link.url ? linkTitle(link) : "nouveau site");
    row.setAttribute("aria-label", name);
    for (const [selector, action] of Object.entries(ROW_ACTIONS)) {
      q(selector).title = action;
      q(selector).setAttribute("aria-label", `${action} : ${name}`);
    }
  };
  const setIcon = (icon) => { link.icon = icon; link.auto = false; showIcon(); return save(); };

  q(".name").value = link.name;
  q(".url").value = link.url;
  q(".menu").checked = link.menu;
  q(".button").checked = link.button;
  showIcon();
  showName();

  q(".name").addEventListener("change", (e) => { link.name = e.target.value.trim(); showIcon(); showName(); save(); });
  q(".url").addEventListener("change", (e) => {
    const typed = e.target.value.trim();
    const url = cleanUrl(typed);
    const wrong = !!typed && !url;
    q(".error").textContent = wrong ? "Adresse incorrecte : elle doit commencer par http:// ou https://." : "";
    e.target.setAttribute("aria-invalid", wrong);
    if (wrong) return; // l'ancienne adresse reste enregistrée
    if (url === link.url) return;
    link.url = e.target.value = url;
    if (link.auto) link.icon = "";
    showIcon();
    showName();
    save();
    fetchIcons();
  });
  q(".menu").addEventListener("change", (e) => { link.menu = e.target.checked; save(); });
  q(".button").addEventListener("change", (e) => { link.button = e.target.checked; save(); });

  q(".up").addEventListener("click", () => move(row, link, -1));
  q(".down").addEventListener("click", () => move(row, link, 1));
  q(".remove").addEventListener("click", () => {
    if (link.url && !confirm(`Supprimer « ${linkTitle(link)} » ?`)) return;
    links.splice(links.indexOf(link), 1);
    // Sans cela, le clavier repartirait du haut de la page.
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    (next?.querySelector(".name") || $("mine")).focus();
    save(`« ${row.getAttribute("aria-label")} » supprimé.`);
  });

  q(".icon").addEventListener("click", () => {
    q(".picker").hidden = !q(".picker").hidden;
    q(".icon").setAttribute("aria-expanded", !q(".picker").hidden);
  });
  for (const [emoji, name] of Object.entries(EMOJIS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = emoji;
    button.title = name;
    button.setAttribute("aria-label", name);
    button.addEventListener("click", () => setIcon(emojiIcon(emoji)));
    q(".emojis").append(button);
  }
  q(".own").addEventListener("change", (e) => {
    const text = e.target.value.trim();
    if (text) setIcon(emojiIcon(text));
  });
  q(".letter").addEventListener("click", () => setIcon(""));

  q(".site").addEventListener("click", () => {
    if (!link.url) return status("Indiquez d'abord l'adresse du site.");
    link.auto = true;
    link.icon = "";
    showIcon();
    save();
    fetchIcons();
  });

  q(".file").addEventListener("click", () => q(".upload").click());
  q(".upload").addEventListener("change", async (e) => {
    const [file] = e.target.files;
    e.target.value = "";
    if (!file) return;
    let icon;
    try {
      icon = await shrink(file);
    } catch {
      return status("Ce fichier n'est pas une image lisible.");
    }
    await setIcon(icon);
  });

  $("rows").append(row);
  showers.set(link, showIcon);
  return row;
}

function move(row, link, step) {
  const from = links.indexOf(link);
  const to = from + step;
  if (to < 0 || to >= links.length) return;
  links.splice(to, 0, ...links.splice(from, 1));
  // On déplace la ligne voisine, pour que le bouton utilisé garde le focus.
  if (step < 0) row.after(row.previousElementSibling);
  else row.before(row.nextElementSibling);
  save(`Position ${to + 1} sur ${links.length}.`);
}

function addLink(name, url) {
  // Le nom d'un espace Thunderbird n'accepte que lettres, chiffres et « _ ».
  const id = "lien_" + crypto.randomUUID().replaceAll("-", "");
  const link = { id, name, url, icon: "", auto: true, menu: true, button: false };
  links.push(link);
  return addRow(link);
}

$("add").addEventListener("click", () => addLink("", "").querySelector(".name").focus());

for (const [group, sites] of Object.entries(SUGGESTIONS)) {
  const optgroup = document.createElement("optgroup");
  optgroup.label = group;
  optgroup.append(...sites.map(([name, url]) => new Option(name, url)));
  $("suggest").append(optgroup);
}

$("suggest").addEventListener("change", (e) => {
  const { text, value: url } = e.target.selectedOptions[0];
  e.target.value = "";
  if (!url) return;
  if (links.some((l) => l.url === url)) return status(`« ${text} » est déjà dans la liste.`);
  addLink(text, url);
  save(`« ${text} » ajouté.`);
  fetchIcons();
});

$("stay").addEventListener("change", (e) => messenger.storage.local.set({ stayLoggedIn: e.target.checked }));

$("size").addEventListener("change", async (e) => {
  await messenger.storage.local.set({ textSize: Number(e.target.value) });
  applyTextSize();
});

(async () => {
  $("size").value = await applyTextSize();
  links = await loadLinks();
  for (const link of links) {
    link.auto ??= !link.icon; // liens de la version 1.1.0
    addRow(link);
  }
  fetchIcons();
  $("stay").checked = (await messenger.storage.local.get({ stayLoggedIn: true })).stayLoggedIn;
})();
