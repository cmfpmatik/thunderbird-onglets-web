"use strict";

// --- Rester connecté : Thunderbird efface à sa fermeture les cookies « de session »
// (sans date d'expiration), et il faut alors se reconnecter. On leur donne une date,
// uniquement pour les sites de la liste et les pages où leurs onglets mènent
// (page de connexion d'un autre site, par exemple). Se déconnecter du site
// continue de supprimer ses cookies normalement.

const COOKIE_DAYS = 90;
const keptHosts = new Map(); // hôte -> protocole
let stayLoggedIn = false;

function isKept(cookie) {
  const domain = cookie.domain.replace(/^\./, "");
  if (cookie.hostOnly) return keptHosts.has(domain);
  return [...keptHosts.keys()].some((host) => host === domain || host.endsWith("." + domain));
}

async function keepCookie(cookie) {
  if (!stayLoggedIn || !cookie.session || !isKept(cookie)) return;
  const host = cookie.domain.replace(/^\./, "");
  const protocol = cookie.secure ? "https:" : keptHosts.get(host) || "https:";
  const details = {
    url: `${protocol}//${host}${cookie.path}`,
    name: cookie.name,
    value: cookie.value,
    path: cookie.path,
    secure: cookie.secure,
    httpOnly: cookie.httpOnly,
    sameSite: cookie.sameSite,
    storeId: cookie.storeId,
    firstPartyDomain: cookie.firstPartyDomain,
    expirationDate: Math.floor(Date.now() / 1000) + COOKIE_DAYS * 86400,
  };
  if (!cookie.hostOnly) details.domain = cookie.domain;
  if (cookie.partitionKey) details.partitionKey = cookie.partitionKey;
  await messenger.cookies.set(details).catch(console.error);
}

async function keepExisting() {
  if (!stayLoggedIn) return;
  const cookies = await messenger.cookies.getAll({ session: true, firstPartyDomain: null, partitionKey: {} });
  await Promise.all(cookies.map(keepCookie));
}

messenger.cookies.onChanged.addListener(({ removed, cookie }) => {
  if (!removed) keepCookie(cookie);
});

function addHost(address) {
  const url = new URL(address);
  if (!/^https?:$/.test(url.protocol) || keptHosts.get(url.hostname) === url.protocol) return false;
  keptHosts.set(url.hostname, url.protocol);
  return true;
}

messenger.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (!change.url) return;
  const ours = spaces.some((s) => s.spaceId === tab.spaceId) ||
    [...openTabs.values()].some((t) => t.tabId === tabId);
  if (ours && addHost(change.url)) keepExisting();
});

async function updateCookies() {
  ({ stayLoggedIn } = await messenger.storage.local.get({ stayLoggedIn: true }));
  keptHosts.clear();
  for (const link of await loadLinks()) if (link.url) addHost(link.url);
  await keepExisting();
}
messenger.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.links || changes.stayLoggedIn)) updateCookies();
});
updateCookies();
