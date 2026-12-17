![GitHub release (latest by date)](https://img.shields.io/github/v/release/Talaren/FoundryVTT-PlayerStatus?style=for-the-badge)
![GitHub release (latest by date)](https://img.shields.io/github/downloads/Talaren/FoundryVTT-PlayerStatus/latest/module.zip?style=for-the-badge)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https://forge-vtt.com/api/bazaar/package/playerStatus&colorB=green&style=for-the-badge)

![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=green&style=for-the-badge)

# PlayerStatus

Show who is away or typing in Foundry's player list. Requires PlayerListStatus 5.0.1 or later.

* [Icon](#icon)
* [Commands](#commands)
* [Manifest URL](#manifest-url)

## Icon
![Afk Icon](img/afk_icon.webp "Afk Icon")

Click the button to toggle your AFK status. The 💤 indicator stays visible until you return, independently of Foundry’s automatic idle indicator.

The typing indicator appears when you enter or paste text. It disappears when the editor clears or you stop typing for five seconds by default. If Foundry rejects a message and keeps your draft, the usual timeout still applies. You can place each icon before the online dot, before the name or after the name.

Each client can choose a speech bubble animation (typing dots, pulse, float, glow, wobble or none) and a transparent or white background under **Player Status**. The defaults are typing dots and a transparent background. These preferences affect all speech bubbles you see. The GM still chooses the typing icon and its position for the world.

## Commands

- `/afk [reason]` or `brb [reason]` marks you as away. The optional reason appears in chat if notifications are enabled.
- `/back` marks you as present. Sending a regular message also clears AFK unless you disable that option. Invalid commands and cancelled messages leave AFK unchanged.

## Manifest URL

[https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json](https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json)
