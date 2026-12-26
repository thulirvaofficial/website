/* ==========================================================================
   THULIRVA & KARI & CATCH — PREMIUM REALISTIC FESTIVE ENGINE (v3.1)
   6 Complete Festivals:
     - christmas  : 3-depth snowfall + rotating crystalline flakes, snow-cap
                    rim, evergreen pine boughs & filament fairy lights
     - diwali     : Sculpted brass diyas with live flickering flames, rising
                    golden bokeh embers, light rays & rangoli corners
     - pongal     : Traditional pulli kolam corners, sculpted sugarcane stalks
                    with swaying leaves, warm sunlight rays & flower petals
     - ramzan     : Hanging brass crescent lanterns (fanous), twinkling
                    starlight, Islamic geometric filigree & golden motes
     - holi       : Outer-edge gulal powder clouds, drifting colour powder &
                    prism edge shimmer
     - halloween  : Bottom drifting atmospheric fog, moonlit glow, fine-line
                    spiderwebs & articulated gliding bat silhouettes
   Strictly isolated per service (#thFestiveRoot / #kcFestiveRoot).
   ========================================================================== */
(function () {
    if (window._thFestiveEngineV3Init) return;
    window._thFestiveEngineV3Init = true;

    const CSS_VER = "20261231g";
    const IS_KC = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const SERVICE = IS_KC ? "kc" : "thulirva";
    const ROOT_ID = IS_KC ? "kcFestiveRoot" : "thFestiveRoot";
    const SCOPE_CLASS = IS_KC ? "fe-scope-kc" : "fe-scope-thulirva";
    const IS_PREVIEW = new URLSearchParams(window.location.search).get("festPreview") === "1";

    let rafId = null;
    let resizeHandler = null;
    let scrollHandler = null;
    let visHandler = null;
    let boundsObserver = null;
    let boundsTimers = [];
    let currentSizer = null;
    let lastSafeTop = -1;
    let lastSafeBot = -1;
    let activeConfig = null;
    let isRunning = false;

    function ensureCss() {
        const existing = document.querySelector('link[href*="festive-engine.css"]');
        if (existing) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = `/css/festive-engine.css?v=${CSS_VER}`;
        (document.head || document.documentElement).appendChild(link);
    }

    // Preload CSS immediately to eliminate first-frame unstyled race
    ensureCss();

    function teardown() {
        isRunning = false;
        activeConfig = null;
        currentSizer = null;
        lastSafeTop = -1;
        lastSafeBot = -1;
        if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        if (resizeHandler) { window.removeEventListener("resize", resizeHandler); resizeHandler = null; }
        if (scrollHandler) { window.removeEventListener("scroll", scrollHandler); scrollHandler = null; }
        if (visHandler) { document.removeEventListener("visibilitychange", visHandler); visHandler = null; }
        if (boundsObserver) { boundsObserver.disconnect(); boundsObserver = null; }
        boundsTimers.forEach(clearTimeout);
        boundsTimers = [];
        document.getElementById(ROOT_ID)?.remove();
        document.getElementById("thFestivalOverlay")?.remove();
    }

    function measureBounds() {
        const root = document.getElementById(ROOT_ID);
        if (!root) return { topEdge: 0, botEdge: 0 };
        let topEdge = 0;
        document.querySelectorAll(
            ".announcement-bar, .kc-unified-row1, .th-top-svc-bar, .kc-top-svc-bar, .th-loc-bar-row, .kc-loc-bar-row, .site-header, .kc-header, .kc-mob-shell, .kc-mob-sw-bar, .kc-mob-top, .kc-mob-tabs, .kc-mob-search"
        ).forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.height > 0 && r.width > 0 && r.top >= -8 && r.top < 320 && r.bottom > topEdge && r.bottom <= 360) {
                topEdge = Math.round(r.bottom);
            }
        });
        let botEdge = 0;
        const bn = document.querySelector(".sw-mob-bottom-nav, .kc-mob-bottom-nav");
        if (bn) {
            const br = bn.getBoundingClientRect();
            if (br.height > 0 && br.top < window.innerHeight + 2) {
                botEdge = Math.max(0, Math.round(window.innerHeight - br.top));
            }
        }
        const safeTop = Math.max(0, topEdge);
        const safeBot = Math.max(0, botEdge);
        root.style.setProperty("--fe-safe-top", `${safeTop}px`);
        root.style.setProperty("--fe-safe-bot", `${safeBot}px`);
        // Inline top/bottom guarantee zero frame lag even before external CSS loads
        root.style.top = `${safeTop}px`;
        root.style.bottom = `${safeBot}px`;

        if ((safeTop !== lastSafeTop || safeBot !== lastSafeBot) && typeof currentSizer === "function") {
            lastSafeTop = safeTop;
            lastSafeBot = safeBot;
            currentSizer(safeTop, safeBot);
        }
        return { topEdge: safeTop, botEdge: safeBot };
    }

    /* ==================== SCULPTED REALISTIC SVG MODULES ==================== */

    function buildTopEdgeSvg(festival, k) {
        if (festival === "christmas") {
            const bulbs = Array.from({ length: 18 }, (_, i) => {
                const x = (i + 0.5) * (1200 / 18);
                const sag = Math.sin(((i % 6) / 6) * Math.PI) * 9;
                const y = 11 + sag;
                const cls = i % 3 === 0 ? "fe-bulb-glow" : (i % 3 === 1 ? "fe-bulb-glow b2" : "fe-bulb-glow b3");
                return `<g>
                    <line x1="${x.toFixed(1)}" y1="${(y - 3).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 1).toFixed(1)}" stroke="#5C4A2A" stroke-width="1.4"/>
                    <rect x="${(x - 2).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="4" height="3.2" rx="0.8" fill="#8C6D32"/>
                    <ellipse cx="${x.toFixed(1)}" cy="${(y + 5.8).toFixed(1)}" rx="3.2" ry="4.6" fill="url(#feBulbGrad)" class="${cls}"/>
                    <circle cx="${x.toFixed(1)}" cy="${(y + 5.8).toFixed(1)}" r="11" fill="url(#feBulbHalo)" opacity="0.58" class="${cls}"/>
                </g>`;
            }).join("");
            return `<div class="fe-top-edge" style="opacity:${k.toFixed(2)}">
                <svg viewBox="0 0 1200 34" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="feSnowCap" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>
                            <stop offset="70%" stop-color="#DCEBF7" stop-opacity="0.86"/>
                            <stop offset="100%" stop-color="#C6DCED" stop-opacity="0"/>
                        </linearGradient>
                        <radialGradient id="feBulbGrad" cx="50%" cy="35%" r="65%">
                            <stop offset="0%" stop-color="#FFFBEB"/>
                            <stop offset="48%" stop-color="#FDE047"/>
                            <stop offset="100%" stop-color="#D97706"/>
                        </radialGradient>
                        <radialGradient id="feBulbHalo" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#FCD34D" stop-opacity="0.85"/>
                            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
                        </radialGradient>
                    </defs>
                    <path d="M0,0 L1200,0 L1200,5 Q1130,13 1060,6 Q980,15 910,7 Q840,14 760,6 Q690,16 620,7 Q540,14 460,6 Q380,16 300,7 Q220,14 140,6 Q70,13 0,6 Z" fill="url(#feSnowCap)"/>
                    <path d="M0,8 Q100,20 200,8 Q300,20 400,8 Q500,20 600,8 Q700,20 800,8 Q900,20 1000,8 Q1100,20 1200,8" fill="none" stroke="#6E5A36" stroke-width="1.3" opacity="0.8"/>
                    ${bulbs}
                </svg>
            </div>`;
        }
        if (festival === "diwali") {
            const dots = Array.from({ length: 22 }, (_, i) => {
                const x = (i + 0.5) * (1200 / 22);
                const y = 10 + Math.sin(((i % 5) / 5) * Math.PI) * 8;
                const cls = i % 2 === 0 ? "fe-bulb-glow" : "fe-bulb-glow b2";
                return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#FDE68A" class="${cls}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="url(#feDiwaliHalo)" class="${cls}"/>`;
            }).join("");
            return `<div class="fe-top-edge" style="opacity:${k.toFixed(2)}">
                <svg viewBox="0 0 1200 30" preserveAspectRatio="none">
                    <defs><radialGradient id="feDiwaliHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F59E0B" stop-opacity="0.72"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/></radialGradient></defs>
                    <path d="M0,6 Q150,18 300,6 Q450,18 600,6 Q750,18 900,6 Q1050,18 1200,6" fill="none" stroke="#B45309" stroke-width="1.2" opacity="0.72"/>
                    ${dots}
                </svg>
            </div>`;
        }
        if (festival === "pongal") {
            return `<div class="fe-top-edge" style="height:10px;opacity:${(0.88 * k).toFixed(2)}">
                <svg viewBox="0 0 1200 12" preserveAspectRatio="none">
                    <defs><linearGradient id="fePongalBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#B45309" stop-opacity="0.25"/><stop offset="25%" stop-color="#D4A63D" stop-opacity="0.88"/><stop offset="50%" stop-color="#FDE047" stop-opacity="0.98"/><stop offset="75%" stop-color="#D4A63D" stop-opacity="0.88"/><stop offset="100%" stop-color="#B45309" stop-opacity="0.25"/></linearGradient></defs>
                    <rect x="0" y="0" width="1200" height="3" fill="url(#fePongalBar)"/>
                    <path d="M0,3 Q30,10 60,3 Q90,10 120,3 Q150,10 180,3 Q210,10 240,3 Q270,10 300,3 Q330,10 360,3 Q390,10 420,3 Q450,10 480,3 Q510,10 540,3 Q570,10 600,3 Q630,10 660,3 Q690,10 720,3 Q750,10 780,3 Q810,10 840,3 Q870,10 900,3 Q930,10 960,3 Q990,10 1020,3 Q1050,10 1080,3 Q1110,10 1140,3 Q1170,10 1200,3" fill="none" stroke="#15803D" stroke-width="1.6" opacity="0.62"/>
                </svg>
            </div>`;
        }
        if (festival === "ramzan") {
            return `<div class="fe-top-edge" style="height:8px;opacity:${(0.92 * k).toFixed(2)}">
                <svg viewBox="0 0 1200 10" preserveAspectRatio="none">
                    <defs><linearGradient id="feRamBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#D4A63D" stop-opacity="0.78"/><stop offset="50%" stop-color="#FDE68A" stop-opacity="0.98"/><stop offset="100%" stop-color="#D4A63D" stop-opacity="0.78"/></linearGradient></defs>
                    <rect x="0" y="0" width="1200" height="2.6" fill="url(#feRamBar)"/>
                </svg>
            </div>`;
        }
        if (festival === "holi") {
            return `<div class="fe-top-edge" style="height:6px;opacity:${(0.86 * k).toFixed(2)}">
                <div style="width:100%;height:3.5px;background:linear-gradient(90deg,#EC4899,#F59E0B,#14B8A6,#8B5CF6,#EC4899);"></div>
            </div>`;
        }
        if (festival === "halloween") {
            return `<div class="fe-top-edge" style="height:6px;opacity:${(0.8 * k).toFixed(2)}">
                <div style="width:100%;height:2.5px;background:linear-gradient(90deg,rgba(234,88,12,0.75),rgba(100,116,139,0.4),rgba(234,88,12,0.75));"></div>
            </div>`;
        }
        if (festival === "new_year") {
            return `<div class="fe-top-edge" style="height:10px;opacity:${(0.95 * k).toFixed(2)}">
                <div style="width:100%;height:3px;background:linear-gradient(90deg,rgba(212,166,61,0.3),#FEF08A,#D4A63D,#FFFBEB,#D4A63D,rgba(212,166,61,0.3));box-shadow:0 0 12px rgba(250,204,21,0.45);"></div>
            </div>`;
        }
        return "";
    }

    function buildPineSprigSvg(uid) {
        const stemCol = IS_KC ? "#7C6234" : "#3E2C1A";
        const darkNeedle = IS_KC ? "#1F4B3B" : "#123C2B";
        const midNeedle = IS_KC ? "#2F6C53" : "#1F5D43";
        const lightNeedle = IS_KC ? "#D8E5D8" : "#A7C4B5";
        let needles = "";
        // Layered needles along 2 natural curved evergreen boughs
        const branches = [
            { x0: 4, y0: 4, dx: 74, dy: 24, n: 12 },
            { x0: 4, y0: 4, dx: 52, dy: 58, n: 11 },
            { x0: 4, y0: 4, dx: 24, dy: 78, n: 10 }
        ];
        branches.forEach((b) => {
            for (let i = 1; i <= b.n; i++) {
                const t = i / (b.n + 0.5);
                const bx = b.x0 + b.dx * t;
                const by = b.y0 + b.dy * t;
                const len = (1 - t * 0.42) * 16;
                const ang = Math.atan2(b.dy, b.dx);
                [-0.68, 0.68].forEach((off, idx) => {
                    const a = ang + off;
                    const tx = bx + Math.cos(a) * len;
                    const ty = by + Math.sin(a) * len;
                    const col = i % 3 === 0 ? lightNeedle : (idx === 0 ? darkNeedle : midNeedle);
                    needles += `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${col}" stroke-width="${(1.8 - t * 0.5).toFixed(2)}" stroke-linecap="round"/>`;
                });
            }
        });
        return `<svg class="fe-pine-wrap" viewBox="0 0 108 108" fill="none">
            <defs>
                <radialGradient id="feBerry_${uid}" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stop-color="#FCA5A5"/>
                    <stop offset="35%" stop-color="#DC2626"/>
                    <stop offset="100%" stop-color="#7F1D1D"/>
                </radialGradient>
            </defs>
            ${needles}
            <path d="M2,2 Q40,12 78,28 M2,2 Q28,32 56,62 M2,2 Q14,42 28,82" stroke="${stemCol}" stroke-width="2.1" stroke-linecap="round"/>
            <circle cx="20" cy="18" r="4.6" fill="url(#feBerry_${uid})"/>
            <circle cx="28" cy="14" r="3.9" fill="url(#feBerry_${uid})"/>
            <circle cx="23" cy="27" r="3.7" fill="url(#feBerry_${uid})"/>
            <circle cx="18.6" cy="16.4" r="1.2" fill="#FFFFFF" opacity="0.72"/>
            <circle cx="26.8" cy="12.6" r="1" fill="#FFFFFF" opacity="0.72"/>
            <circle cx="21.8" cy="25.6" r="0.95" fill="#FFFFFF" opacity="0.7"/>
        </svg>`;
    }

    function buildDiyaSvg(uid) {
        return `<svg class="fe-diya-wrap" viewBox="0 0 110 92" fill="none">
            <defs>
                <radialGradient id="feDiyaGlow_${uid}" cx="50%" cy="38%" r="50%">
                    <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.94"/>
                    <stop offset="42%" stop-color="#F59E0B" stop-opacity="0.44"/>
                    <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="feClayBody_${uid}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#D97706"/>
                    <stop offset="45%" stop-color="#9A3412"/>
                    <stop offset="100%" stop-color="#5C1D0E"/>
                </linearGradient>
                <linearGradient id="feBrassRim_${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#B45309"/>
                    <stop offset="50%" stop-color="#FDE68A"/>
                    <stop offset="100%" stop-color="#B45309"/>
                </linearGradient>
                <linearGradient id="feOuterFlame_${uid}" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stop-color="#EA580C"/>
                    <stop offset="55%" stop-color="#FBBF24"/>
                    <stop offset="100%" stop-color="#FEF9C3"/>
                </linearGradient>
            </defs>
            <circle cx="55" cy="34" r="32" fill="url(#feDiyaGlow_${uid})"/>
            <g class="fe-diya-flame">
                <path d="M55,10 C65,24 67,38 55,48 C43,38 45,24 55,10 Z" fill="url(#feOuterFlame_${uid})"/>
                <path d="M55,22 C60,31 61,39 55,45 C49,39 50,31 55,22 Z" fill="#FFFBEB"/>
                <ellipse cx="55" cy="43" rx="3.4" ry="2.2" fill="#3B82F6" opacity="0.65"/>
            </g>
            <ellipse cx="55" cy="54" rx="40" ry="10" fill="#78350F" stroke="url(#feBrassRim_${uid})" stroke-width="2"/>
            <ellipse cx="55" cy="53" rx="28" ry="6" fill="#451A03"/>
            <ellipse cx="55" cy="53" rx="18" ry="3.2" fill="#B45309" opacity="0.55"/>
            <path d="M15,54 C20,82 40,86 55,86 C70,86 90,82 95,54 C80,62 30,62 15,54 Z" fill="url(#feClayBody_${uid})"/>
            <path d="M24,65 Q55,74 86,65" fill="none" stroke="#FCD34D" stroke-width="1.3" stroke-dasharray="3 4" opacity="0.85"/>
            <ellipse cx="55" cy="85" rx="20" ry="3.2" fill="#451A03" opacity="0.5"/>
        </svg>`;
    }

    function buildRangoliSvg(strokeColor) {
        return `<svg class="fe-filigree-wrap" viewBox="0 0 120 120" fill="none" style="opacity:0.55">
            <g stroke="${strokeColor}" stroke-width="1.1">
                <circle cx="0" cy="0" r="92" stroke-dasharray="4 4"/>
                <circle cx="0" cy="0" r="76"/>
                <circle cx="0" cy="0" r="56" stroke-dasharray="2 3"/>
                <circle cx="0" cy="0" r="36"/>
                <path d="M0,76 Q32,64 46,46 Q64,32 76,0"/>
                <path d="M0,56 Q24,48 36,36 Q48,24 56,0"/>
                <path d="M0,92 L92,0" stroke-dasharray="3 5" opacity="0.6"/>
            </g>
            <g fill="${strokeColor}" opacity="0.85">
                <circle cx="28" cy="70" r="2.2"/><circle cx="52" cy="52" r="2.5"/><circle cx="70" cy="28" r="2.2"/>
                <circle cx="20" cy="48" r="1.8"/><circle cx="36" cy="36" r="2"/><circle cx="48" cy="20" r="1.8"/>
            </g>
        </svg>`;
    }

    function buildSugarcaneSvg(uid, flipped) {
        return `<svg class="fe-cane-wrap${flipped ? " flip" : ""}" viewBox="0 0 110 190" fill="none">
            <defs>
                <linearGradient id="feCaneStalk_${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#365314"/>
                    <stop offset="45%" stop-color="#84CC16"/>
                    <stop offset="100%" stop-color="#3F6212"/>
                </linearGradient>
                <linearGradient id="feCaneLeaf_${uid}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#4D7C0F"/>
                    <stop offset="100%" stop-color="#15803D"/>
                </linearGradient>
            </defs>
            <path d="M18,188 L36,24 L45,25 L27,188 Z" fill="url(#feCaneStalk_${uid})"/>
            <path d="M31,188 L54,36 L62,37 L39,188 Z" fill="url(#feCaneStalk_${uid})" opacity="0.9"/>
            <g stroke="#D9F99D" stroke-width="1.3" opacity="0.88">
                <line x1="21" y1="158" x2="31" y2="159"/><line x1="25" y1="128" x2="35" y2="129"/>
                <line x1="29" y1="98" x2="39" y2="99"/><line x1="33" y1="68" x2="43" y2="69"/>
            </g>
            <path d="M38,58 C62,34 80,26 100,36 C76,42 58,52 40,66 Z" fill="url(#feCaneLeaf_${uid})"/>
            <path d="M35,42 C52,12 70,2 92,10 C66,18 50,30 37,50 Z" fill="url(#feCaneLeaf_${uid})"/>
            <path d="M34,54 C18,28 8,16 1,26 C15,34 25,48 33,62 Z" fill="url(#feCaneLeaf_${uid})" opacity="0.9"/>
            <path d="M50,74 C70,56 88,54 102,68 C80,68 64,74 48,84 Z" fill="url(#feCaneLeaf_${uid})" opacity="0.86"/>
        </svg>`;
    }

    function buildLanternSvg(crescent, uid) {
        return `<svg class="fe-lantern-wrap${crescent ? " r" : ""}" viewBox="0 0 80 128" fill="none">
            <defs>
                <linearGradient id="feBrass_${uid}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#926C21"/>
                    <stop offset="48%" stop-color="#FDE68A"/>
                    <stop offset="100%" stop-color="#8A631A"/>
                </linearGradient>
                <radialGradient id="feLanternGlow_${uid}" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.96"/>
                    <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="#D97706" stop-opacity="0.12"/>
                </radialGradient>
            </defs>
            <line x1="40" y1="0" x2="40" y2="16" stroke="url(#feBrass_${uid})" stroke-width="1.8" stroke-dasharray="3 2"/>
            <circle cx="40" cy="19" r="3.6" stroke="url(#feBrass_${uid})" stroke-width="1.6" fill="none"/>
            <path d="M22,38 C24,24 36,20 40,20 C44,20 56,24 58,38 Z" fill="url(#feBrass_${uid})"/>
            <rect x="20" y="38" width="40" height="4.8" rx="2" fill="url(#feBrass_${uid})"/>
            <circle cx="40" cy="64" r="34" fill="url(#feLanternGlow_${uid})" opacity="0.5"/>
            <path d="M22,42.5 L58,42.5 L52,90 L28,90 Z" fill="#1F1607" stroke="url(#feBrass_${uid})" stroke-width="2.1"/>
            <path d="M30,48 L50,48 L46,84 L34,84 Z" fill="url(#feLanternGlow_${uid})"/>
            <path d="M40,48 L40,84 M28,65 L52,65" stroke="#926C21" stroke-width="1.2" opacity="0.75"/>
            <path d="M26,90 L54,90 L46,100 L34,100 Z" fill="url(#feBrass_${uid})"/>
            <line x1="40" y1="100" x2="40" y2="117" stroke="url(#feBrass_${uid})" stroke-width="1.5"/>
            <circle cx="40" cy="119" r="3" fill="#FDE68A"/>
            ${crescent ? `<path d="M62,14 A10,10 0 1,0 72,25 A7.8,7.8 0 1,1 62,14 Z" fill="#FDE68A" opacity="0.92"/>` : ""}
        </svg>`;
    }

    function buildSpiderwebSvg(strokeColor) {
        return `<svg class="fe-web-wrap" viewBox="0 0 120 120" fill="none" style="opacity:0.46">
            <g stroke="${strokeColor}" stroke-width="0.95">
                <line x1="0" y1="0" x2="118" y2="6"/>
                <line x1="0" y1="0" x2="108" y2="42"/>
                <line x1="0" y1="0" x2="86" y2="82"/>
                <line x1="0" y1="0" x2="44" y2="108"/>
                <line x1="0" y1="0" x2="6" y2="118"/>
                <path d="M24,1 Q22,10 18,16 Q10,22 1,24"/>
                <path d="M48,2 Q44,20 35,34 Q20,44 2,48"/>
                <path d="M74,4 Q68,30 53,52 Q32,68 4,74"/>
                <path d="M98,5 Q90,40 70,68 Q42,90 5,98"/>
            </g>
        </svg>`;
    }

    function buildMarkup(festival, cfg) {
        const dec = cfg.decorations || { particles: true, lights: true, corners: true, atmosphere: true };
        const k = Math.min(1, Math.max(0.45, Number(cfg.intensity ?? 0.78)));
        let html = "";

        // 1. Atmosphere
        if (dec.atmosphere) {
            html += `<div class="fe-atmo" style="opacity:${k.toFixed(2)}">`;
            if (festival === "christmas") {
                html += `<div class="fe-frost-corner tl"></div><div class="fe-frost-corner tr"></div>`;
            } else if (festival === "diwali") {
                html += `<div class="fe-light-ray l"></div><div class="fe-light-ray r"></div><div class="fe-warm-halo bl"></div><div class="fe-warm-halo br"></div>`;
            } else if (festival === "pongal") {
                html += `<div class="fe-sun-beam"></div>`;
            } else if (festival === "ramzan") {
                html += `<div class="fe-moon-glow"></div>`;
            } else if (festival === "holi") {
                html += `<div class="fe-holi-cloud c1"></div><div class="fe-holi-cloud c2"></div><div class="fe-holi-cloud c3"></div><div class="fe-holi-cloud c4"></div>`;
            } else if (festival === "halloween") {
                html += `<div class="fe-moonlight"></div><div class="fe-fog-band"></div><div class="fe-fog-band f2"></div>`;
            } else if (festival === "new_year") {
                html += `<div class="fe-ny-aura tl"></div><div class="fe-ny-aura tr"></div>`;
            }
            html += `</div>`;
        }

        // 2. Canvas particles
        if (dec.particles) {
            html += `<canvas class="fe-canvas" id="${ROOT_ID}Canvas"></canvas>`;
        }

        // 3. Header-edge lights / snow cap
        if (dec.lights) {
            html += buildTopEdgeSvg(festival, k);
        }

        // 4. Corner sculpted SVG decorations (zero duplicate IDs)
        if (dec.corners) {
            if (festival === "diwali") {
                const fil = IS_KC ? "#E8C66F" : "#D4A63D";
                html += `<div class="fe-corner fe-corner-tl">${buildRangoliSvg(fil)}</div>`;
                html += `<div class="fe-corner fe-corner-tr" style="transform:scaleX(-1)">${buildRangoliSvg(fil)}</div>`;
                html += `<div class="fe-corner fe-corner-bl fe-diya-pos fe-lift-pill">${buildDiyaSvg("l")}</div>`;
                html += `<div class="fe-corner fe-corner-br fe-diya-pos fe-lift-pill">${buildDiyaSvg("r")}</div>`;
            } else if (festival === "pongal") {
                const kol = IS_KC ? "#FFFDF7" : "#174B36";
                html += `<div class="fe-corner fe-corner-tl">${buildRangoliSvg(kol)}</div>`;
                html += `<div class="fe-corner fe-corner-tr" style="transform:scaleX(-1)">${buildRangoliSvg(kol)}</div>`;
                html += `<div class="fe-corner fe-corner-bl fe-cane-pos fe-lift-pill">${buildSugarcaneSvg("l", false)}</div>`;
                html += `<div class="fe-corner fe-corner-br fe-cane-pos fe-lift-pill">${buildSugarcaneSvg("r", true)}</div>`;
            } else if (festival === "ramzan") {
                const fil = IS_KC ? "#E8C66F" : "#C99A2E";
                html += `<div class="fe-corner fe-corner-tl" style="left:4px">${buildLanternSvg(false, "l")}</div>`;
                html += `<div class="fe-corner fe-corner-tr" style="right:4px">${buildLanternSvg(true, "r")}</div>`;
                html += `<div class="fe-corner fe-corner-bl" style="transform:scaleY(-1)">${buildRangoliSvg(fil)}</div>`;
            } else if (festival === "halloween") {
                const web = IS_KC ? "#CBD5E1" : "#334155";
                html += `<div class="fe-corner fe-corner-tl">${buildSpiderwebSvg(web)}</div>`;
                html += `<div class="fe-corner fe-corner-tr" style="transform:scaleX(-1)">${buildSpiderwebSvg(web)}</div>`;
            } else if (festival === "christmas") {
                html += `<div class="fe-corner fe-corner-tl" style="opacity:${(0.72 * k).toFixed(2)}">${buildPineSprigSvg("l")}</div>`;
                html += `<div class="fe-corner fe-corner-tr" style="transform:scaleX(-1);opacity:${(0.72 * k).toFixed(2)}">${buildPineSprigSvg("r")}</div>`;
            } else if (festival === "new_year") {
                const fil = IS_KC ? "#E8C66F" : "#D4A63D";
                html += `<div class="fe-corner fe-corner-tl" style="opacity:${(0.68 * k).toFixed(2)}"><svg class="fe-filigree-wrap" viewBox="0 0 110 110" fill="none"><g stroke="${fil}" stroke-width="1.2" stroke-linecap="round"><line x1="20" y1="20" x2="20" y2="2"/><line x1="20" y1="20" x2="20" y2="38"/><line x1="20" y1="20" x2="2" y2="20"/><line x1="20" y1="20" x2="38" y2="20"/><line x1="20" y1="20" x2="8" y2="8"/><line x1="20" y1="20" x2="32" y2="8"/><line x1="20" y1="20" x2="8" y2="32"/><line x1="20" y1="20" x2="32" y2="32"/><circle cx="20" cy="20" r="2.6" fill="#FEF08A" stroke="none"/><line x1="62" y1="30" x2="62" y2="18"/><line x1="62" y1="30" x2="62" y2="42"/><line x1="62" y1="30" x2="50" y2="30"/><line x1="62" y1="30" x2="74" y2="30"/><circle cx="62" cy="30" r="1.8" fill="#FFFBEB" stroke="none"/></g></svg></div>`;
                html += `<div class="fe-corner fe-corner-tr" style="transform:scaleX(-1);opacity:${(0.68 * k).toFixed(2)}"><svg class="fe-filigree-wrap" viewBox="0 0 110 110" fill="none"><g stroke="${fil}" stroke-width="1.2" stroke-linecap="round"><line x1="20" y1="20" x2="20" y2="2"/><line x1="20" y1="20" x2="20" y2="38"/><line x1="20" y1="20" x2="2" y2="20"/><line x1="20" y1="20" x2="38" y2="20"/><line x1="20" y1="20" x2="8" y2="8"/><line x1="20" y1="20" x2="32" y2="8"/><line x1="20" y1="20" x2="8" y2="32"/><line x1="20" y1="20" x2="32" y2="32"/><circle cx="20" cy="20" r="2.6" fill="#FEF08A" stroke="none"/><line x1="62" y1="30" x2="62" y2="18"/><line x1="62" y1="30" x2="62" y2="42"/><line x1="62" y1="30" x2="50" y2="30"/><line x1="62" y1="30" x2="74" y2="30"/><circle cx="62" cy="30" r="1.8" fill="#FFFBEB" stroke="none"/></g></svg></div>`;
            }
        }
        return html;
    }

    /* ==================== CANVAS PARTICLE PHYSICS ==================== */

    function createParticles(festival, count, w, h) {
        const arr = [];
        for (let i = 0; i < count; i++) {
            const depth = 0.45 + Math.random() * 0.85;
            const p = {
                x: Math.random() * w,
                y: Math.random() * h,
                depth,
                r: (2 + Math.random() * 4.5) * depth,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (0.65 + Math.random() * 1.1) * depth,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.025,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.48 + Math.random() * 0.46
            };
            if (festival === "christmas") {
                p.isCrystal = i % 5 === 0;
                p.r = p.isCrystal ? 6.5 + Math.random() * 4.2 : (2.2 + Math.random() * 3.4) * depth;
                p.vy = (0.55 + Math.random() * 1.05) * depth;
                p.alpha = p.isCrystal ? 0.82 : (0.48 + Math.random() * 0.44);
            } else if (festival === "diwali") {
                p.isBokeh = i % 4 === 0;
                p.vy = -(0.35 + Math.random() * 0.78) * depth;
                p.r = p.isBokeh ? 9 + Math.random() * 12 : 2.2 + Math.random() * 3.4;
                p.alpha = p.isBokeh ? 0.28 + Math.random() * 0.22 : 0.65 + Math.random() * 0.32;
                p.color = ["#FEF08A", "#FBBF24", "#F59E0B", "#FFFBEB"][i % 4];
            } else if (festival === "pongal") {
                p.isPetal = i % 2 === 0;
                p.vy = p.isPetal ? (0.48 + Math.random() * 0.65) : -(0.2 + Math.random() * 0.38);
                p.r = p.isPetal ? 5.5 + Math.random() * 4.5 : 2.4 + Math.random() * 3.2;
                p.color = p.isPetal
                    ? ["#F59E0B", "#EA580C", "#FACC15", "#FFF7ED"][i % 4]
                    : "#FDE68A";
                p.alpha = p.isPetal ? 0.78 : 0.56;
            } else if (festival === "ramzan") {
                p.isStar = i % 3 === 0;
                p.vy = p.isStar ? 0 : -(0.24 + Math.random() * 0.42);
                if (p.isStar) p.y = Math.random() * (h * 0.52);
                p.r = p.isStar ? 3.2 + Math.random() * 4.0 : 2.0 + Math.random() * 2.8;
                p.alpha = 0.55 + Math.random() * 0.42;
            } else if (festival === "holi") {
                const pal = ["#EC4899", "#F59E0B", "#14B8A6", "#8B5CF6", "#F97316", "#E11D48"];
                p.color = pal[i % pal.length];
                // Keep gulal particles predominantly in outer margins
                if (i % 5 !== 0) p.x = Math.random() < 0.5 ? Math.random() * w * 0.25 : w - Math.random() * w * 0.25;
                p.r = 4 + Math.random() * 7;
                p.vy = -(0.22 + Math.random() * 0.5);
                p.alpha = 0.36 + Math.random() * 0.38;
            } else if (festival === "halloween") {
                p.isBat = i < Math.max(4, Math.round(count * 0.22));
                p.vy = p.isBat ? (Math.random() - 0.5) * 0.2 : -(0.18 + Math.random() * 0.35);
                p.vx = p.isBat ? (0.85 + Math.random() * 0.7) * (Math.random() < 0.5 ? 1 : -1) : (Math.random() - 0.5) * 0.28;
                if (p.isBat) p.y = h * (0.08 + Math.random() * 0.36);
                p.r = p.isBat ? 10 + Math.random() * 8 : 2.5 + Math.random() * 2.8;
                p.alpha = p.isBat ? 0.72 : 0.48;
            } else if (festival === "new_year") {
                p.isSpark = i % 3 === 0;
                p.vy = p.isSpark ? -(0.15 + Math.random() * 0.3) : -(0.35 + Math.random() * 0.7);
                p.r = p.isSpark ? 3.5 + Math.random() * 4.5 : 5 + Math.random() * 9;
                p.color = ["#FEF08A", "#E8C66F", "#D4A63D", "#FFFBEB"][i % 4];
                p.alpha = p.isSpark ? 0.85 : 0.25 + Math.random() * 0.24;
            }
            arr.push(p);
        }
        return arr;
    }

    function drawSnowCrystal(ctx, r, strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = Math.max(0.95, r * 0.14);
        ctx.lineCap = "round";
        for (let b = 0; b < 6; b++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r);
            ctx.moveTo(0, -r * 0.55);
            ctx.lineTo(-r * 0.26, -r * 0.78);
            ctx.moveTo(0, -r * 0.55);
            ctx.lineTo(r * 0.26, -r * 0.78);
            ctx.stroke();
        }
    }

    function drawParticle(ctx, p, festival, now, k) {
        ctx.save();
        ctx.translate(p.x, p.y);
        const a = Math.min(0.95, p.alpha * k);
        ctx.globalAlpha = a;

        if (festival === "christmas") {
            if (p.isCrystal) {
                ctx.rotate(p.rot);
                drawSnowCrystal(ctx, p.r * 1.04, IS_KC ? "rgba(216,232,248,0.65)" : "rgba(100,116,139,0.62)");
                drawSnowCrystal(ctx, p.r * 0.94, "#FFFFFF");
            } else {
                const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
                g.addColorStop(0, IS_KC ? "rgba(255,253,247,0.98)" : "rgba(255,255,255,0.98)");
                g.addColorStop(0.62, IS_KC ? "rgba(220,238,252,0.72)" : "rgba(148,175,198,0.52)");
                g.addColorStop(1, "rgba(255,255,255,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (festival === "diwali") {
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
            g.addColorStop(0, p.isBokeh ? "rgba(254,240,138,0.92)" : "#FFFBEB");
            g.addColorStop(0.45, p.color);
            g.addColorStop(1, "rgba(245,158,11,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
        } else if (festival === "pongal") {
            if (p.isPetal) {
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.ellipse(0, 0, p.r, p.r * 0.46, 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
                g.addColorStop(0, "#FEF9C3");
                g.addColorStop(1, "rgba(214,180,92,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (festival === "ramzan") {
            if (p.isStar) {
                const tw = 0.42 + 0.58 * Math.sin(now * 0.0024 + p.phase);
                ctx.globalAlpha = a * tw;
                ctx.fillStyle = "#FDE68A";
                ctx.beginPath();
                ctx.moveTo(0, -p.r);
                ctx.quadraticCurveTo(0, 0, p.r, 0);
                ctx.quadraticCurveTo(0, 0, 0, p.r);
                ctx.quadraticCurveTo(0, 0, -p.r, 0);
                ctx.quadraticCurveTo(0, 0, 0, -p.r);
                ctx.fill();
            } else {
                const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
                g.addColorStop(0, "#FFFBEB");
                g.addColorStop(1, "rgba(212,166,61,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (festival === "holi") {
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
            g.addColorStop(0, p.color);
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
        } else if (festival === "halloween") {
            if (p.isBat) {
                const flap = Math.sin(now * 0.011 + p.phase) * p.r * 0.52;
                const dir = p.vx < 0 ? -1 : 1;
                ctx.scale(dir, 1);
                ctx.fillStyle = IS_KC ? "#E8C66F" : "#1E293B";
                ctx.beginPath();
                ctx.moveTo(0, -p.r * 0.12);
                ctx.lineTo(-p.r * 0.18, -p.r * 0.34);
                ctx.quadraticCurveTo(-p.r * 0.72, -p.r * 0.72 + flap, -p.r * 1.7, flap);
                ctx.quadraticCurveTo(-p.r * 0.85, p.r * 0.24, -p.r * 0.22, p.r * 0.36);
                ctx.lineTo(0, p.r * 0.5);
                ctx.lineTo(p.r * 0.22, p.r * 0.36);
                ctx.quadraticCurveTo(p.r * 0.85, p.r * 0.24, p.r * 1.7, flap);
                ctx.quadraticCurveTo(p.r * 0.72, -p.r * 0.72 + flap, p.r * 0.18, -p.r * 0.34);
                ctx.closePath();
                ctx.fill();
            } else {
                const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
                g.addColorStop(0, "#FDBA74");
                g.addColorStop(1, "rgba(234,88,12,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (festival === "new_year") {
            if (p.isSpark) {
                const tw = 0.45 + 0.55 * Math.sin(now * 0.004 + p.phase);
                ctx.globalAlpha = a * tw;
                ctx.strokeStyle = p.color;
                ctx.lineWidth = 1.25;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0);
                ctx.moveTo(0, -p.r); ctx.lineTo(0, p.r);
                ctx.moveTo(-p.r * 0.55, -p.r * 0.55); ctx.lineTo(p.r * 0.55, p.r * 0.55);
                ctx.moveTo(p.r * 0.55, -p.r * 0.55); ctx.lineTo(-p.r * 0.55, p.r * 0.55);
                ctx.stroke();
            } else {
                const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
                g.addColorStop(0, "#FFFBEB");
                g.addColorStop(0.5, p.color);
                g.addColorStop(1, "rgba(212,166,61,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    function applyEffect(cfg) {
        teardown();
        if (!cfg || !cfg.festival) return;
        activeConfig = cfg;
        ensureCss();

        const root = document.createElement("div");
        root.id = ROOT_ID;
        root.className = `fe-root ${SCOPE_CLASS}`;
        root.setAttribute("aria-hidden", "true");
        root.dataset.festival = cfg.festival;
        root.dataset.service = SERVICE;
        // Critical inline styles ensure fixed overlay & true bounds even on cold cache
        root.style.position = "fixed";
        root.style.left = "0";
        root.style.right = "0";
        root.style.zIndex = "80";
        root.style.pointerEvents = "none";
        root.style.overflow = "hidden";
        root.innerHTML = buildMarkup(cfg.festival, cfg);
        document.body.appendChild(root);

        const initialBounds = measureBounds();
        boundsTimers.push(setTimeout(measureBounds, 220), setTimeout(measureBounds, 800));
        if (typeof ResizeObserver === "function") {
            boundsObserver = new ResizeObserver(measureBounds);
            document.querySelectorAll(".site-header, .kc-header, .th-loc-bar-row, .kc-loc-bar-row, .kc-mob-shell").forEach(el => boundsObserver.observe(el));
        }
        scrollHandler = measureBounds;
        window.addEventListener("scroll", scrollHandler, { passive: true });

        const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        const canvas = document.getElementById(`${ROOT_ID}Canvas`);
        if (!canvas || prefersReduced || cfg.decorations?.particles === false) return;

        const ctx = canvas.getContext("2d");
        const isMobile = window.innerWidth <= 768;
        const isLowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || isMobile;
        const density = Math.min(1, Math.max(0.25, Number(cfg.density ?? 0.75)));
        const speed = Math.min(2.0, Math.max(0.4, Number(cfg.speed ?? 1.0)));
        const k = Math.min(1, Math.max(0.35, Number(cfg.intensity ?? 0.78)));

        const baseCap = cfg.festival === "christmas" ? (isLowPower ? 36 : 72) : (isLowPower ? 22 : 44);
        const count = Math.max(12, Math.round(baseCap * density));

        let w = 0, h = 0, particles = [];
        const sizeCanvas = (safeTopArg, safeBotArg) => {
            const st = typeof safeTopArg === "number" ? safeTopArg : initialBounds.topEdge;
            const sb = typeof safeBotArg === "number" ? safeBotArg : initialBounds.botEdge;
            const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
            // Measure strictly from viewport minus safe header/footer bounds (never unstyled DOM height)
            w = Math.max(280, Math.round(window.innerWidth));
            h = Math.max(220, Math.round(window.innerHeight - st - sb));
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!particles.length) {
                particles = createParticles(cfg.festival, count, w, h);
            } else {
                for (const p of particles) {
                    if (p.x > w) p.x = Math.random() * w;
                    if (p.y > h) p.y = Math.random() * h;
                }
            }
        };
        currentSizer = sizeCanvas;
        lastSafeTop = initialBounds.topEdge;
        lastSafeBot = initialBounds.botEdge;
        resizeHandler = () => {
            const b = measureBounds();
            sizeCanvas(b.topEdge, b.botEdge);
        };
        sizeCanvas(initialBounds.topEdge, initialBounds.botEdge);
        window.addEventListener("resize", resizeHandler, { passive: true });

        isRunning = true;
        let last = performance.now();

        const loop = (now) => {
            if (!isRunning || document.hidden) { rafId = null; return; }
            const dt = Math.min(2.2, (now - last) / 16.67) * speed;
            last = now;
            ctx.clearRect(0, 0, w, h);
            const wind = cfg.festival === "christmas" ? Math.sin(now * 0.00045) * 0.55 : 0;

            for (const p of particles) {
                p.x += (p.vx + wind * p.depth + Math.sin(now * 0.0011 + p.phase) * 0.25) * dt;
                p.y += p.vy * dt;
                p.rot += p.vrot * dt;

                if (p.vy > 0 && p.y > h + 20) { p.y = -18; p.x = Math.random() * w; }
                if (p.vy < 0 && p.y < -20) { p.y = h + 18; p.x = Math.random() * w; }
                if (p.x > w + 28) p.x = -24;
                if (p.x < -28) p.x = w + 24;
                drawParticle(ctx, p, cfg.festival, now, k);
            }
            rafId = requestAnimationFrame(loop);
        };

        visHandler = () => {
            root.classList.toggle("fe-paused", Boolean(document.hidden));
            if (document.hidden && rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
            else if (!document.hidden && isRunning && rafId === null) { last = performance.now(); rafId = requestAnimationFrame(loop); }
        };
        document.addEventListener("visibilitychange", visHandler);
        rafId = requestAnimationFrame(loop);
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
            if (data?.active && data?.effect) applyEffect(data.effect);
            else teardown();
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

    window.ThulirvaFestive = {
        preview: applyEffect,
        disable: teardown,
        refresh: loadActive,
        getActive: () => activeConfig
    };
    window.ThulirvaFestival = window.ThulirvaFestive;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(loadActive, 250));
    } else {
        setTimeout(loadActive, 250);
    }
})();
