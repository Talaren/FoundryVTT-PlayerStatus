// Fixed 24 × 24 artwork. No IDs or external SVG references, since the player
// list can clone the same icon for several users at once.
const dots = `<g class="ps-cut">
    <circle class="ps-dot" cx="6.6" cy="11.4" r="1.65"/>
    <circle class="ps-dot ps-second" cx="12" cy="11.4" r="1.65"/>
    <circle class="ps-dot ps-third" cx="17.4" cy="11.4" r="1.65"/>
</g>`;

const typing = [
    {
        name: "bubble", value: "🗨️",
        svg: `<path d="M12 2.7C5.4 2.7 1 6.3 1 11c0 5 4.7 8.3 11 8.3l3-.2c1.6 1.3 4 2.3 6.1 2.3q1 0 .3-.9a9 9 0 0 1-2-3.4C28 11 21 2.7 12 2.7Z"/>
            ${dots}`
    },
    {
        name: "hourglass", value: "⌛",
        svg: `<g class="ps-glass">
            <path class="ps-line" d="M4 2h16M4 22h16M6 3v2c0 4 4 5 5 7-1 2-5 3-5 7v2m12-18v2c0 4-4 5-5 7 1 2 5 3 5 7v2"/>
            <path class="ps-sand-top" d="M8 5h8l-4 4Z"/>
            <path class="ps-sand-stream" d="M11.25 11h1.5v6h-1.5z"/>
            <path class="ps-sand-base" d="M7.8 19.8 12 16l4.2 3.8Z"/>
        </g>`
    },
    {
        name: "hand", value: "✍️",
        svg: `<g class="ps-write">
            <path d="M1 22l1-5L15 2q2-2 3 1l-1 2L5 21Z"/>
            <path d="m22 11-6-4-7-1-5 4q-1 3 2 3l4-3 2 1-4 4q-2 3 1 4l7-1 3 2Z"/>
            <path class="ps-engrave" d="m10 5 7 1.5M5 13l5-3 2 1-4 4q-2 3 1 4M19 11l-2 6"/>
        </g>`
    },
    {
        name: "keyboard", value: "⌨️",
        svg: `<rect x="1" y="4" width="22" height="16" rx="3"/>
            <g class="ps-cut">
                <path class="ps-key" d="M4 7h3v3H4zm2 4.5h3v2.7H6z"/>
                <path class="ps-key ps-second" d="M8.4 7h3v3h-3zm2 4.5h3v2.7h-3z"/>
                <path class="ps-key ps-third" d="M12.8 7h3v3h-3zm2 4.5h3v2.7h-3z"/>
                <path d="M17.2 7h3v3h-3zM6 15.7h12V18H6z"/>
            </g>`
    },
    {
        name: "quill", value: "🪶",
        svg: `<path class="ps-line" d="M3 22h16"/>
            <g class="ps-write">
                <path d="M4 17C4 7 13 1 22 1l-2 7-5 2h4l-3 4-5 1h3c-3 2.8-7 3.5-10 2Z"/>
                <path class="ps-engrave" d="M4 18Q10 10 16 6"/>
                <path class="ps-line" d="M2 20 7 14"/>
            </g>`
    },
    {
        name: "scroll", value: "📜",
        svg: `<path d="M7 2h12a4 4 0 0 1 4 4v2h-4v10q0 4-4 4H5q-4 0-4-4v-2h3V6q0-4 3-4Z"/>
            <path class="ps-engrave" d="M4 16h10v2q0 3 3 3M18 8V5q0-2 2-2"/>
            <path class="ps-engrave ps-script" d="M7.5 6.5h7m-7 3.5h7m-7 3.5h4"/>
        `
    },
    {
        name: "thought", value: "💭",
        svg: `<path d="M5 17a5 5 0 0 1-1-9 5 5 0 0 1 8-4 5 5 0 0 1 8 4 5 5 0 0 1-2 9q-3 3-6 1-4 2-7-1Z"/>
            ${dots}
            <circle cx="6.5" cy="20" r="1.7"/><circle cx="2.7" cy="22" r="1.1"/>`
    },
    {
        name: "pencil", value: "✏️",
        svg: `<path class="ps-line" d="M3 22h16"/>
            <g class="ps-write">
                <path d="m2 20 1.6-6L16 1.6q1.6-1.6 3.2 0l1.9 1.9q1.6 1.6 0 3.2L9 18.6Z"/>
                <path class="ps-engrave" d="m14 4 5 5M4 14l5 5"/>
            </g>`
    }
];

