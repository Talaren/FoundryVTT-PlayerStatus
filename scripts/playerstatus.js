// noinspection JSCheckFunctionSignatures

import AfkStatus from "./afkStatus.mjs";
import WrittingStatus from "./writtingStatus.mjs";

let afkRegistered = false;
let typingRegistered = false;

function refreshTypingIcon() {
    if (typingRegistered) game.playerListStatus?.changeValue(WrittingStatus.keyName, WrittingStatus.createIcon());
}

Hooks.once('playerListStatusInit', function (register) {
    game.settings.register(AfkStatus.moduleName, "showAfkIndicator", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showAfkIndicator"),
        scope: 'world',
        config: true,
        type: Boolean,
        default: true,
        onChange: enabled => game.afkStatus?.changeShowIndicator(enabled)
    });

    game.settings.register(AfkStatus.moduleName, "showChatNotification", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showChatNotification"),
        scope: 'world',
        config: true,
        type: Boolean,
        default: false,
    });

    game.settings.register(AfkStatus.moduleName, "showChatActivityRemoveAFK", {
        name: game.i18n.localize("PLAYER-STATUS.afk.showChatActivityRemoveAFK"),
        scope: 'world',
        config: true,
        type: String,
        choices: {
            never: game.i18n.localize("PLAYER-STATUS.afk.never"),
            typing: game.i18n.localize("PLAYER-STATUS.afk.typing"),
            sent: game.i18n.localize("PLAYER-STATUS.afk.sent")
        },
        default: "sent"
    });

    game.settings.register(WrittingStatus.moduleName, "timeOutSec", {
        name: game.i18n.localize("PLAYER-STATUS.typing.timeOutSec"),
        scope: 'world',
        config: true,
        type: Number,
        default: 5,
        onChange: () => game.writtingStatus?.stop()
    });

    game.settings.register(WrittingStatus.moduleName, "typingIcon", {
        name: game.i18n.localize("PLAYER-STATUS.typing.icon"),
        scope: 'world',
        config: true,
        choices: {
            "⌛": "⌛",
            "🗨️": "🗨️"
        },
        type: String,
        default: "🗨️",
        onChange: refreshTypingIcon
    });

    game.settings.register(WrittingStatus.moduleName, "typingAnimation", {
        name: game.i18n.localize("PLAYER-STATUS.typing.animation"),
        scope: 'world',
        config: true,
        type: String,
        choices: {
            dots: game.i18n.localize("PLAYER-STATUS.typing.dots"),
            pulse: game.i18n.localize("PLAYER-STATUS.typing.pulse"),
            float: game.i18n.localize("PLAYER-STATUS.typing.float"),
            glow: game.i18n.localize("PLAYER-STATUS.typing.glow"),
            wobble: game.i18n.localize("PLAYER-STATUS.typing.wobble"),
            none: game.i18n.localize("PLAYER-STATUS.typing.none")
        },
        default: "dots",
        onChange: refreshTypingIcon
    });

    game.settings.register(WrittingStatus.moduleName, "typingBackground", {
        name: game.i18n.localize("PLAYER-STATUS.typing.background"),
        scope: 'world',
        config: true,
        type: String,
        choices: {
            transparent: game.i18n.localize("PLAYER-STATUS.typing.transparent"),
            white: game.i18n.localize("PLAYER-STATUS.typing.white")
        },
        default: "transparent",
        onChange: refreshTypingIcon
    });

    game.settings.register(AfkStatus.moduleName, "afkIconPosition", {
        name: game.i18n.localize("PLAYER-STATUS.afk.iconPosition"),
        scope: 'world',
        config: true,
        choices: {
            "1": game.i18n.localize("PLAYER-STATUS.iconPosition.beforeOnline"),
            "2": game.i18n.localize("PLAYER-STATUS.iconPosition.afterOnline"),
            "3": game.i18n.localize("PLAYER-STATUS.iconPosition.afterName")
        },
        type: String,
        default: "3",
        onChange: setting => game.afkStatus?.changePosition(setting)
    });

    game.settings.register(WrittingStatus.moduleName, "typingIconPosition", {
        name: game.i18n.localize("PLAYER-STATUS.typing.iconPosition"),
        scope: 'world',
        config: true,
        choices: {
            "1": game.i18n.localize("PLAYER-STATUS.iconPosition.beforeOnline"),
            "2": game.i18n.localize("PLAYER-STATUS.iconPosition.afterOnline"),
            "3": game.i18n.localize("PLAYER-STATUS.iconPosition.afterName")
        },
        type: String,
        default: "3",
        onChange: setting => game.writtingStatus?.changePosition(setting)
    });

    // noinspection JSUnusedLocalSymbols
    game.settings.register(AfkStatus.moduleName, "disableAfk", {
        name: game.i18n.localize("PLAYER-STATUS.afk.disable"),
        scope: 'world',
        config: true,
        type: Boolean,
        default: false,
        onChange: enabled => window.location.reload(true)
    });

    // noinspection JSUnusedLocalSymbols
    game.settings.register(AfkStatus.moduleName, "disableTyping", {
        name: game.i18n.localize("PLAYER-STATUS.typing.disable"),
        scope: 'world',
        config: true,
        type: Boolean,
        default: false,
        onChange: enabled => window.location.reload(true)
    });

    if (!game.settings.get(AfkStatus.moduleName, "disableAfk")) {
        const position = AfkStatus.parsePositionConfig(game.settings.get(AfkStatus.moduleName, "afkIconPosition"));
        afkRegistered = register.registerKey(AfkStatus.keyName, "💤", {resetFlags: false, position});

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
        const typingIcon = WrittingStatus.createIcon();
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
