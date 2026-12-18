import {createStatusIcon} from "./statusIcons.mjs";

const moduleName = "playerStatus";
const statuses = ["afk", "typing"];

function field(root, keyName, suffix) {
    return root.querySelector(`select[name="${moduleName}.${keyName}${suffix}"]`);
}

function preview(root, keyName, value) {
    const icon = createStatusIcon({moduleName, keyName}, suffix => {
        if (suffix === "Icon") return value;
        return field(root, keyName, suffix)?.value ?? game.settings.get(moduleName, keyName + suffix);
    });
    // The option's localized name already describes the artwork.
    icon.setAttribute("aria-hidden", "true");
    return icon;
}

function updatePreview(root, keyName) {
    const select = field(root, keyName, "Icon");
    if (!select) return;

    // Older browsers only display text inside options. Keep the native field
    // and show the selected artwork next to it in that case.
    if (!CSS.supports("appearance", "base-select") || !("HTMLSelectedContentElement" in window)) {
        const icon = preview(root, keyName, select.value);
        icon.classList.add("ps-icon-preview");
        if (select.nextElementSibling?.classList.contains("ps-icon-preview")) {
            select.nextElementSibling.replaceWith(icon);
        } else select.after(icon);
        return;
    }

    const selected = select.querySelector("selectedcontent .player-status-icon");
    for (const option of select.options) {
        // Custom pickers focus the option, which Foundry otherwise treats as game input.
        option.dataset.keyboardFocus = "true";
        const icon = preview(root, keyName, option.value);
        const previous = option.querySelector(".player-status-icon");
        if (previous) previous.replaceWith(icon);
        else option.prepend(icon);
        // The browser clones the option on selection, not on style changes.
        if (option.selected && selected) selected.replaceWith(icon.cloneNode(true));
    }
    if (!select.classList.contains("ps-icon-select")) {
        const button = document.createElement("button");
        button.type = "button";
        button.append(document.createElement("selectedcontent"));
        select.prepend(button);
        select.classList.add("ps-icon-select");
    }
}

function onAppearanceChange(event) {
    const match = /^playerStatus\.(typing|afk)(Icon|Animation|Speed|Background|Size)$/.exec(event.target.name);
    if (!match) return;
    if (match[2] === "Icon" && event.target.classList.contains("ps-icon-select")) return;
    updatePreview(event.currentTarget, match[1]);
}

export function previewStatusIcons(_app, html) {
    const root = html.nodeType ? html : html[0];
    for (const keyName of statuses) updatePreview(root, keyName);
    root.addEventListener("change", onAppearanceChange);
}
