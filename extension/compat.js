"use strict";

// --- WhatsApp Web et Teams refusent Thunderbird, qui a pourtant le même moteur que
// Firefox : on s'y présente sous le nom de la version de Firefox correspondante,
// dans les requêtes et dans la page.

const FIREFOX_AGENT = navigator.userAgent.replace(/Thunderbird\//, "Firefox/");
const FIREFOX_SITES = [
  "https://web.whatsapp.com/*",
  "https://teams.microsoft.com/*",
  "https://teams.cloud.microsoft/*",
  "https://teams.live.com/*",
];

messenger.webRequest.onBeforeSendHeaders.addListener(
  ({ requestHeaders }) => {
    for (const header of requestHeaders) {
      if (header.name.toLowerCase() === "user-agent") header.value = FIREFOX_AGENT;
    }
    return { requestHeaders };
  },
  { urls: FIREFOX_SITES },
  ["blocking", "requestHeaders"]
);

messenger.contentScripts.register({
  matches: FIREFOX_SITES,
  allFrames: true,
  runAt: "document_start",
  js: [{
    code: `Object.defineProperty(window.wrappedJSObject.Navigator.prototype, "userAgent", {
      get: exportFunction(() => ${JSON.stringify(FIREFOX_AGENT)}, window),
      configurable: true, enumerable: true,
    });`,
  }],
});
