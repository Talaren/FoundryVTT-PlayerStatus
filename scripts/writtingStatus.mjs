export default class WrittingStatus {
    static moduleName = "playerStatus";
    static keyName = "typing";

    static createIcon() {
        const icon = game.settings.get(this.moduleName, "typingIcon");
        if (icon !== "🗨️") return icon;

        // PlayerListStatus clones HTML templates locally and stores only a boolean flag.
        const bubble = document.createElement("span");
        bubble.className = "player-status-bubble";
        bubble.dataset.animation = game.settings.get(this.moduleName, "typingAnimation");
        bubble.dataset.background = game.settings.get(this.moduleName, "typingBackground");
        bubble.setAttribute("role", "img");
        bubble.setAttribute("aria-label", game.i18n.localize("PLAYER-STATUS.typing.active"));
        bubble.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M12 2.65C5.36 2.65 1 6.24 1 11.03c0 4.88 4.62 8.27 11 8.27 1.03 0 2.01-.08 2.94-.26 1.52 1.24 3.78 2.18 6.16 2.31.38.02.55-.39.3-.67-1.09-1.21-1.73-2.44-1.98-3.52C21.7 15.62 23 13.52 23 11.03 23 6.24 18.64 2.65 12 2.65Z"/>
            <g>
                <circle cx="6.65" cy="11.1" r="1.62"/>
                <circle cx="12" cy="11.1" r="1.62"/>
                <circle cx="17.35" cy="11.1" r="1.62"/>
            </g>
        </svg>`;
        return bubble;
    }

    // Foundry clears ProseMirror after processing a submission. A rejected
    // message can leave the draft intact, so follow the editor's actual state.
    static registerEditor() {
        // Returning from AFK on input also works with the typing icon disabled.
        const handleInput = text => {
            game.afkStatus?.onChatInput(text);
            game.writtingStatus?.update(text);
        };
        document.addEventListener("plugins", event => {
            if (event.target.id !== "chat-message" || !event.plugins) return;
            event.plugins.playerStatus = new foundry.prosemirror.state.Plugin({
                view: () => ({
                    update(view, previous) {
                        const doc = view.state.doc;
                        if (doc !== previous.doc && doc.textContent !== previous.doc.textContent) {
                            handleInput(doc.textContent);
                        }
                    }
                })
            });
        });

        // Legacy textarea.value changes made by Foundry do not emit input.
        let textarea;
        document.addEventListener("input", event => {
            if (event.target.id === "chat-message" && event.target.tagName === "TEXTAREA") {
                textarea = event.target;
                handleInput(textarea.value);
            }
        });
        const checkCleared = () => {
            if (textarea && !textarea.value.trim()) game.writtingStatus?.stop();
        };
        document.addEventListener("keyup", event => {
            if (event.target === textarea && event.key === "Enter") checkCleared();
        });
        Hooks.on("createChatMessage", (_message, _options, userId) => {
            // Let the pending submit handler finish before checking the field.
            if (textarea && userId === game.user.id) setTimeout(checkCleared, 0);
        });
    }

    update(text) {
        if (text.trim()) this.typing();
        else this.stop();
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

    typing() {
        if (this.keytimer === undefined) game.playerListStatus.on(WrittingStatus.keyName);
        else clearTimeout(this.keytimer);
        const seconds = game.settings.get(WrittingStatus.moduleName, "timeOutSec");
        this.keytimer = setTimeout(() => this.stop(), seconds * 1000);
    }

    stop() {
        if (this.keytimer === undefined) return;
        clearTimeout(this.keytimer);
        this.keytimer = undefined;
        game.playerListStatus.off(WrittingStatus.keyName);
    }

    changePosition(setting) {
        game.playerListStatus.changePosition(WrittingStatus.keyName, WrittingStatus.parsePositionConfig(setting));
    }
}
