import {createStatusIcon, statusIcons} from "./statusIcons.mjs";

const localize = key => game.i18n.localize(`PLAYER-STATUS.${key}`);

// Foundry also fires onChange when saving an untouched default for the first
// time. A style change should neither reload everyone nor stop a typing timer.
export function registerWorldSetting(moduleName, key, options) {
    const {onChange, ...config} = options;
    let current;
    if (onChange) {
        config.onChange = value => {
            if (value === current) return;
            current = value;
            onChange(value);
        };
    }
    game.settings.register(moduleName, key, {...config, scope: "world", config: true});
    current = game.settings.get(moduleName, key);
}

export function registerAppearance(Status, isRegistered, changePosition) {
    const {moduleName, keyName} = Status;
    const icons = statusIcons[keyName];
    const refresh = () => {
        if (isRegistered()) game.playerListStatus?.changeValue(keyName, createStatusIcon(Status));
    };
    const register = (suffix, label, options, initial, onChange = refresh) => {
        registerWorldSetting(moduleName, keyName + suffix, {
            name: localize(`${keyName}.${label}`),
            type: String,
            choices: Object.fromEntries(Object.entries(options).map(([value, name]) => [value, localize(name)])),
            default: initial,
            onChange
        });
    };
    const styles = keys => Object.fromEntries(keys.map(key => [key, `style.${key}`]));

    // Keep the 5.1 selection values so existing worlds need no settings migration.
    const specific = keyName === "typing" ? "dots" : "specific";
    register("Icon", "icon", Object.fromEntries(icons.map(icon => [icon.value, `icons.${icon.name}`])), icons[0].value);
    register("Animation", "animation", {
        [specific]: "style.specific",
        ...styles(["pulse", "float", "glow", "wobble", "none"])
    }, keyName === "typing" ? specific : "none");
    register("Background", "background", styles(["transparent", "white", "black", "translucent", "theme"]), "transparent");
    register("Speed", "speed", styles(["slow", "normal", "fast"]), "normal");
    register("Size", "size", styles(["small", "normal", "large"]), "normal");
    register("IconPosition", "iconPosition", {
        "1": "iconPosition.beforeOnline",
        "2": "iconPosition.afterOnline",
        "3": "iconPosition.afterName"
    }, "3", changePosition);
}
