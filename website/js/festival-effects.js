/* ==========================================================================
   THULIRVA & KARI & CATCH — PREMIUM MINIMAL SEASONAL EFFECTS ENGINE
   - Subtle, luxury e-commerce atmosphere; NEVER clutters or covers UI chrome
   - Strictly bounded inside safe viewport area (below header, above bottom nav)
   - Zero overlap over announcement bars, logos, menus, text, buttons, or modals
   - Pure GPU CSS animations (zero heavy requestAnimationFrame loops)
   - Brand-aware palettes:
       * Thulirva: warm champagne gold, soft cream frost & botanical sage
       * Kari & Catch: brushed metallic gold & translucent ivory
   - Respects prefers-reduced-motion & pauses automatically when tab is hidden
   - Complete cleanup on disable / service switch / preview change
   ========================================================================== */
(function () {
    if (window._thulirvaFestivalInit) return;
    window._thulirvaFestivalInit = true;

    const IS_KC = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const SERVICE = IS_KC ? "kc" : "thulirva";
    const IS_PREVIEW = new URLSearchParams(window.location.search).get("festPreview") === "1";

    let activeConfig = null;
    let visHandler = null;
    let resizeHandler = null;
    let scrollHandler = null;
    let rafBounds = null;
    let boundsObserver = null;
    let boundsTimers = [];

    function injectStyles() {
        if (document.getElementById("thFestMinimalStyles")) return;
        const style = document.createElement("style");
        style.id = "thFestMinimalStyles";
        style.textContent = `
            #thFestivalOverlay {
                position: fixed;
                left: 0;
                right: 0;
                top: var(--th-fest-top, 0px);
                bottom: var(--th-fest-bot, 0px);
                pointer-events: none !important;
                z-index: 40;
                overflow: hidden;
                contain: layout style paint;
            }
            #thFestivalOverlay * {
                pointer-events: none !important;
                box-sizing: border-box;
            }
            #thFestivalOverlay.th-fest-paused *,
            #thFestivalOverlay.th-fest-paused *::before,
            #thFestivalOverlay.th-fest-paused *::after {
                animation-play-state: paused !important;
            }

            /* Ultra-slim luminous accent strip flush beneath header edge (zero text overlap) */
            .th-fest-edge-strip {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 14px;
                display: flex;
                align-items: flex-start;
                justify-content: space-around;
                overflow: hidden;
            }
            .th-fest-bulb {
                width: 4px;
                height: 4px;
                border-radius: 50%;
                margin-top: 3px;
                will-change: opacity;
                animation: thFestGlow var(--bdur, 3.6s) ease-in-out var(--bdel, 0s) infinite;
            }
            @keyframes thFestGlow {
                0%, 100% { opacity: 0.32; transform: scale(0.92); }
                50% { opacity: 0.88; transform: scale(1.08); }
            }

            /* Minimal corner & margin ambient accents (never over headings/cards) */
            .th-fest-aura {
                position: absolute;
                width: clamp(120px, 20vw, 260px);
                height: clamp(120px, 20vw, 260px);
                border-radius: 50%;
                filter: blur(28px);
                will-change: opacity;
                animation: thFestBreathe 6.5s ease-in-out infinite;
            }
            .th-fest-aura.tl { top: -80px; left: -80px; }
            .th-fest-aura.tr { top: -80px; right: -80px; animation-delay: 2.2s; }
            .th-fest-aura.bl { bottom: -90px; left: -80px; animation-delay: 1.1s; }
            .th-fest-aura.br { bottom: -90px; right: -80px; animation-delay: 3.1s; }
            @keyframes thFestBreathe {
                0%, 100% { opacity: 0.45; }
                50% { opacity: 0.85; }
            }

            /* Slender edge-only botanical / geometric line art (desktop >= 1024px) */
            .th-fest-margin-art {
                position: absolute;
                width: 58px;
                height: auto;
                display: none;
            }
            @media (min-width: 1024px) {
                .th-fest-margin-art { display: block; }
            }
            .th-fest-margin-art.tl { top: 4px; left: 4px; transform-origin: top left; }
            .th-fest-margin-art.tr { top: 4px; right: 4px; transform: scaleX(-1); transform-origin: top center; }
            .th-fest-margin-art.bl { bottom: 6px; left: 2px; transform-origin: bottom left; animation: thFestGentleSway 7s ease-in-out infinite; }
            .th-fest-margin-art.br { bottom: 6px; right: 2px; transform: scaleX(-1); transform-origin: bottom center; animation: thFestGentleSwayR 7.8s ease-in-out infinite; }
            @keyframes thFestGentleSway {
                0%, 100% { transform: rotate(-1.5deg); }
                50% { transform: rotate(2deg); }
            }
            @keyframes thFestGentleSwayR {
                0%, 100% { transform: scaleX(-1) rotate(-1.5deg); }
                50% { transform: scaleX(-1) rotate(2deg); }
            }

            /* Subtle snow accumulation hairline right beneath header (Christmas only) */
            .th-fest-snow-rim {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 3px;
                background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 14%, rgba(255,255,255,0.22) 30%, rgba(255,255,255,0.52) 52%, rgba(255,255,255,0.18) 72%, rgba(255,255,255,0.42) 88%, transparent 100%);
            }

            /* GPU CSS particle layer (low count, tiny, subtle opacity) */
            .th-fest-particles {
                position: absolute;
                inset: 0;
                overflow: hidden;
            }
            .th-fp {
                position: absolute;
                left: var(--x, 10%);
                opacity: 0;
                will-change: transform, opacity;
            }
            .th-fp-down {
                top: -16px;
                animation: thFestFall var(--dur, 14s) linear var(--del, 0s) infinite;
            }
            .th-fp-up {
                bottom: -16px;
                animation: thFestRise var(--dur, 15s) ease-in-out var(--del, 0s) infinite;
            }
            .th-fp-glide {
                top: var(--y, 14%);
                left: -32px;
                animation: thFestGlide var(--dur, 20s) linear var(--del, 0s) infinite;
            }
            @keyframes thFestFall {
                0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
                10% { opacity: var(--op, 0.42); }
                50% { transform: translate3d(var(--drift, 18px), 46vh, 0) rotate(95deg); }
                88% { opacity: var(--op, 0.42); }
                100% { transform: translate3d(calc(var(--drift, 18px) * -0.5), 95vh, 0) rotate(190deg); opacity: 0; }
            }
            @keyframes thFestRise {
                0% { transform: translate3d(0, 0, 0) scale(0.85); opacity: 0; }
                14% { opacity: var(--op, 0.45); }
                55% { transform: translate3d(var(--drift, 16px), -45vh, 0) scale(1); }
                88% { opacity: var(--op, 0.35); }
                100% { transform: translate3d(calc(var(--drift, 16px) * -0.6), -92vh, 0) scale(0.8); opacity: 0; }
            }
            @keyframes thFestGlide {
                0% { transform: translate3d(0, 0, 0); opacity: 0; }
                12% { opacity: var(--op, 0.28); }
                50% { transform: translate3d(52vw, var(--drift, 18px), 0); }
                88% { opacity: var(--op, 0.28); }
                100% { transform: translate3d(108vw, -8px, 0); opacity: 0; }
            }

            /* Faint geometric edge pattern */
            .th-fest-pattern-bar {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 2px;
                opacity: 0.4;
            }

            @media (prefers-reduced-motion: reduce) {
                .th-fest-particles,
                .th-fest-bulb,
                .th-fest-aura,
                .th-fest-margin-art {
                    animation: none !important;
                }
                .th-fest-particles { display: none !important; }
            }
        `;
        document.head.appendChild(style);
    }

    function teardown() {
        activeConfig = null;
        if (rafBounds !== null) {
            cancelAnimationFrame(rafBounds);
            rafBounds = null;
        }
        if (visHandler) {
            document.removeEventListener("visibilitychange", visHandler);
            visHandler = null;
        }
        if (resizeHandler) {
            window.removeEventListener("resize", resizeHandler);
            resizeHandler = null;
        }
        if (scrollHandler) {
            window.removeEventListener("scroll", scrollHandler);
            scrollHandler = null;
        }
        if (boundsObserver) {
            boundsObserver.disconnect();
            boundsObserver = null;
        }
        boundsTimers.forEach(clearTimeout);
        boundsTimers = [];
        document.getElementById("thFestivalOverlay")?.remove();
    }

    function measureSafeBounds() {
        const root = document.getElementById("thFestivalOverlay");
        if (!root) return;
        let topEdge = 0;
        const headerCandidates = document.querySelectorAll(
            ".announcement-bar, .kc-unified-row1, .th-top-svc-bar, .kc-top-svc-bar, .th-loc-bar-row, .kc-loc-bar-row, .site-header, .kc-header, .kc-mob-sub"
        );
        headerCandidates.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.height > 0 && r.width > 0 && r.bottom > topEdge && r.top < 260) {
                topEdge = Math.min(240, Math.round(r.bottom));
            }
        });
        let botEdge = 0;
        const botNav = document.querySelector(".sw-mob-bottom-nav, .kc-mob-bottom-nav");
        if (botNav) {
            const br = botNav.getBoundingClientRect();
            if (br.height > 0 && br.top < window.innerHeight + 2) {
                botEdge = Math.max(0, Math.round(window.innerHeight - br.top));
            }
        }
        root.style.setProperty("--th-fest-top", `${Math.max(0, topEdge)}px`);
        root.style.setProperty("--th-fest-bot", `${botEdge}px`);
    }

    function scheduleMeasure() {
        if (rafBounds !== null) return;
        rafBounds = requestAnimationFrame(() => {
            rafBounds = null;
            measureSafeBounds();
        });
    }

    function resolveLevel(cfg) {
        const lv = String(cfg.intensity_level || "").toLowerCase();
        if (lv === "low") return { key: "low", mult: 0.65, opCap: 0.30, desktopCount: 8, mobileCount: 5 };
        if (lv === "high") return { key: "high", mult: 1.0, opCap: 0.50, desktopCount: 20, mobileCount: 11 };
        // Fallback from numeric intensity
        const n = Number(cfg.intensity ?? 0.65);
        if (n <= 0.45) return { key: "low", mult: 0.65, opCap: 0.30, desktopCount: 8, mobileCount: 5 };
        if (n >= 0.85) return { key: "high", mult: 1.0, opCap: 0.50, desktopCount: 20, mobileCount: 11 };
        return { key: "medium", mult: 0.85, opCap: 0.40, desktopCount: 13, mobileCount: 8 };
    }

    function buildEdgeStrip(festival, level) {
        const count = window.innerWidth <= 640 ? 9 : 16;
        const bulbs = [];
        for (let i = 0; i < count; i++) {
            let color = "#D6B45C";
            let shadow = "0 0 6px rgba(214,180,92,0.55)";
            if (festival === "christmas") {
                const pal = IS_KC ? ["#E8C66F", "#FFFDF7", "#D4A63D"] : ["#D6B45C", "#B91C1C", "#15803D"];
                color = pal[i % pal.length];
                shadow = `0 0 5px ${color}80`;
            } else if (festival === "diwali") {
                color = i % 2 === 0 ? "#F59E0B" : "#FDE68A";
                shadow = "0 0 7px rgba(245,158,11,0.65)";
            } else if (festival === "pongal" || festival === "tamil_new_year") {
                color = i % 2 === 0 ? "#D6B45C" : "#EAB308";
                shadow = "0 0 5px rgba(214,180,92,0.45)";
            } else if (festival === "valentine") {
                color = i % 2 === 0 ? "#FB7185" : (IS_KC ? "#E8C66F" : "#F43F5E");
                shadow = `0 0 5px ${color}66`;
            } else if (festival === "halloween") {
                color = i % 2 === 0 ? "#EA580C" : "#D4A63D";
                shadow = "0 0 6px rgba(234,88,12,0.5)";
            } else if (festival === "new_year") {
                color = i % 2 === 0 ? "#E8C66F" : "#FFFDF7";
                shadow = "0 0 6px rgba(232,198,111,0.6)";
            }
            const dur = (3.0 + (i % 4) * 0.65).toFixed(2);
            const del = ((i % 5) * 0.45).toFixed(2);
            bulbs.push(`<span class="th-fest-bulb" style="background:${color};box-shadow:${shadow};--bdur:${dur}s;--bdel:${del}s;"></span>`);
        }
        const rim = festival === "christmas" ? `<div class="th-fest-snow-rim" style="opacity:${level.mult};"></div>` : "";
        return `${rim}<div class="th-fest-edge-strip" style="opacity:${(0.75 * level.mult).toFixed(2)};">${bulbs.join("")}</div>`;
    }

    function buildMarginAccents(festival, level) {
        const op = (0.28 * level.mult).toFixed(2);
        if (festival === "christmas") {
            const sprig = `<svg viewBox="0 0 64 64" fill="none" style="opacity:${op}"><path d="M2 2C18 10 34 22 48 40M2 2C12 18 18 34 22 50M2 2C20 6 36 10 52 18" stroke="${IS_KC ? "#D4A63D" : "#174B36"}" stroke-width="1.4" stroke-linecap="round"/><circle cx="14" cy="14" r="2.2" fill="#B91C1C"/><circle cx="20" cy="11" r="1.8" fill="#B91C1C"/></svg>`;
            return `<div class="th-fest-margin-art tl">${sprig}</div><div class="th-fest-margin-art tr">${sprig}</div>`;
        }
        if (festival === "diwali") {
            const auraColor = IS_KC ? "rgba(212,166,61,0.34)" : "rgba(217,119,6,0.22)";
            return `<div class="th-fest-aura bl" style="background:radial-gradient(circle, ${auraColor}, transparent 70%);"></div><div class="th-fest-aura br" style="background:radial-gradient(circle, ${auraColor}, transparent 70%);"></div>`;
        }
        if (festival === "pongal" || festival === "tamil_new_year") {
            const leafColor = IS_KC ? "#D4A63D" : "#2D6A4F";
            const leaf = `<svg viewBox="0 0 56 120" fill="none" style="opacity:${(0.22 * level.mult).toFixed(2)}"><path d="M6 118C10 78 20 38 42 4" stroke="${leafColor}" stroke-width="2" stroke-linecap="round"/><path d="M12 92C24 84 36 80 48 82" stroke="${leafColor}" stroke-width="1.3" stroke-linecap="round"/><path d="M18 68C28 58 38 54 50 56" stroke="${leafColor}" stroke-width="1.2" stroke-linecap="round"/><path d="M24 46C32 38 40 34 48 34" stroke="${leafColor}" stroke-width="1.1" stroke-linecap="round"/></svg>`;
            const auraColor = "rgba(214,180,92,0.16)";
            return `<div class="th-fest-aura tr" style="background:radial-gradient(circle, ${auraColor}, transparent 70%);"></div><div class="th-fest-margin-art bl">${leaf}</div><div class="th-fest-margin-art br">${leaf}</div>`;
        }
        if (festival === "halloween") {
            const webColor = IS_KC ? "#E8C66F" : "#475569";
            const web = `<svg viewBox="0 0 64 64" fill="none" style="opacity:${(0.20 * level.mult).toFixed(2)}"><g stroke="${webColor}" stroke-width="0.8"><line x1="0" y1="0" x2="62" y2="8"/><line x1="0" y1="0" x2="50" y2="34"/><line x1="0" y1="0" x2="26" y2="56"/><line x1="0" y1="0" x2="4" y2="62"/><path d="M18 2Q15 14 2 18"/><path d="M36 5Q30 26 4 36"/></g></svg>`;
            return `<div class="th-fest-margin-art tl">${web}</div><div class="th-fest-margin-art tr">${web}</div>`;
        }
        if (festival === "valentine") {
            const blush = "rgba(244,63,94,0.12)";
            return `<div class="th-fest-aura tl" style="background:radial-gradient(circle, ${blush}, transparent 72%);"></div><div class="th-fest-aura br" style="background:radial-gradient(circle, ${blush}, transparent 72%);"></div>`;
        }
        if (festival === "new_year") {
            const burst = `<svg viewBox="0 0 64 64" fill="none" style="opacity:${(0.26 * level.mult).toFixed(2)}"><g stroke="#D4A63D" stroke-width="1.2" stroke-linecap="round"><line x1="20" y1="20" x2="20" y2="4"/><line x1="20" y1="20" x2="36" y2="12"/><line x1="20" y1="20" x2="36" y2="28"/><line x1="20" y1="20" x2="6" y2="10"/><line x1="20" y1="20" x2="6" y2="30"/></g><circle cx="20" cy="20" r="2" fill="#E8C66F"/></svg>`;
            return `<div class="th-fest-margin-art tl">${burst}</div><div class="th-fest-margin-art tr">${burst}</div>`;
        }
        return "";
    }

    function buildParticles(festival, level, speed) {
        const isMobile = window.innerWidth <= 768;
        const count = isMobile ? level.mobileCount : level.desktopCount;
        const spd = Math.min(1.8, Math.max(0.4, Number(speed || 0.85)));
        const items = [];

        for (let i = 0; i < count; i++) {
            // Bias slightly toward outer edges so center headlines stay calm and crisp
            const edgeBias = i % 3 !== 2;
            const x = edgeBias
                ? (i % 2 === 0 ? 2 + Math.random() * 24 : 74 + Math.random() * 24)
                : (18 + Math.random() * 64);
            const dur = ((12 + Math.random() * 10) / spd).toFixed(2);
            const del = (Math.random() * 9).toFixed(2);
            const drift = `${Math.round((Math.random() - 0.5) * 42)}px`;
            const op = (level.opCap * (0.55 + Math.random() * 0.45)).toFixed(2);

            if (festival === "christmas") {
                const sz = (2 + Math.random() * 3).toFixed(1);
                if (i % 5 === 0) {
                    items.push(`<span class="th-fp th-fp-down" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${op};width:9px;height:9px;"><svg viewBox="0 0 12 12" fill="none" stroke="${IS_KC ? "#FFFDF7" : "#DCE7E2"}" stroke-width="1"><path d="M6 1v10M1 6h10M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg></span>`);
                } else {
                    items.push(`<span class="th-fp th-fp-down" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${op};width:${sz}px;height:${sz}px;border-radius:50%;background:${IS_KC ? "rgba(255,253,247,0.9)" : "rgba(214,228,220,0.95)"};box-shadow:0 0 4px rgba(255,255,255,0.65);"></span>`);
                }
            } else if (festival === "diwali") {
                const sz = (2 + Math.random() * 3.5).toFixed(1);
                items.push(`<span class="th-fp th-fp-up" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${op};width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle,#FEF08A 0%,#F59E0B 55%,transparent 100%);box-shadow:0 0 7px rgba(245,158,11,0.5);"></span>`);
            } else if (festival === "pongal" || festival === "tamil_new_year") {
                if (i < (isMobile ? 2 : 4)) {
                    // Rare delicate sunlit petal along outer edge
                    items.push(`<span class="th-fp th-fp-down" style="--x:${(i % 2 === 0 ? 4 + Math.random() * 14 : 82 + Math.random() * 14).toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${(Number(op) * 0.85).toFixed(2)};width:7px;height:4px;border-radius:999px;background:#D6B45C;"></span>`);
                } else {
                    const sz = (2 + Math.random() * 2.5).toFixed(1);
                    items.push(`<span class="th-fp th-fp-up" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${op};width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle,#FDE68A 0%,rgba(214,180,92,0.55) 60%,transparent 100%);"></span>`);
                }
            } else if (festival === "valentine") {
                if (i % 3 === 0) {
                    const hColor = IS_KC ? "#E8C66F" : "#E11D48";
                    items.push(`<span class="th-fp th-fp-up" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${(Number(op) * 0.78).toFixed(2)};width:8px;height:8px;"><svg viewBox="0 0 24 24" fill="none" stroke="${hColor}" stroke-width="2"><path d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 4 1.2 5 3 1-1.8 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></svg></span>`);
                } else {
                    items.push(`<span class="th-fp th-fp-up" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${(Number(op) * 0.75).toFixed(2)};width:3px;height:3px;border-radius:50%;background:#FB7185;"></span>`);
                }
            } else if (festival === "halloween") {
                if (i < (isMobile ? 1 : 2)) {
                    const y = (8 + i * 16).toFixed(0);
                    items.push(`<span class="th-fp th-fp-glide" style="--y:${y}%;--dur:${((22 + i * 6) / spd).toFixed(1)}s;--del:${(i * 5).toFixed(1)}s;--drift:14px;--op:${(Number(op) * 0.65).toFixed(2)};width:14px;height:8px;"><svg viewBox="0 0 24 12" fill="${IS_KC ? "#E8C66F" : "#334155"}"><path d="M12 5C9 2 5 1 0 4c3 1 5 3 6 6 2-2 4-2 6 0 2-2 4-2 6 0 1-3 3-5 6-6-5-3-9-2-12 1z"/></svg></span>`);
                } else {
                    items.push(`<span class="th-fp th-fp-up" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${(Number(op) * 0.7).toFixed(2)};width:2.5px;height:2.5px;border-radius:50%;background:${i % 2 === 0 ? "#EA580C" : "#94A3B8"};"></span>`);
                }
            } else if (festival === "new_year") {
                const sz = (2.5 + Math.random() * 2.5).toFixed(1);
                const c = ["#E8C66F", "#D4A63D", "#FFFDF7"][i % 3];
                items.push(`<span class="th-fp th-fp-down" style="--x:${x.toFixed(1)}%;--dur:${dur}s;--del:${del}s;--drift:${drift};--op:${op};width:${sz}px;height:${(Number(sz) * 0.65).toFixed(1)}px;background:${c};border-radius:1px;"></span>`);
            }
        }

        return `<div class="th-fest-particles">${items.join("")}</div>`;
    }

    function applyEffect(cfg) {
        teardown();
        if (!cfg || !cfg.festival) return;
        activeConfig = cfg;
        injectStyles();

        const level = resolveLevel(cfg);
        const dec = cfg.decorations || { particles: true, lights: true, corners: true, patterns: true };

        const root = document.createElement("div");
        root.id = "thFestivalOverlay";
        root.setAttribute("aria-hidden", "true");
        root.dataset.festival = cfg.festival;
        root.dataset.service = SERVICE;
        root.dataset.intensity = level.key;

        let html = "";
        if (dec.patterns) {
            const pColor = cfg.festival === "valentine" ? "#FB7185" : (cfg.festival === "halloween" ? "#EA580C" : "#D4A63D");
            html += `<div class="th-fest-pattern-bar" style="background:linear-gradient(90deg,transparent,${pColor},transparent);opacity:${(0.32 * level.mult).toFixed(2)};"></div>`;
        }
        if (dec.lights) html += buildEdgeStrip(cfg.festival, level);
        if (dec.corners) html += buildMarginAccents(cfg.festival, level);
        if (dec.particles) html += buildParticles(cfg.festival, level, cfg.speed);

        root.innerHTML = html;
        document.body.appendChild(root);
        measureSafeBounds();
        boundsTimers.push(setTimeout(measureSafeBounds, 250), setTimeout(measureSafeBounds, 900));
        if (typeof ResizeObserver === "function") {
            boundsObserver = new ResizeObserver(scheduleMeasure);
            document.querySelectorAll(".site-header, .kc-header, .th-loc-bar-row, .kc-loc-bar-row, .th-top-svc-bar, .kc-top-svc-bar").forEach(el => boundsObserver.observe(el));
        }

        // Keep overlay strictly below header & above mobile bottom nav on resize/scroll
        resizeHandler = scheduleMeasure;
        scrollHandler = scheduleMeasure;
        window.addEventListener("resize", resizeHandler, { passive: true });
        window.addEventListener("scroll", scrollHandler, { passive: true });

        // Pause CSS animations cleanly when tab is hidden
        visHandler = () => {
            const el = document.getElementById("thFestivalOverlay");
            if (el) el.classList.toggle("th-fest-paused", Boolean(document.hidden));
        };
        document.addEventListener("visibilitychange", visHandler);
        visHandler();
    }

    async function loadActive() {
        if (IS_PREVIEW) return;
        try {
            const res = await fetch(`/api/festival-effects/active?service=${encodeURIComponent(SERVICE)}&_t=${Date.now()}`, {
                cache: "no-store",
                headers: { "Cache-Control": "no-cache" }
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data?.active && data?.effect) {
                applyEffect(data.effect);
            } else {
                teardown();
            }
        } catch (_) {}
    }

    window.addEventListener("message", (e) => {
        if (e.origin !== window.location.origin) return;
        const msg = e.data;
        if (msg && msg.type === "THULIRVA_FESTIVAL_PREVIEW") {
            if (msg.enabled && msg.effect) applyEffect(msg.effect);
            else teardown();
        }
    });

    window.ThulirvaFestival = {
        preview: applyEffect,
        disable: teardown,
        refresh: loadActive,
        getActive: () => activeConfig
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(loadActive, 350));
    } else {
        setTimeout(loadActive, 350);
    }
})();