const afk = [
    {
        name: "sleep", value: "💤",
        svg: `<g class="ps-line">
            <path class="ps-rise" d="M1.4 16h4.5l-4.5 5h4.5"/>
            <path class="ps-rise ps-second" d="M8.8 10h5l-5 6h5"/>
            <path class="ps-rise ps-third" d="M16.4 3h6l-6 7h6"/>
        </g>`
    },
    {
        name: "coffee", value: "☕",
        svg: `<path d="M2 9h15v4a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7Z"/>
            <path class="ps-line" d="M16 10h3a3 3 0 0 1 0 6h-3M2 22h16"/>
            <g class="ps-line">
                <path class="ps-steam" d="M6 6Q4 4 6 2"/>
                <path class="ps-steam ps-second" d="M10 6q-2-2 0-4"/>
                <path class="ps-steam ps-third" d="M14 6q-2-2 0-4"/>
            </g>`
    },
    {
        name: "moon", value: "🌙",
        svg: `<g class="ps-moon">
            <path d="M13 1.5a10.5 10.5 0 1 0 9.5 14A10 10 0 0 1 13 1.5Z"/>
            <path d="m18 2 1.2 3.8L23 7l-3.8 1.2L18 12l-1.2-3.8L13 7l3.8-1.2Z"/>
        </g>`
    },
    {
        name: "bed", value: "🛏️",
        svg: `<path d="M1 8h2.5v7H11V10h7q5 0 5 5v6h-2.5v-3H3.5v3H1Z"/>
            <circle cx="7" cy="12" r="2.4"/>
            <path class="ps-line ps-rise" d="M10 3h5l-5 5h5"/>
        `
    },
    {
        name: "camp", value: "🏕️",
        svg: `<path class="ps-flame" d="M12 1c2 5-5 6-4 10Q6 10 6 8a7 7 0 1 0 12 0l-2 3c0-5-2-8-4-10Z"/>
            <path class="ps-cut" d="M12 10c0 3-5 5-2 7h4c3-2 0-5-2-7Z"/>
            <path class="ps-line" d="m3 18 18 4M3 22l18-4"/>
        `
    },
    {
        name: "tavern", value: "🍺",
        svg: `<path d="M2 7h15v13q0 2-2 2H4q-2 0-2-2Z"/>
            <path class="ps-line" d="M16 10h4q2 0 2 2v4q0 2-2 2h-4"/>
            <path d="M2 8a3 3 0 0 1 2-5 4 4 0 0 1 7 0 4 4 0 0 1 6 5Z"/>
            <path class="ps-engrave" d="M2 8h15M6 12v6"/>
            <g class="ps-cut">
                <circle class="ps-rise" cx="11" cy="17" r="1.5"/>
                <circle class="ps-rise ps-second" cx="13" cy="13" r="1.4"/>
            </g>`
    },
    {
        name: "pause", value: "⏸️",
        svg: `<path class="ps-pause" d="M4 3h6v18H4zM14 3h6v18h-6z"/>`
    },
    {
        name: "candle", value: "🕯️",
        svg: `<path d="M7 10h10v10H7Z"/>
            <path class="ps-line" d="M12 8v3M4 22h16"/>
            <path class="ps-flame" d="M13 0q0 2 2 4a3.6 3.6 0 1 1-6 0Z"/>
            <path class="ps-engrave" d="M10 12v4"/>
        `
    }
];

export const statusIcons = {typing, afk};

// Each client renders a template locally. Only the active flag goes over the network.
export function createStatusIcon({moduleName, keyName}) {
    const get = suffix => game.settings.get(moduleName, keyName + suffix);
    const icons = statusIcons[keyName];
    const value = get("Icon");
    const icon = icons.find(item => item.value === value) ?? icons[0];
    const element = document.createElement("span");
    element.className = "player-status-icon";
    element.dataset.icon = icon.name;
    const animation = get("Animation");
    element.dataset.animation = animation === "dots" ? "specific" : animation;
    element.dataset.background = get("Background");
    element.dataset.speed = get("Speed");
    element.dataset.size = get("Size");
    element.setAttribute("role", "img");
    // Foundry loads translations after init. Update the original template
    // before Player List Status clones it for the first render.
    const label = `PLAYER-STATUS.${keyName}.active`;
    const translated = game.i18n.localize(label);
    if (translated === label) {
        Hooks.once("i18nInit", () => element.setAttribute("aria-label", game.i18n.localize(label)));
    } else element.setAttribute("aria-label", translated);
    // SVG markup comes exclusively from the built-in artwork, never from settings.
    element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icon.svg}</svg>`;
    return element;
}
