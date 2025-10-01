// ==UserScript==
// @name         DarkReader-Lite
// @namespace    ansh.darkreader.clone
// @version      2.0
// @description  A mini DarkReader userscript: toggle dark mode, whitelist sites, auto-detect native dark mode
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function() {
    'use strict';

    const SITE_KEY = "darkreader-lite-whitelist";
    let whitelist = GM_getValue(SITE_KEY, []);

    const hostname = location.hostname;

    // Skip if site is whitelisted
    if (whitelist.includes(hostname)) return;

    // Skip if site already supports prefers-color-scheme: dark
    const supportsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (supportsDark) return;

    let darkEnabled = true;
    const style = document.createElement("style");
    style.id = "darkreader-lite-style";
    style.textContent = `
        html, body {
            background: #121212 !important;
            color: #e0e0e0 !important;
        }
        img, video, iframe, svg {
            filter: brightness(0.85) contrast(1.1);
        }
        a { color: #80cbc4 !important; }
        input, textarea, select, button {
            background: #1e1e1e !important;
            color: #e0e0e0 !important;
            border: 1px solid #333 !important;
        }
    `;
    document.head.appendChild(style);

    // Floating toggle button
    const btn = document.createElement("button");
    btn.textContent = "🌙";
    btn.style.cssText = `
        position: fixed;
        bottom: 10px;
        right: 10px;
        padding: 6px 10px;
        font-size: 16px;
        background: #222;
        color: #fff;
        border: 1px solid #444;
        border-radius: 6px;
        cursor: pointer;
        z-index: 999999;
        opacity: 0.7;
    `;
    btn.title = "Toggle dark mode (Alt+D)";
    document.body.appendChild(btn);

    btn.addEventListener("click", () => toggleDark());

    // Hotkeys: Alt+D toggle, Alt+B blacklist/whitelist
    document.addEventListener("keydown", (e) => {
        if (!e.altKey) return;
        if (e.key.toLowerCase() === "d") toggleDark();
        if (e.key.toLowerCase() === "b") toggleBlacklist();
    });

    function toggleDark() {
        darkEnabled = !darkEnabled;
        style.disabled = !darkEnabled;
        btn.textContent = darkEnabled ? "🌙" : "☀️";
        console.log(`DarkReader-Lite: ${darkEnabled ? "ON" : "OFF"}`);
    }

    function toggleBlacklist() {
        if (whitelist.includes(hostname)) {
            whitelist = whitelist.filter(s => s !== hostname);
            alert(`DarkReader-Lite: Removed ${hostname} from whitelist`);
        } else {
            whitelist.push(hostname);
            alert(`DarkReader-Lite: Added ${hostname} to whitelist`);
        }
        GM_setValue(SITE_KEY, whitelist);
        location.reload();
    }
})();
