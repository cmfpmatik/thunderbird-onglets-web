# Strikethrough button and web tabs

*[Version française](README.md)*

Extension for Thunderbird 140 or later, with a French interface. It adds:

- **web tabs**: your sites open in Thunderbird tabs, from a drop-down menu in the top toolbar or from buttons in the vertical bar on the left;
- **a strikethrough button** in the formatting toolbar of the compose window.

## Web tabs

- Available in every panel: mail, address book, calendar, tasks, chat, settings. The menu is also available in a separate message window.
- **96 suggested sites** (social networks, messaging, AI, Google, Microsoft, common services), plus any other address.
- **Site icons** are fetched automatically and can be replaced with an emoji, an image or an initial.
- **Stay signed in** after Thunderbird restarts. Turn this off on a shared computer.
- **WhatsApp Web and Microsoft Teams** open in Thunderbird, which they normally reject.

To configure: **Onglets web › Configurer les onglets…**

The "Bouton Barré" from [Webmail pour Thunderbird](https://github.com/cmfpmatik/thunderbird-webmail) is a separate extension: there is no need to install both, or the strikethrough button appears twice.

## Accessibility

- The menu and settings work with the keyboard: Alt+Shift+O opens the menu, then use the arrow keys, Home, End or a site's first letter.
- Explicit names for screen readers, text size up to 200%, stronger contrast.

## Installation

```bash
git clone https://github.com/cmfpmatik/thunderbird-onglets-web.git
cd thunderbird-onglets-web
./build.sh
```

Then in Thunderbird: **menu ≡ › Add-ons and Themes › gear icon › Install Add-on From File…** and choose `dist/onglets-web.xpi`.

## Permissions and privacy

Access to websites is used to:

- download icons, from the sites or their publishers;
- identify as Firefox to WhatsApp and Teams;
- extend the session cookies of your sites and their sign-in pages by 90 days, if "Rester connecté" is ticked.

Your list of sites stays in Thunderbird. The extension sends nothing to its author.

Site names and logos belong to their owners; no logo is included in this repository.
