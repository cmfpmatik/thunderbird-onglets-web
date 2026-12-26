"use strict";

// Liste des onglets web, partagée par le menu, les options et l'arrière-plan.
// Un lien : { id, name, url, icon, auto, menu, button }
//   icon   : image en data:, ou "" pour une pastille avec l'initiale du nom
//   auto   : icône récupérée sur le site ; false si elle a été choisie à la main
//   menu   : présent dans le menu déroulant
//   button : a son propre bouton dans la barre verticale de gauche

async function loadLinks() {
  return (await messenger.storage.local.get({ links: [] })).links;
}

function saveLinks(links) {
  return messenger.storage.local.set({ links });
}

// Adresse complète, ou "" si ce n'est pas une page web.
function cleanUrl(text) {
  text = text.trim();
  if (!text) return "";
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = "https://" + text;
  try {
    const url = new URL(text);
    return /^https?:$/.test(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function linkTitle(link) {
  return link.name.trim() || new URL(link.url).hostname;
}

function svgIcon(content) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">${content}</svg>`
  );
}

function svgText(text) {
  return text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
}

function emojiIcon(emoji) {
  return svgIcon(`<text x="16" y="17" font-size="25" text-anchor="middle" dominant-baseline="central">${svgText(emoji)}</text>`);
}

const TILE_COLORS = ["#c0392b", "#b9560f", "#7a6a00", "#2e7d32", "#00796b", "#1565c0", "#6a3fb5", "#ad1457"];

function letterIcon(title) {
  const letter = ([...title][0] || "?").toUpperCase();
  let sum = 0;
  for (const c of title) sum = (sum * 31 + c.codePointAt(0)) % 9973;
  return svgIcon(
    `<rect width="32" height="32" rx="7" fill="${TILE_COLORS[sum % TILE_COLORS.length]}"/>` +
    `<text x="16" y="17" font-size="20" font-weight="700" font-family="sans-serif" fill="#fff" text-anchor="middle" dominant-baseline="central">${svgText(letter)}</text>`
  );
}

function linkIcon(link) {
  return link.icon || letterIcon(link.name.trim() || (link.url ? new URL(link.url).hostname : ""));
}

// Taille du texte du menu et des options, réglable pour la basse vision.
async function applyTextSize() {
  const { textSize } = await messenger.storage.local.get({ textSize: 100 });
  document.documentElement.style.fontSize = `${textSize}%`;
  return textSize;
}
