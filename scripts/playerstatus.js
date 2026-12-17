// noinspection JSCheckFunctionSignatures

import {registerAppearance, registerWorldSetting} from "./settings.mjs";
import {previewStatusIcons} from "./iconPreview.mjs";
import {createStatusIcon} from "./statusIcons.mjs";
import AfkStatus from "./afkStatus.mjs";
import WrittingStatus from "./writtingStatus.mjs";

let afkRegistered = false;
let typingRegistered = false;

Hooks.on("renderSettingsConfig", previewStatusIcons);

Hooks.once('playerListStatusInit', function (register) {
    registerWorldSetting(AfkStatus.moduleName, "showAfkIndicator", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showAfkIndicator"),
        type: Boolean,
        default: true,
        onChange: enabled => game.afkStatus?.changeShowIndicator(enabled)
    });

    registerWorldSetting(AfkStatus.moduleName, "showChatNotification", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showChatNotification"),
        type: Boolean,
        default: false,
    });

    registerWorldSetting(AfkStatus.moduleName, "showChatActivityRemoveAFK", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showChatActivityRemoveAFK"),
        type: String,
        choices: {
            never: game.i18n.localize("PLAYER-STATUS.afk.never"),
            typing: game.i18n.localize("PLAYER-STATUS.afk.typing"),
            sent: game.i18n.localize("PLAYER-STATUS.afk.sent")
        },
        default: "sent"
    });

    registerAppearance(AfkStatus, () => afkRegistered, setting => game.afkStatus?.changePosition(setting));

    registerWorldSetting(WrittingStatus.moduleName, "timeOutSec", {
        name: game.i18n.localize("PLAYER-STATUS.typing.timeOutSec"),
        type: Number,
        default: 5,
        onChange: () => game.writtingStatus?.stop()
    });

    registerAppearance(WrittingStatus, () => typingRegistered, setting => game.writtingStatus?.changePosition(setting));

    registerWorldSetting(AfkStatus.moduleName, "disableAfk", {
        name: game.i18n.localize("PLAYER-STATUS.afk.disable"),
        type: Boolean,
        default: false,
        onChange: () => window.location.reload()
    });

    registerWorldSetting(AfkStatus.moduleName, "disableTyping", {
        name: game.i18n.localize("PLAYER-STATUS.typing.disable"),
        type: Boolean,
        default: false,
        onChange: () => window.location.reload()
    });

    if (!game.settings.get(AfkStatus.moduleName, "disableAfk")) {
        const position = AfkStatus.parsePositionConfig(game.settings.get(AfkStatus.moduleName, "afkIconPosition"));
        afkRegistered = register.registerKey(AfkStatus.keyName, createStatusIcon(AfkStatus), {resetFlags: false, position});

        if (afkRegistered) {
            Hooks.on("getSceneControlButtons", controls => {
                // Compare major version reliably (e.g., "12.331" -> 12)
                const major = parseInt(String(game.version).split('.')[0], 10);
                if (major >= 13) {
                    if (!controls.tokens?.tools) return;
                    controls.tokens.tools.afk = {
                        name: "afk",
                        title: "💤AFK",
                        icon: "fas fa-comment-slash",
                        button: true,
                        onChange: () => game.afkStatus.afk()
                    };
                } else {
                    const tileControls = controls.find(x => x.name === "token");
                    if (!tileControls) return;
                    // noinspection JSUnusedGlobalSymbols
                    tileControls.tools.push({
                        icon: "fas fa-comment-slash",
                        name: "afk",
                        title: "💤AFK",
                        button: true,
                        onClick: () => game.afkStatus.afk()
                    });
                }
            });
        }
    }
    if (!game.settings.get(AfkStatus.moduleName, "disableTyping")) {
        const position = WrittingStatus.parsePositionConfig(game.settings.get(WrittingStatus.moduleName, "typingIconPosition"));
        const typingIcon = createStatusIcon(WrittingStatus);
        typingRegistered = register.registerKey(WrittingStatus.keyName, typingIcon, {resetFlags: true, position});
    }
    if (typingRegistered || afkRegistered) WrittingStatus.registerEditor();
});

Hooks.once('playerListStatusReady', function (playerListStatus) {
    if (typingRegistered && playerListStatus.isRegistered(WrittingStatus.keyName)) {
        game.writtingStatus = new WrittingStatus();
    }
    if (afkRegistered && playerListStatus.isRegistered(AfkStatus.keyName)) {
        game.afkStatus = new AfkStatus();
        game.chatCommands?.register({
            name: "/afk",
            module: "PlayerStatus",
            description: game.i18n.localize("PLAYER-STATUS.afk.afk_command"),
            icon: "<i class='fas fa-comment-slash'></i>"
        });
        game.chatCommands?.register({
            name: "/back",
            module: "PlayerStatus",
            description: game.i18n.localize("PLAYER-STATUS.afk.back_command"),
            icon: "<i class='fas fa-comment-slash'></i>"
        });
    }
});
