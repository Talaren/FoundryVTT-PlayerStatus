![GitHub release (latest by date)](https://img.shields.io/github/v/release/Talaren/FoundryVTT-PlayerStatus?style=for-the-badge)
![GitHub release (latest by date)](https://img.shields.io/github/downloads/Talaren/FoundryVTT-PlayerStatus/latest/module.zip?style=for-the-badge)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https://forge-vtt.com/api/bazaar/package/playerStatus&colorB=green&style=for-the-badge)

![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=green&style=for-the-badge)

# PlayerStatus

Show who is away or typing in Foundry's player list. Requires PlayerListStatus 5.0.1 or later.

* [Icon](#icon)
* [World settings](#world-settings)
* [Commands](#commands)
* [Manifest URL](#manifest-url)

## Icon
![Afk Icon](img/afk_icon.webp "Afk Icon")

Click the button to toggle your AFK status. The 💤 indicator stays visible until you return, independently of Foundry’s automatic idle indicator.

The typing indicator appears when you enter or paste text. It disappears when the editor clears or you stop typing for five seconds by default. If Foundry rejects a message and keeps your draft, the usual timeout still applies.

## World settings

The GM configures **Player Status** for the whole world. Each icon can appear before the online dot, before the name or after the name. The typing icon can be an hourglass or a speech bubble. The bubble supports typing dots, pulse, float, glow, wobble or no animation, with a transparent or white background. By default, the dots animate on a transparent background that adapts to the interface theme. Players who prefer reduced motion in their system settings see a static bubble.

The GM chooses when AFK ends automatically. In 5.1.0, this world setting replaces the previous per-browser preference. Existing worlds start with the default.

| Setting | Effect |
| --- | --- |
| After posting a message (default) | Your own message must be posted. Invalid commands and cancelled messages leave AFK unchanged. |
| When typing or pasting text | Entering non-blank text ends AFK, even if the typing indicator is disabled. |
| Never | You return manually with the toolbar button or `/back`. |

## Commands

- `/afk [reason]` or `brb [reason]` marks you as away. The optional reason appears in chat if notifications are enabled.
- `/back` marks you as present in all three modes.

## Manifest URL

[https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json](https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json)
