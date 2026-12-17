import assert from "node:assert/strict";
import test from "node:test";
import {setImmediate as flush} from "node:timers/promises";
import AfkStatus from "../scripts/afkStatus.mjs";

function setup(mode = "sent", flags = {}) {
    const hooks = {};
    globalThis.Hooks = {on: (name, callback) => { hooks[name] = callback; }};
    const list = {
        active: Object.values(flags.playerListStatus ?? {}).some(slot => Object.hasOwn(slot, "afk")),
        writes: 0,
        status() { return this.active; },
        on() { this.writes++; this.active = true; },
        off() { this.active = false; },
        async setStatus(key, active) {
            if (this.veto) return false;
            this.active = active;
            return true;
        }
    };
    globalThis.game = {
        user: {id: "local", flags},
        playerListStatus: list,
        settings: {get: (_, key) => ({
            showAfkIndicator: true,
            showChatNotification: false,
            showChatActivityRemoveAFK: mode
        })[key]}
    };
    return {afk: new AfkStatus(), hooks, list};
}

test("upgrade reapplies only the previous literal AFK flag", () => {
    const old = setup("sent", {playerListStatus: {beforeOnlineStatus: {afk: "💤"}}});
    assert.equal(old.list.active, true);
    assert.equal(old.list.writes, 1);
    const current = setup("sent", {playerListStatus: {afterPlayername: {afk: true}}});
    assert.equal(current.list.active, true);
    assert.equal(current.list.writes, 0);
});

test("external changes and vetoes do not leave a stale AFK state", async () => {
    const {afk, hooks, list} = setup();
    list.active = true;
    assert.equal(afk.isAfk, true);
    list.veto = true;
    hooks.chatMessage(null, "/back");
    await flush();
    assert.equal(afk.isAfk, true);
    list.veto = false;
    hooks.chatMessage(null, "/back");
    await flush();
    assert.equal(list.active, false);
});

test("hiding the indicator preserves the user's manual AFK state", () => {
    const {afk, list} = setup();
    list.active = true;
    afk.changeShowIndicator(false);
    assert.equal(list.active, false);
    assert.equal(afk.isAfk, true);
    afk.changeShowIndicator(true);
    assert.equal(list.active, true);
});

test("only a successful local chat submission clears AFK", () => {
    const {afk, hooks, list} = setup();
    list.active = true;
    afk.onChatInput("Hello");
    hooks.chatMessage(null, "/backk", {});
    assert.equal(afk.isAfk, true);
    const data = {};
    hooks.chatMessage(null, "Hello", data);
    const message = {getFlag: (scope, key) => data.flags[scope][key]};
    hooks.createChatMessage(message, {}, "other");
    hooks.createChatMessage({getFlag: () => undefined}, {}, "local");
    assert.equal(afk.isAfk, true);
    hooks.createChatMessage(message, {}, "local");
    assert.equal(afk.isAfk, false);
});

test("never keeps AFK through typing and sending, but allows a manual return", () => {
    const {afk, hooks, list} = setup("never");
    list.active = true;
    afk.onChatInput("Hello");
    const data = {};
    hooks.chatMessage(null, "Hello", data);
    assert.equal(data.flags, undefined);
    hooks.createChatMessage({getFlag: () => undefined}, {}, "local");
    assert.equal(afk.isAfk, true);
    assert.equal(hooks.chatMessage(null, "/back"), false);
    assert.equal(afk.isAfk, false);
});

test("typing ignores a blank editor and works with a hidden AFK indicator", () => {
    const {afk, hooks} = setup("typing");
    afk.changeShowIndicator(false);
    assert.equal(hooks.chatMessage(null, "/afk coffee"), false);
    afk.onChatInput("");
    afk.onChatInput(" \n\t");
    assert.equal(afk.isAfk, true);
    afk.onChatInput("Hello");
    assert.equal(afk.isAfk, false);
});
