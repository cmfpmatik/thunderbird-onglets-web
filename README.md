# Bouton Barré et onglets web

*[English version](README.en.md)*

Extension pour Thunderbird 140 ou plus récent. Elle ajoute :

- **des onglets web** : vos sites s'ouvrent dans des onglets de Thunderbird, depuis un menu déroulant de la barre du haut ou des boutons dans la barre verticale de gauche ;
- **un bouton Barré** dans la barre de mise en forme de la fenêtre de rédaction.

## Onglets web

- Présents dans tous les panneaux : courrier, carnet d'adresses, agenda, tâches, messagerie, paramètres. Dans une fenêtre de message séparée, le menu est disponible.
- **96 sites proposés** (réseaux sociaux, messageries, IA, Google, Microsoft, services courants), et toute autre adresse.
- **Icône du site** récupérée automatiquement, remplaçable par un emoji, une image ou une initiale.
- **Rester connecté** : les connexions sont conservées après un redémarrage de Thunderbird. Option à décocher sur un poste partagé.
- **WhatsApp Web et Microsoft Teams** s'ouvrent dans Thunderbird, qu'ils refusent normalement.

Pour configurer : **Onglets web › Configurer les onglets…**

Le « Bouton Barré » de [Webmail pour Thunderbird](https://github.com/cmfpmatik/thunderbird-webmail) est une autre extension : inutile d'installer les deux, sinon le bouton Barré apparaît en double.

## Accessibilité

- Menu et configuration utilisables au clavier : Alt+Maj+O ouvre le menu, puis flèches, Début, Fin ou première lettre du site.
- Noms explicites pour les lecteurs d'écran, taille du texte réglable jusqu'à 200 %, contrastes renforcés.

## Installation

```bash
git clone https://github.com/cmfpmatik/thunderbird-onglets-web.git
cd thunderbird-onglets-web
./build.sh
```

Puis, dans Thunderbird : **menu ≡ › Modules complémentaires et thèmes › roue dentée › Installer un module depuis un fichier…** et choisissez `dist/onglets-web.xpi`.

## Autorisations et vie privée

L'accès aux sites web sert à :

- télécharger les icônes, depuis les sites ou leurs éditeurs ;
- se présenter comme Firefox à WhatsApp et Teams ;
- prolonger de 90 jours les cookies de session de vos sites et de leurs pages de connexion, si « Rester connecté » est coché.

Votre liste de sites reste dans Thunderbird. L'extension n'envoie rien à son auteur.

Les noms et logos des sites appartiennent à leurs propriétaires ; aucun logo n'est inclus dans ce dépôt.
