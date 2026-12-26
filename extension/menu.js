"use strict";

(async () => {
  await applyTextSize();
  const links = (await loadLinks()).filter((l) => l.menu && l.url);
  document.getElementById("empty").hidden = links.length > 0;
  for (const link of links) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "menuitem");
    button.tabIndex = -1;
    button.title = link.url;
    const img = document.createElement("img");
    img.src = linkIcon(link);
    img.alt = "";
    const label = document.createElement("span");
    label.textContent = linkTitle(link);
    button.append(img, label);
    button.addEventListener("click", async () => {
      await messenger.runtime.sendMessage({ open: link.id });
      window.close();
    });
    document.getElementById("links").append(button);
  }
  items()[0].focus();
})();

document.getElementById("config").addEventListener("click", async () => {
  await messenger.runtime.openOptionsPage();
  window.close();
});

// Clavier : flèches, Début, Fin, ou première lettre du nom. Échap ferme (Thunderbird).
function items() {
  return [...document.querySelectorAll('[role="menuitem"]')];
}

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const all = items();
  const at = all.indexOf(document.activeElement);
  let next;
  if (e.key === "ArrowDown") next = all[(at + 1) % all.length];
  else if (e.key === "ArrowUp") next = all[at > 0 ? at - 1 : all.length - 1];
  else if (e.key === "Home") next = all[0];
  else if (e.key === "End") next = all.at(-1);
  else if (e.key.length === 1 && e.key !== " ") {
    const letter = e.key.toLowerCase();
    next = [...all.slice(at + 1), ...all.slice(0, at + 1)]
      .find((item) => item.textContent.trim().toLowerCase().startsWith(letter));
  }
  if (!next) return;
  e.preventDefault();
  next.focus();
});
