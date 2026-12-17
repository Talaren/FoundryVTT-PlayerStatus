export default class AfkStatus {
    static moduleName = "playerStatus";
    static keyName = "afk";

    #showIndicator = true;
    #hiddenAfk = false;

    // While visible the User document (including queued changes) is authoritative.
    get isAfk() {
        return this.#showIndicator ? game.playerListStatus.status(AfkStatus.keyName) : this.#hiddenAfk;
    }

    constructor() {
        if (!game.settings.get(AfkStatus.moduleName, "showAfkIndicator")) {
            this.changeShowIndicator(false);
        } else if (Object.values(game.user.flags?.playerListStatus ?? {}).some(slot => slot?.afk === "💤")) {
            // 5.1 stored the literal emoji. Reapply the local user's active flag
            // once so Player List Status renders the SVG template on every client.
            game.playerListStatus.on(AfkStatus.keyName);
        }

        Hooks.on("chatMessage", (_chatlog, message, chatData) => {
            const text = AfkStatus.#commandText(message);
            const away = text.match(/^(?:\/afk|brb)(?:\s+([\s\S]+))?$/i);
            if (away) {
                this.#setAfk(true, away[1]);
                return false;
            }
            if (text.toLowerCase() === "/back") {
                this.back();
                return false;
            }
            // Foundry validates commands after chatMessage. Only a successfully
            // posted message from this editor should count as a return.
            if (chatData && this.isAfk && this.#autoReturn === "sent") {
                chatData.flags ??= {};
                chatData.flags[AfkStatus.moduleName] ??= {};
                chatData.flags[AfkStatus.moduleName].fromChat = true;
            }
        });

        Hooks.on("createChatMessage", (message, _options, userId) => {
            if (userId === game.user.id && message.getFlag(AfkStatus.moduleName, "fromChat")
                && this.#autoReturn === "sent") this.back();
        });
    }

    get #autoReturn() {
        return game.settings.get(AfkStatus.moduleName, "showChatActivityRemoveAFK");
    }

    onChatInput(text) {
        if (text.trim() && this.#autoReturn === "typing") this.back();
    }

    // V14 sends the editor's HTML to chatMessage. Keep the original message
    // intact for Foundry and other modules when it isn't one of our commands.
    static #commandText(message) {
        const text = message.trim();
        if (!text.startsWith("<")) return text;
        const template = document.createElement("template");
        template.innerHTML = text;
        template.content.querySelectorAll("br, p").forEach(node => node.after("\n"));
        return template.content.textContent.trim();
    }

    static setOOCStyle(chatData) {
        const FC = foundry?.CONST;
        if (FC?.CHAT_MESSAGE_STYLES?.OOC != null) {
            chatData.style = FC.CHAT_MESSAGE_STYLES.OOC;
        } else {
            chatData.type = CONST.CHAT_MESSAGE_TYPES.OOC;
        }
        return chatData;
    }

    // The toolbar button toggles, while /afk and /back request a specific state.
    afk(reason) {
        this.#setAfk(!this.isAfk, reason);
    }

    back() {
        this.#setAfk(false);
    }

    async #setAfk(active, reason) {
        if (this.isAfk === active) return;
        if (this.#showIndicator) {
            const confirmed = await game.playerListStatus.setStatus(AfkStatus.keyName, active);
            if (!confirmed || this.isAfk !== active) return;
        } else this.#hiddenAfk = active;
        if (game.settings.get(AfkStatus.moduleName, "showChatNotification")) {
            const key = active ? "PLAYER-STATUS.afk.afk" : "PLAYER-STATUS.afk.back";
            const content = document.createElement("div");
            content.textContent = game.i18n.format(key, {name: game.user.name});
            if (active && reason) content.append(document.createElement("br"), reason);
            ChatMessage.create(AfkStatus.setOOCStyle({content: content.innerHTML})).catch(error => console.error(error));
        }
    }

    changeShowIndicator(enabled) {
        if (this.#showIndicator === enabled) return;
        this.#hiddenAfk = this.isAfk;
        this.#showIndicator = enabled;
        const visible = enabled && this.#hiddenAfk;
        if (game.playerListStatus.status(AfkStatus.keyName) === visible) return;
        if (visible) game.playerListStatus.on(AfkStatus.keyName);
        else game.playerListStatus.off(AfkStatus.keyName);
    }

    changePosition(setting) {
        game.playerListStatus.changePosition(AfkStatus.keyName, AfkStatus.parsePositionConfig(setting));
    }

    static parsePositionConfig(setting) {
        switch (setting) {
            case "1":
                return PLAYERLIST.POSITIONS.BEFORE_ONLINE_STATUS;
            case "2":
                return PLAYERLIST.POSITIONS.BEFORE_PLAYERNAME;
            default:
                return PLAYERLIST.POSITIONS.AFTER_PLAYERNAME;
        }
    }
}
