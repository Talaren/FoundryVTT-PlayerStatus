![GitHub release (latest by date)](https://img.shields.io/github/v/release/Talaren/FoundryVTT-PlayerStatus?style=for-the-badge)
![GitHub release (latest by date)](https://img.shields.io/github/downloads/Talaren/FoundryVTT-PlayerStatus/latest/module.zip?style=for-the-badge)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https://forge-vtt.com/api/bazaar/package/playerStatus&colorB=green&style=for-the-badge)

![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=green&style=for-the-badge)

# Player Status

Glance at the player list in the lower-left corner of Foundry VTT to see who is away from the keyboard (AFK) and who is typing in chat.

**New in 5.3.0** — The GM can [preview typing and AFK icons](#preview-icons) in the settings window before saving. Existing worlds keep their current choices.

![Typing icons from speech bubble to pencil and AFK icons from sleep to candle](img/status-icons-5.2.0.png)

* [Getting started](#getting-started)
* [Commands](#commands)
* [World settings](#world-settings)
  * [When AFK ends](#when-afk-ends)
  * [Typing indicator](#typing-indicator)
* [Icon settings](#icon-settings)
  * [Preview icons](#preview-icons)
  * [Icon-specific animations](#icon-specific-animations)
  * [Example for a fantasy game](#example-for-a-fantasy-game)
* [Manifest URL](#manifest-url)
* [Development](#development)

## Getting started

1. Install **Player Status** and its required library, [Player List Status](https://github.com/Talaren/FoundryVTT-PlayerListStatus) **5.0.1 or later**. You can use the [manifest URL](#manifest-url) to install Player Status.
2. As GM, enable both modules under **Manage Modules** in your world.
3. Open **Configure Settings → Player Status** to choose how the indicators work for everyone.

With **Player List Status 5.1.0**, the player list stays at full opacity while a status icon is visible. Foundry resumes its usual fading behavior when the last visible status disappears.

## Commands

Click the **AFK** button in the token controls to mark yourself as away. Click it again to return. Your AFK status is independent of Foundry's automatic idle indicator.

![AFK button in the token controls](img/afk_icon.webp)

You can also use chat commands, even when the scene controls are unavailable.

| Type in chat | Result |
| --- | --- |
| `/afk` or `brb` | Mark yourself as away. |
| `/afk Coffee break` or `brb Coffee break` | Mark yourself as away with an optional reason. If chat notifications are enabled, everyone in chat can see the reason. |
| `/back` | Return immediately in any of the three AFK modes. |

## World settings

The GM manages all 18 settings for the world. Players control their own AFK status. Both AFK and typing are enabled by default.

- **AFK visibility** — The AFK icon is visible by default. Hiding it keeps AFK commands and chat notifications available.
- **Chat notifications** — Announce when someone goes AFK or returns. Notifications are off by default.
- **Disable a feature** — Turn off the AFK system or the typing display independently. Changing either switch reloads connected clients.

### When AFK ends

Under **Automatically end AFK in chat**, choose what happens when an away player starts writing.

| Mode | When you return |
| --- | --- |
| **After posting a message** (default) | Foundry successfully posts your own chat message. Drafts, invalid commands and cancelled submissions leave you AFK. |
| **When typing or pasting text** | You enter or paste non-blank text in chat. This works even when the typing display is disabled. |
| **Never** | You use the AFK button or `/back`. You can send messages while staying AFK. |

Suppose you type “I'm back” and then delete the draft. With **When typing or pasting text**, the first letter clears AFK. With **After posting a message**, you stay AFK.

If you upgrade from a version before 5.1.0, the world starts with **After posting a message**. This setting replaces the old per-browser preference.

### Typing indicator

The indicator appears when you type or paste text in chat. It disappears as soon as the editor clears or after **5 seconds** without typing. The GM can change this timeout. If Foundry rejects a message and keeps the draft, the timeout still applies.

## Icon settings

In **Configure Settings → Player Status**, use the AFK and typing controls to style each indicator. Save your changes to update icons already visible on connected clients.

| Setting | Choices | Default |
| --- | --- | --- |
| Icon | [Eight options per status](#icon-specific-animations) | Speech bubble for typing, Sleep for AFK |
| Animation | Icon-specific, Pulse, Float, Glow, Wobble or No animation | Icon-specific for typing, No animation for AFK |
| Background | Transparent, White, Black, Translucent or Match interface theme | Transparent |
| Animation speed | Slow (2.4 s), Normal (1.6 s) or Fast (1 s) per cycle | Normal |
| Icon size | Small (16 px), Normal (20 px) or Large (24 px) | Normal |
| Icon position | Before the online dot, before the player’s name or after the name | After the name |

**Transparent** adapts the icon color to each user's interface and adds a contrasting outline. **Match interface theme** adds a solid light or dark tile. Choose **White** or **Black** for a fixed background, or **Translucent** for a partially transparent dark tile.

**Reduced motion** — If your browser reports a preference for reduced motion, both icons stay still on your device. The GM can also select **No animation** for either status across the whole world.

**Upgrading from 5.1.0** — Your typing icon, background, position and animation carry over. The former **Typing dots** option becomes **Icon-specific**. The speech bubble still shows moving dots, while the hourglass now turns over as its sand runs out. Choose **No animation** for a stationary hourglass.

### Preview icons

Open **Configure Settings → Player Status** as GM. In supported browsers, the **Typing icon** and **AFK icon** menus show all eight choices alongside their names. Use the mouse or arrow keys to browse. Press **Enter** to select an icon or **Escape** to close the menu. Browsers without support for icons inside menus show the current icon beside a standard text list.

| Typing icon | AFK icon |
| --- | --- |
| ![Typing menu with Quill selected in Foundry VTT 14.371](tests/screenshots/typing-picker-14.371.png) | ![AFK menu with Sleep selected in Foundry VTT 14.371](tests/screenshots/afk-picker-14.371.png) |

Change the animation, background, speed or size to see the result in the selected field. Only you see the preview. Close the settings window to discard your changes or click **Save Changes** to update the player list for everyone. Icon position takes effect in the player list when you save.

### Icon-specific animations

Choose **Icon-specific** to use the motion associated with each illustration. Switching icons also switches the motion.

| Typing | Motion | AFK | Motion |
| --- | --- | --- | --- |
| Speech bubble | Three dots rise in sequence | Sleep | Zs rise in sequence |
| Hourglass | Sand falls and the glass turns over | Coffee break | Steam rises from the cup |
| Writing hand | The hand writes | Moon | The crescent glows |
| Keyboard | Keys light up in sequence | Bed | A Z floats above the bed |
| Quill | The feather traces a line | Campfire | The flame flickers |
| Scroll | Lines appear on the parchment | Tavern break | Bubbles rise in the mug |
| Thought bubble | Three dots rise in sequence | Pause | The bars pulse |
| Pencil | The pencil moves in short strokes | Candle | The flame flickers |

### Example for a fantasy game

Set **Typing icon** to **Quill** and **AFK icon** to **Coffee break**. Choose **Icon-specific** for both animations and leave both backgrounds transparent. In this DSA5 session on Foundry VTT 14.371, the GM is typing and Testspieler is away.

| Player with a light interface | GM with a dark interface |
| --- | --- |
| ![Dark quill and coffee cup with a light outline](tests/screenshots/quill-coffee-light-14.371.png) | ![Light quill and coffee cup on the dark player list](tests/screenshots/quill-coffee-dark-14.371.png) |

## Manifest URL

[https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json](https://github.com/Talaren/FoundryVTT-PlayerStatus/releases/latest/download/module.json)

## Development

Open the cloned repository in your preferred editor. Foundry loads [scripts/playerstatus.js](scripts/playerstatus.js) directly, so you can start without a build step or `npm install`. Editors with EditorConfig support read the formatting rules from [.editorconfig](.editorconfig).

Run the tests from the repository root with Node.js 26, the version used in CI. These tests run without Foundry.

```sh
node --test tests/*.test.mjs
```

### Try changes in Foundry

1. In your Foundry user data directory, create `Data/modules/playerStatus/` and copy `module.json`, `LICENSE`, `scripts/` and `languages/` into it. If the module is already installed, use a separate user data directory for testing to keep your installation intact.
2. Install [Player List Status](https://github.com/Talaren/FoundryVTT-PlayerListStatus) and enable both modules in a test world.
3. Join as GM and player in separate browser sessions. Type in chat, try `/afk Coffee` and `/back`, and check the icons in both player lists.

On Linux or macOS, you can link the files instead of copying them. Run these commands from the repository root after replacing the example path. The destination must be new.

```sh
target="/path/to/FoundryVTT/Data/modules/playerStatus"
mkdir "$target" && ln -s "$PWD/module.json" "$PWD/LICENSE" "$PWD/scripts" "$PWD/languages" "$target/"
```

After edits, refresh each client. If you copied the files, copy your changes first. Restart Foundry after editing `module.json`.
