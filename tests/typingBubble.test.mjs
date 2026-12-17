import assert from "node:assert/strict";
import test from "node:test";

test("all settings are world-wide and bubble changes refresh the active template", async () => {
    const hooks = {};
    const settings = new Map();
    const values = new Map();
    globalThis.Hooks = {once: (name, fn) => { hooks[name] = fn; }, on() {}};
    globalThis.PLAYERLIST = {POSITIONS: {AFTER_PLAYERNAME: Symbol()}};
    globalThis.document = {
        addEventListener() {},
        createElement: tag => ({tag, dataset: {}, setAttribute() {}})
    };
    let icon;
    globalThis.game = {
        i18n: {localize: key => key},
        settings: {
            register(_, key, config) {
                settings.set(key, config);
                values.set(key, config.default);
            },
            get: (_, key) => values.get(key)
        },
        playerListStatus: {
            changeValue(key, value) {
                assert.equal(key, "typing");
                icon = value;
            }
        }
    };
    await import("../scripts/playerstatus.js");
    hooks.playerListStatusInit({
        registerKey(key, value) {
            if (key !== "typing") return false;
            icon = value;
            return true;
        }
    });

    for (const [key, config] of settings) assert.equal(config.scope, "world", key);
    const autoReturn = settings.get("showChatActivityRemoveAFK");
    assert.equal(autoReturn.type, String);
    assert.equal(autoReturn.default, "sent");
    assert.deepEqual(Object.keys(autoReturn.choices), ["never", "typing", "sent"]);
    assert.equal(icon.tag, "span");
    assert.deepEqual(icon.dataset, {animation: "dots", background: "transparent"});

    function change(key, value) {
        values.set(key, value);
        settings.get(key).onChange(value);
    }
    for (const animation of Object.keys(settings.get("typingAnimation").choices)) {
        change("typingAnimation", animation);
        for (const background of ["white", "transparent"]) {
            change("typingBackground", background);
            assert.deepEqual(icon.dataset, {animation, background});
        }
    }
    change("typingIcon", "⌛");
    change("typingAnimation", "pulse");
    assert.equal(icon, "⌛");
    change("typingIcon", "🗨️");
    assert.equal(icon.dataset.animation, "pulse");
});

test("typing can end AFK in both editors while the typing indicator is disabled", async () => {
    const events = {};
    const hooks = {};
    const values = {disableTyping: true, showChatActivityRemoveAFK: "typing"};
    let active = true;
    globalThis.Hooks = {
        once(name, fn) { hooks[name] = fn; },
        on(name, fn) { (hooks[name] ??= []).push(fn); }
    };
    globalThis.PLAYERLIST = {POSITIONS: {AFTER_PLAYERNAME: Symbol()}};
    globalThis.document = {
        addEventListener(name, fn) { events[name] = fn; }
    };
    globalThis.foundry = {prosemirror: {state: {Plugin: class {
        constructor(spec) { this.spec = spec; }
    }}}};
    globalThis.game = {
        i18n: {localize: key => key},
        settings: {
            register(_, key, config) { values[key] ??= config.default; },
            get: (_, key) => values[key]
        },
        playerListStatus: {
            status: () => active,
            async setStatus(key, next) {
                assert.equal(key, "afk");
                active = next;
                return true;
            }
        }
    };
    await import("../scripts/playerstatus.js?afk-only");
    hooks.playerListStatusInit({registerKey: key => key === "afk"});
    hooks.playerListStatusReady({isRegistered: key => key === "afk"});
    assert.equal(game.writtingStatus, undefined);
    const plugins = {};
    events.plugins({target: {id: "chat-message"}, plugins});
    const view = plugins.playerStatus.spec.view();
    const unchanged = {doc: {textContent: "draft"}};
    view.update({state: {doc: {textContent: "draft"}}}, unchanged);
    view.update({state: {doc: {textContent: ""}}}, unchanged);
    assert.equal(active, true);
    view.update({state: {doc: {textContent: "pasted"}}}, unchanged);
    assert.equal(active, false);

    active = true;
    events.input({target: {tagName: "TEXTAREA", id: "other", value: "Hello"}});
    assert.equal(active, true);
    events.input({target: {tagName: "TEXTAREA", id: "chat-message", value: "Hello"}});
    assert.equal(active, false);
});
