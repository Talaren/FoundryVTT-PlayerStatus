import assert from "node:assert/strict";
import test from "node:test";

test("typing bubble preferences are local and refresh the active template", async () => {
    const hooks = {};
    const settings = new Map();
    const values = new Map();
    globalThis.Hooks = {once: (name, fn) => { hooks[name] = fn; }};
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

    assert.equal(settings.get("typingIcon").scope, "world");
    assert.equal(settings.get("typingAnimation").scope, "client");
    assert.equal(settings.get("typingBackground").scope, "client");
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
