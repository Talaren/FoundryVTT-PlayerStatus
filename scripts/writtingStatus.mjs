export default class WrittingStatus {
    static moduleName = "playerStatus";
    static keyName = "typing";

    // Install before Foundry creates the chat editor, including pop-outs.
    static registerEditor() {
        document.addEventListener("plugins", event => {
            if (event.target.id !== "chat-message" || !event.plugins) return;
            event.plugins.playerStatus = new foundry.prosemirror.state.Plugin({
                view: () => ({
                    update(view, previous) {
                        const doc = view.state.doc;
                        if (doc !== previous.doc) game.writtingStatus?.update(doc.textContent);
                    }
                })
            });
        });
    }

    constructor() {
        // Earlier versions use a textarea. Listen for edits, including paste.
        document.addEventListener("input", event => {
            if (event.target.id === "chat-message" && event.target.tagName === "TEXTAREA") {
                this.update(event.target.value);
            }
        });
        Hooks.on("chatMessage", () => this.stop());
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
