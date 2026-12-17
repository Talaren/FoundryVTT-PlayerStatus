import assert from "node:assert/strict";
import test from "node:test";
import {setImmediate as flush} from "node:timers/promises";
import AfkStatus from "../scripts/afkStatus.mjs";

function setup() {
    const hooks = {};
    globalThis.Hooks = {on: (name, callback) => { hooks[name] = callback; }};
    const list = {
        active: false,
        status() { return this.active; },
        on() { this.active = true; },
        off() { this.active = false; },
        async setStatus(key, active) {
            if (this.veto) return false;
            this.active = active;
            return true;
        }
    };
    globalThis.game = {
        user: {id: "local"},
        playerListStatus: list,
        settings: {get: (_, key) => key !== "showChatNotification"}
    };
    return {afk: new AfkStatus(), hooks, list};
}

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
