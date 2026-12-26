"use strict";

// --- Bouton « Barré » dans la barre de mise en forme de Thunderbird, qui n'en a pas
// (Format > Style de texte > Barré seulement). Extension à part : Thunderbird
// n'accepte qu'un bouton de rédaction par extension.

messenger.composeAction.onClicked.addListener((tab) =>
  messenger.tabs.executeScript(tab.id, { code: 'document.execCommand("strikeThrough")' })
);

// --- Onglets web : un bouton par lien choisi dans la barre verticale de gauche,
// visible dans tous les panneaux de la fenêtre principale.

let spaces = []; // [{ id: id du lien, spaceId, state }] dans l'ordre affiché
const openTabs = new Map(); // id du lien -> { tabId, url }, pour les liens sans bouton

function spaceArgs(link) {
  return [
    // « relaxed » : les connexions qui passent par un autre site restent dans l'onglet.
    { url: link.url, linkHandler: "relaxed" },
    { title: linkTitle(link), defaultIcons: linkIcon(link) },
  ];
}

async function updateSpaces() {
  const wanted = (await loadLinks()).filter((l) => l.button && l.url);

  // Retirer un bouton ferme son onglet : on garde donc ceux qui ne changent pas de place.
  spaces = await removeMissing(wanted);
  let same = 0;
  while (same < spaces.length && spaces[same].id === wanted[same].id) same++;
  for (const space of spaces.splice(same)) await messenger.spaces.remove(space.spaceId);

  for (const [i, link] of wanted.entries()) {
    const args = spaceArgs(link);
    const state = JSON.stringify(args);
    if (i >= spaces.length) {
      const space = await messenger.spaces.create(link.id, ...args);
      spaces.push({ id: link.id, spaceId: space.id, state });
    } else if (spaces[i].state !== state) {
      await messenger.spaces.update(spaces[i].spaceId, ...args);
      spaces[i].state = state;
    }
  }
}

async function removeMissing(wanted) {
  const kept = [];
  for (const space of spaces) {
    if (wanted.some((l) => l.id === space.id)) kept.push(space);
    else await messenger.spaces.remove(space.spaceId);
  }
  return kept;
}

// Une mise à jour à la fois, dans l'ordre.
let queue = Promise.resolve();
function refresh() {
  queue = queue.then(updateSpaces).catch(console.error);
}
messenger.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.links) refresh();
});
refresh();

// --- Ouverture depuis le menu déroulant : l'onglet déjà ouvert est réutilisé.

async function openLink(id) {
  await queue;
  const link = (await loadLinks()).find((l) => l.id === id);
  if (!link?.url) return;
  const space = spaces.find((s) => s.id === id);
  const tab = space ? await messenger.spaces.open(space.spaceId) : await openTab(link);
  await messenger.windows.update(tab.windowId, { focused: true });
}

async function openTab(link) {
  const known = openTabs.get(link.id);
  if (known?.url === link.url) {
    try {
      return await messenger.tabs.update(known.tabId, { active: true });
    } catch {
      // Onglet fermé entre-temps : on en ouvre un autre.
    }
  }
  const tab = await messenger.tabs.create({ url: link.url, linkHandler: "relaxed" });
  openTabs.set(link.id, { tabId: tab.id, url: link.url });
  return tab;
}

messenger.runtime.onMessage.addListener((message) => {
  if (message.open) return openLink(message.open);
});
