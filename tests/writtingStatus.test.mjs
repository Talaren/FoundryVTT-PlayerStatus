import assert from "node:assert/strict";
import test from "node:test";
import WrittingStatus from "../scripts/writtingStatus.mjs";

function setup(t) {
    t.mock.timers.enable({apis: ["setTimeout"]});
    const events = {};
    const hooks = {};
    const changes = [];
    globalThis.document = {
        addEventListener(name, callback) { events[name] = callback; }
    };
    globalThis.Hooks = {on: (name, callback) => { hooks[name] = callback; }};
    globalThis.game = {
        user: {id: "local"},
        settings: {get: () => 5},
        playerListStatus: {
            on: key => changes.push(`on ${key}`),
            off: key => changes.push(`off ${key}`)
        },
        writtingStatus: new WrittingStatus()
    };
    WrittingStatus.registerEditor();
    return {events, hooks, changes};
}

function chatEditor(events) {
    globalThis.foundry = {prosemirror: {state: {Plugin: class {
        constructor(spec) { this.spec = spec; }
    }}}};
    const plugins = {};
    events.plugins({target: {id: "chat-message"}, plugins});
    const view = plugins.playerStatus.spec.view();
    let doc = {textContent: ""};
    return textContent => {
        const previous = {doc};
        doc = {textContent};
        view.update({state: {doc}}, previous);
    };
}

test("a rejected submission leaves the draft visible until the typing timeout", t => {
    const {events, hooks, changes} = setup(t);
    const edit = chatEditor(events);
    edit("/backk");
    hooks.chatMessage?.(null, "<p>/backk</p>", {});
    t.mock.timers.tick(4999);
    assert.deepEqual(changes, ["on typing"]);
    t.mock.timers.tick(1);
    assert.deepEqual(changes, ["on typing", "off typing"]);
});

test("only clearing the ProseMirror draft stops typing during submission", t => {
    const {events, hooks, changes} = setup(t);
    const edit = chatEditor(events);
    edit("Hello");
    hooks.chatMessage?.(null, "<p>Hello</p>", {});
    hooks.createChatMessage?.({}, {}, "other");
    hooks.createChatMessage?.({}, {}, "local");
    t.mock.timers.tick(100);
    assert.deepEqual(changes, ["on typing"]);
    edit("");
    assert.deepEqual(changes, ["on typing", "off typing"]);
});

test("a legacy textarea stops typing only once Foundry clears its value", t => {
    const {events, hooks, changes} = setup(t);
    const target = {id: "chat-message", tagName: "TEXTAREA", value: "Hello"};
    events.input({target});
    hooks.chatMessage?.(null, target.value, {});
    events.keyup?.({target, key: "Enter"});
    t.mock.timers.tick(50);
    assert.deepEqual(changes, ["on typing"]);
    hooks.createChatMessage?.({}, {}, "local");
    target.value = "";
    t.mock.timers.tick(50);
    assert.deepEqual(changes, ["on typing", "off typing"]);
});
