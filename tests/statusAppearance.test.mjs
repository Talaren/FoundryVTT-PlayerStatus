import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {createStatusIcon} from "../scripts/statusIcons.mjs";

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
        addEventListener(name, fn) { events[name] = fn; },
        createElement: iconElement
    };
    globalThis.foundry = {prosemirror: {state: {Plugin: class {
        constructor(spec) { this.spec = spec; }
    }}}};
    globalThis.game = {
        user: {id: "local"},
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

function iconElement(tag) {
    return {
        tag, dataset: {}, attributes: {},
        setAttribute(name, value) { this.attributes[name] = value; }
    };
}

async function setup(id, language = "en") {
    const hooks = {};
    const settings = new Map();
    const values = new Map();
    const icons = new Map();
    const strings = JSON.parse(readFileSync(new URL(`../languages/${language}.json`, import.meta.url)));
    globalThis.Hooks = {once: (name, fn) => { hooks[name] = fn; }, on() {}};
    globalThis.PLAYERLIST = {POSITIONS: {AFTER_PLAYERNAME: Symbol()}};
    globalThis.document = {addEventListener() {}, createElement: iconElement};
    globalThis.game = {
        i18n: {
            localize(key) {
                const text = key.split(".").reduce((o, k) => o?.[k], strings);
                assert.ok(typeof text === "string" && text.trim(), `${language}: ${key}`);
                return text;
            }
        },
        settings: {
            register(namespace, key, config) {
                assert.equal(namespace, "playerStatus");
                assert.ok(!settings.has(key));
                settings.set(key, config);
                values.set(key, config.default);
            },
            get: (_, key) => values.get(key)
        },
        playerListStatus: {changeValue: (key, value) => icons.set(key, value)}
    };
    await import(`../scripts/playerstatus.js?case=${id}`);
    hooks.playerListStatusInit({
        registerKey(key, value, options) {
            assert.equal(options.resetFlags, key === "typing");
            icons.set(key, value);
            return true;
        }
    });
    function change(key, value) {
        values.set(key, value);
        settings.get(key).onChange(value);
    }
    return {settings, icons, change};
}

test("all settings are world-wide and translated, including every choice", async () => {
    for (const language of ["en", "de", "fr"]) {
        const {settings, icons} = await setup(language, language);
        assert.equal(settings.size, 18);
        for (const [key, config] of settings) {
            assert.equal(config.scope, "world", key);
            if (config.choices) assert.ok(config.choices[config.default], key);
        }
        const autoReturn = settings.get("showChatActivityRemoveAFK");
        assert.equal(autoReturn.type, String);
        assert.equal(autoReturn.default, "sent");
        assert.deepEqual(Object.keys(autoReturn.choices), ["never", "typing", "sent"]);
        for (const [key, icon] of icons) {
            assert.equal(icon.attributes.role, "img");
            assert.equal(icon.attributes["aria-label"], game.i18n.localize(`PLAYER-STATUS.${key}.active`));
            assert.deepEqual(icon.dataset, {
                icon: key === "afk" ? "sleep" : "bubble",
                animation: key === "afk" ? "none" : "specific",
                background: "transparent", speed: "normal", size: "normal"
            });
        }
    }
});

test("each SVG supports every style without changing the other status", async () => {
    const {settings, icons, change} = await setup("matrix");
    const artwork = new Set();
    for (const key of ["afk", "typing"]) {
        const other = key === "afk" ? "typing" : "afk";
        const original = icons.get(other);
        const choices = suffix => Object.keys(settings.get(key + suffix).choices);
        assert.equal(choices("Icon").length, 8);
        for (const value of choices("Icon")) {
            change(key + "Icon", value);
            const svg = icons.get(key).innerHTML;
            assert.match(svg, /^<svg .*aria-hidden="true"/);
            assert.doesNotMatch(svg, /<script|<image|href=|\son\w+=/i);
            artwork.add(svg);
            for (const [suffix, count] of Object.entries({Animation: 6, Background: 5, Speed: 3, Size: 3})) {
                assert.equal(choices(suffix).length, count);
                for (const option of choices(suffix)) {
                    change(key + suffix, option);
                    const current = icons.get(key);
                    assert.equal(current.innerHTML, svg);
                    assert.equal(current.dataset[suffix.toLowerCase()], option === "dots" ? "specific" : option);
                    assert.equal(icons.get(other), original);
                }
            }
        }
    }
    assert.equal(artwork.size, 16);
});

test("5.1 hourglass and bubble selections use templates and preserve style choices", async () => {
    const {icons, change} = await setup("legacy");
    change("typingIcon", "⌛");
    change("typingAnimation", "dots");
    change("typingBackground", "white");
    assert.equal(icons.get("typing").dataset.icon, "hourglass");
    assert.equal(icons.get("typing").dataset.animation, "specific");
    change("typingAnimation", "pulse");
    change("typingIcon", "🗨️");
    assert.equal(icons.get("typing").dataset.icon, "bubble");
    assert.equal(icons.get("typing").dataset.animation, "pulse");
    assert.equal(icons.get("typing").dataset.background, "white");
    change("typingIcon", "<img src=x>");
    assert.doesNotMatch(icons.get("typing").innerHTML, /<img/);
});

test("the first settings save can persist defaults without interrupting an active session", async () => {
    const {change} = await setup("first-save");
    let reloads = 0;
    let stops = 0;
    globalThis.window = {location: {reload() { reloads++; }}};
    game.writtingStatus = {stop() { stops++; }};
    change("disableAfk", false);
    change("disableTyping", false);
    change("timeOutSec", 5);
    assert.equal(reloads, 0);
    assert.equal(stops, 0);
    change("timeOutSec", 8);
    change("disableAfk", true);
    change("disableTyping", true);
    assert.equal(reloads, 2);
    assert.equal(stops, 1);
});

test("templates created during init get their accessible label when translations load", async () => {
    await setup("init", "de");
    const localize = game.i18n.localize;
    game.i18n.localize = key => key;
    const ready = [];
    Hooks.once = (name, fn) => {
        assert.equal(name, "i18nInit");
        ready.push(fn);
    };
    const icons = ["typing", "afk"].map(keyName => createStatusIcon({moduleName: "playerStatus", keyName}));
    game.i18n.localize = localize;
    ready.forEach(fn => fn());
    assert.deepEqual(icons.map(i => i.attributes["aria-label"]), ["Tippt gerade", "Abwesend"]);
});
