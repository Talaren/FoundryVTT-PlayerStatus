import assert from "node:assert/strict";
import test from "node:test";
import {previewStatusIcons} from "../scripts/iconPreview.mjs";
import {statusIcons} from "../scripts/statusIcons.mjs";

function form(key, custom) {
    globalThis.CSS = {supports: () => custom};
    globalThis.window = custom ? {HTMLSelectedContentElement: class {}} : {};
    globalThis.game = {
        i18n: {localize: () => "Status"},
        settings: {get: () => assert.fail("All appearance fields are present in the form")}
    };
    globalThis.document = {
        createElement: tag => ({
            tag, dataset: {}, attributes: {},
            classList: {add(name) { this.name = name; }, contains(name) { return this.name === name; }},
            setAttribute(name, value) { this.attributes[name] = value; },
            append(child) { this.child = child; }
        })
    };
    const options = statusIcons[key].map(({value}) => ({
        value, dataset: {},
        querySelector() { return this.icon; },
        prepend(icon) { this.icon = icon; }
    }));
    const select = {
        options, value: options[0].value,
        classList: {contains() { return false; }, add() {}},
        querySelector() { return null; },
        prepend(button) { this.button = button; },
        after(icon) { this.nextElementSibling = icon; }
    };
    const fields = {
        Icon: select, Animation: {value: key === "typing" ? "dots" : "specific"}, Background: {value: "black"},
        Speed: {value: "fast"}, Size: {value: "large"}
    };
    const root = {
        nodeType: 1,
        querySelector(selector) {
            const prefix = 'select[name="playerStatus.' + key;
            return selector.startsWith(prefix) ? fields[selector.slice(prefix.length, -2)] : null;
        },
        addEventListener(name, fn) { this[name] = fn; }
    };
    previewStatusIcons(null, root);
    return {root, select, fields};
}

test("custom picker marks each option for Foundry keyboard focus and reads unsaved styles", () => {
    const {select} = form("typing", true);
    assert.equal(select.button.type, "button");
    assert.equal(select.button.child.tag, "selectedcontent");
    for (const [i, option] of select.options.entries()) {
        assert.equal(option.dataset.keyboardFocus, "true");
        assert.equal(option.icon.attributes["aria-hidden"], "true");
        assert.deepEqual(option.icon.dataset, {
            icon: statusIcons.typing[i].name, animation: "specific",
            background: "black", speed: "fast", size: "large"
        });
    }
});

test("native picker keeps text options and replaces just the adjacent AFK preview", () => {
    const {root, select, fields} = form("afk", false);
    assert.equal(select.button, undefined);
    assert.ok(select.options.every(option => !option.icon));
    const initial = select.nextElementSibling;
    assert.equal(initial.dataset.icon, "sleep");
    assert.ok(initial.classList.contains("ps-icon-preview"));
    initial.replaceWith = icon => { select.nextElementSibling = icon; };
    select.after = () => assert.fail("Duplicate preview");
    select.value = "☕";
    fields.Size.value = "small";
    root.change({currentTarget: root, target: {name: "playerStatus.afkSize"}});
    assert.equal(select.nextElementSibling.dataset.icon, "coffee");
    assert.equal(select.nextElementSibling.dataset.size, "small");
});
