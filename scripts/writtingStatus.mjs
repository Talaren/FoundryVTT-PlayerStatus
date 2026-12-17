export default class WrittingStatus {
    static moduleName = "playerStatus";
    static keyName = "typing";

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
