/* ==========================================================================
   THULIRVA & KARI & CATCH — TRANSPARENT FESTIVAL EFFECTS OVERLAY ENGINE
   - Never alters existing website brand color palettes or CSS variables
   - Strictly pointer-events: none; isolated fixed container; zero overflow
   - Supports 7 festivals: Christmas, Diwali, Pongal, Halloween, New Year,
     Valentine's Day, Tamil New Year (Puthandu)
   - Respects prefers-reduced-motion, pauses on hidden tab, mobile-throttled
   - Cleans up all animation frames, listeners, and DOM nodes when disabled
   - Supports live same-origin Admin preview via postMessage
   ========================================================================== */
(function () {
    if (window._thulirvaFestivalInit) return;
    window._thulirvaFestivalInit = true;

    const IS_KC = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
    const SERVICE = IS_KC ? "kc" : "thulirva";
    const IS_PREVIEW = new URLSearchParams(window.location.search).get("festPreview") === "1";

    let rafId = null;
    let resizeHandler = null;
    let visHandler = null;
    let activeConfig = null;
    let isRunning = false;
    let lastTime = 0;

    function injectStyles() {
        if (document.getElementById("thFestStyles")) return;
        const s = document.createElement("style");
        s.id = "thFestStyles";
        s.textContent = `
            #thFestivalOverlay {
                position: fixed;
                inset: 0;
                width: 100%;
                height: 100%;
                pointer-events: none !important;
                z-index: 9985;
                overflow: hidden;
            }
            #thFestivalOverlay * {
                pointer-events: none !important;
            }
            #thFestivalCanvas {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
            }
            .th-fest-lights {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 44px;
                overflow: hidden;
            }
            .th-fest-lights svg {
                width: 100%;
                height: 100%;
                display: block;
            }
            @keyframes thFestTwinkle {
                0%, 100% { opacity: 0.55; }
                50% { opacity: 1; }
            }
            @keyframes thFestSway {
                0%, 100% { transform: rotate(-2deg); }
                50% { transform: rotate(2deg); }
            }
            @keyframes thFestFlame {
                0%, 100% { transform: scaleY(1) scaleX(1); opacity: 0.9; }
                50% { transform: scaleY(1.14) scaleX(0.92); opacity: 1; }
            }
            .th-fest-twinkle-a { animation: thFestTwinkle 1.8s ease-in-out infinite; }
            .th-fest-twinkle-b { animation: thFestTwinkle 2.4s ease-in-out 0.6s infinite; }
            .th-fest-twinkle-c { animation: thFestTwinkle 2.1s ease-in-out 1.1s infinite; }
            .th-fest-corner {
                position: absolute;
                top: 0;
                width: clamp(70px, 14vw, 138px);
                height: auto;
                transform-origin: top center;
                animation: thFestSway 4.8s ease-in-out infinite;
            }
            .th-fest-corner.left { left: 0; }
            .th-fest-corner.right { right: 0; transform: scaleX(-1); animation: none; }
            .th-fest-bottom-corner {
                position: absolute;
                bottom: calc(116px + env(safe-area-inset-bottom, 0px));
                width: clamp(50px, 10vw, 90px);
                height: auto;
            }
            .th-fest-bottom-corner.left { left: 8px; }
            .th-fest-bottom-corner.right { right: 8px; transform: scaleX(-1); }
            @media (min-width: 901px) {
                .th-fest-bottom-corner { bottom: 16px; }
            }
            .th-fest-pattern {
                position: absolute;
                inset: 0;
                overflow: hidden;
            }
            @media (prefers-reduced-motion: reduce) {
                .th-fest-twinkle-a, .th-fest-twinkle-b, .th-fest-twinkle-c, .th-fest-corner {
                    animation: none !important;
                }
            }
        `;
        document.head.appendChild(s);
    }

    function teardown() {
        isRunning = false;
        activeConfig = null;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (resizeHandler) {
            window.removeEventListener("resize", resizeHandler);
            resizeHandler = null;
        }
        if (visHandler) {
            document.removeEventListener("visibilitychange", visHandler);
            visHandler = null;
        }
        document.getElementById("thFestivalOverlay")?.remove();
    }

    function buildLightsSvg(festival, intensity) {
        const op = Math.min(0.95, Math.max(0.25, intensity));
        if (festival === "christmas") {
            const bulbs = Array.from({ length: 18 }, (_, i) => {
                const x = (i + 0.5) * (1000 / 18);
                const y = 14 + Math.sin(i * 0.9) * 6;
                const colors = ["#EF4444", "#FACC15", "#22C55E", "#60A5FA", "#FDE047"];
                const c = colors[i % colors.length];
                const cls = i % 3 === 0 ? "th-fest-twinkle-a" : i % 3 === 1 ? "th-fest-twinkle-b" : "th-fest-twinkle-c";
                return `<line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#1E3A2F" stroke-width="1.2"/><circle cx="${x}" cy="${y + 4}" r="4.5" fill="${c}" class="${cls}"/>`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op}"><path d="M0,4 Q250,22 500,6 T1000,8" fill="none" stroke="#1E3A2F" stroke-width="1.6"/>${bulbs}</svg>`;
        }
        if (festival === "diwali") {
            const bulbs = Array.from({ length: 20 }, (_, i) => {
                const x = (i + 0.5) * 50;
                const y = 12 + (i % 2) * 8;
                const cls = i % 2 === 0 ? "th-fest-twinkle-a" : "th-fest-twinkle-b";
                return `<circle cx="${x}" cy="${y}" r="4" fill="#FBBF24" class="${cls}"/><circle cx="${x}" cy="${y}" r="8" fill="#F59E0B" opacity="0.24" class="${cls}"/>`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op}"><path d="M0,4 Q125,20 250,6 T500,6 T750,6 T1000,6" fill="none" stroke="#B45309" stroke-width="1.5"/>${bulbs}</svg>`;
        }
        if (festival === "pongal" || festival === "tamil_new_year") {
            const leaves = Array.from({ length: 22 }, (_, i) => {
                const x = i * 46 + 10;
                const flower = i % 3 === 0 ? `<circle cx="${x + 12}" cy="11" r="4" fill="#F59E0B"/><circle cx="${x + 12}" cy="11" r="1.8" fill="#FEF08A"/>` : "";
                return `<path d="M${x},4 Q${x + 8},26 ${x + 12},34 Q${x + 16},24 ${x + 24},4 Z" fill="${i % 2 === 0 ? "#15803D" : "#16A34A"}" opacity="0.88"/>${flower}`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op * 0.85}"><line x1="0" y1="4" x2="1000" y2="4" stroke="#92400E" stroke-width="2"/>${leaves}</svg>`;
        }
        if (festival === "halloween") {
            const flags = Array.from({ length: 16 }, (_, i) => {
                const x = i * 62.5;
                const fill = i % 2 === 0 ? "#EA580C" : "#1F2937";
                return `<polygon points="${x},2 ${x + 56},2 ${x + 28},28" fill="${fill}" opacity="0.82"/>`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op * 0.85}">${flags}</svg>`;
        }
        if (festival === "new_year") {
            const sparks = Array.from({ length: 22 }, (_, i) => {
                const x = (i + 0.5) * 45;
                const colors = ["#F59E0B", "#FDE047", "#38BDF8", "#F472B6", "#FFFFFF"];
                const cls = i % 3 === 0 ? "th-fest-twinkle-a" : "th-fest-twinkle-b";
                return `<circle cx="${x}" cy="${10 + (i % 3) * 6}" r="3.6" fill="${colors[i % colors.length]}" class="${cls}"/>`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op}"><path d="M0,4 Q250,18 500,6 T1000,6" fill="none" stroke="#D4A63D" stroke-width="1.4"/>${sparks}</svg>`;
        }
        if (festival === "valentine") {
            const hearts = Array.from({ length: 16 }, (_, i) => {
                const x = (i + 0.5) * 62.5;
                const cls = i % 2 === 0 ? "th-fest-twinkle-a" : "th-fest-twinkle-c";
                return `<path transform="translate(${x - 6}, 8) scale(0.55)" d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 4 1.2 5 3 1-1.8 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.5-9.5 9-9.5 9z" fill="${i % 2 === 0 ? "#E11D48" : "#FB7185"}" class="${cls}"/>`;
            }).join("");
            return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" style="opacity:${op * 0.9}"><path d="M0,4 Q250,18 500,6 T1000,6" fill="none" stroke="#BE123C" stroke-width="1.2"/>${hearts}</svg>`;
        }
        return "";
    }

    function buildCornerMarkup(festival, intensity) {
        const op = Math.min(0.92, Math.max(0.25, intensity));
        if (festival === "christmas") {
            const sprig = `<svg viewBox="0 0 120 120" style="opacity:${op}"><path d="M0,0 C30,10 55,25 88,52 C60,46 32,36 12,18 Z" fill="#166534"/><path d="M0,0 C10,34 22,60 44,96 C26,68 12,38 0,16 Z" fill="#15803D"/><path d="M0,0 C40,2 68,10 104,24 C74,24 44,22 14,12 Z" fill="#14532D"/><circle cx="28" cy="24" r="6" fill="#DC2626"/><circle cx="38" cy="18" r="5" fill="#EF4444"/><circle cx="26" cy="36" r="4.5" fill="#B91C1C"/><circle cx="52" cy="34" r="3" fill="#FDE047" class="th-fest-twinkle-a"/></svg>`;
            return `<div class="th-fest-corner left">${sprig}</div><div class="th-fest-corner right">${sprig}</div>`;
        }
        if (festival === "diwali") {
            const diya = `<svg viewBox="0 0 90 70" style="opacity:${op}"><path d="M12,42 Q45,68 78,42 L70,38 Q45,50 20,38 Z" fill="#B45309" stroke="#FBBF24" stroke-width="1.5"/><ellipse cx="45" cy="39" rx="26" ry="6" fill="#78350F"/><path d="M45,10 Q54,26 45,36 Q36,26 45,10 Z" fill="#F59E0B" style="transform-origin:45px 36px;animation:thFestFlame 1.2s ease-in-out infinite;"/><path d="M45,18 Q50,27 45,34 Q40,27 45,18 Z" fill="#FEF08A"/><circle cx="45" cy="24" r="18" fill="#FBBF24" opacity="0.22"/></svg>`;
            return `<div class="th-fest-bottom-corner left">${diya}</div><div class="th-fest-bottom-corner right">${diya}</div>`;
        }
        if (festival === "pongal") {
            const pot = `<svg viewBox="0 0 110 100" style="opacity:${op}"><path d="M18,96 L36,12" stroke="#65A30D" stroke-width="5" stroke-linecap="round"/><path d="M28,96 L52,16" stroke="#84CC16" stroke-width="4" stroke-linecap="round"/><ellipse cx="64" cy="70" rx="22" ry="20" fill="#B45309" stroke="#FDE047" stroke-width="2"/><path d="M46,56 Q64,46 82,56 L78,50 Q64,42 50,50 Z" fill="#FFFBEB"/><path d="M56,48 Q64,34 72,48 Z" fill="#F9FAFB"/><path d="M50,68 L78,68" stroke="#FEF08A" stroke-width="2" stroke-dasharray="4 3"/></svg>`;
            return `<div class="th-fest-bottom-corner left">${pot}</div><div class="th-fest-bottom-corner right">${pot}</div>`;
        }
        if (festival === "halloween") {
            const web = `<svg viewBox="0 0 120 120" style="opacity:${op * 0.72}"><g stroke="#64748B" stroke-width="1" fill="none"><line x1="0" y1="0" x2="115" y2="10"/><line x1="0" y1="0" x2="98" y2="54"/><line x1="0" y1="0" x2="54" y2="98"/><line x1="0" y1="0" x2="10" y2="115"/><path d="M28,2 Q26,20 2,28"/><path d="M58,5 Q52,40 5,58"/><path d="M88,8 Q78,62 8,88"/></g></svg>`;
            const pump = `<svg viewBox="0 0 90 70" style="opacity:${op}"><ellipse cx="45" cy="44" rx="24" ry="18" fill="#EA580C"/><ellipse cx="45" cy="44" rx="14" ry="18" fill="#F97316"/><rect x="42" y="18" width="6" height="10" rx="2" fill="#15803D"/><polygon points="33,40 39,34 41,42" fill="#FEF08A"/><polygon points="57,40 51,34 49,42" fill="#FEF08A"/><path d="M34,50 Q45,57 56,50" stroke="#FEF08A" stroke-width="2.5" fill="none"/></svg>`;
            return `<div class="th-fest-corner left">${web}</div><div class="th-fest-corner right">${web}</div><div class="th-fest-bottom-corner left">${pump}</div><div class="th-fest-bottom-corner right">${pump}</div>`;
        }
        if (festival === "new_year") {
            const burst = `<svg viewBox="0 0 100 100" style="opacity:${op}"><g stroke="#D4A63D" stroke-width="2" stroke-linecap="round" class="th-fest-twinkle-a"><line x1="50" y1="50" x2="50" y2="14"/><line x1="50" y1="50" x2="80" y2="28"/><line x1="50" y1="50" x2="84" y2="62"/><line x1="50" y1="50" x2="22" y2="28"/><line x1="50" y1="50" x2="20" y2="64"/></g><circle cx="50" cy="50" r="5" fill="#FDE047"/></svg>`;
            return `<div class="th-fest-corner left">${burst}</div><div class="th-fest-corner right">${burst}</div>`;
        }
        if (festival === "valentine") {
            const bouquet = `<svg viewBox="0 0 100 100" style="opacity:${op}"><path transform="translate(8,14) scale(1.2)" d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 4 1.2 5 3 1-1.8 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.5-9.5 9-9.5 9z" fill="#E11D48" opacity="0.82"/><path transform="translate(36,8) scale(0.85)" d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 4 1.2 5 3 1-1.8 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.5-9.5 9-9.5 9z" fill="#FB7185" opacity="0.78"/></svg>`;
            return `<div class="th-fest-corner left">${bouquet}</div><div class="th-fest-corner right">${bouquet}</div>`;
        }
        if (festival === "tamil_new_year") {
            const lamp = `<svg viewBox="0 0 90 90" style="opacity:${op}"><rect x="30" y="76" width="30" height="6" rx="3" fill="#B45309"/><rect x="42" y="38" width="6" height="40" fill="#D97706"/><ellipse cx="45" cy="38" rx="16" ry="5" fill="#F59E0B"/><path d="M45,14 Q52,26 45,34 Q38,26 45,14 Z" fill="#F59E0B" style="transform-origin:45px 34px;animation:thFestFlame 1.3s ease-in-out infinite;"/><path d="M45,20 Q49,27 45,32 Q41,27 45,20 Z" fill="#FEF08A"/></svg>`;
            return `<div class="th-fest-bottom-corner left">${lamp}</div><div class="th-fest-bottom-corner right">${lamp}</div>`;
        }
        return "";
    }

    function buildPatternSvg(festival, intensity) {
        const op = Math.min(0.14, Math.max(0.04, intensity * 0.14));
        if (festival === "pongal" || festival === "tamil_new_year") {
            return `<div class="th-fest-pattern" style="opacity:${op}"><svg viewBox="0 0 200 200" style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);width:220px;height:220px;"><circle cx="100" cy="100" r="76" fill="none" stroke="#D4A63D" stroke-width="2" stroke-dasharray="6 6"/><circle cx="100" cy="100" r="52" fill="none" stroke="#FFFFFF" stroke-width="1.5"/><path d="M100,16 L124,76 L184,100 L124,124 L100,184 L76,124 L16,100 L76,76 Z" fill="none" stroke="#D4A63D" stroke-width="2"/></svg></div>`;
        }
        if (festival === "diwali") {
            return `<div class="th-fest-pattern" style="opacity:${op};background:radial-gradient(circle at 50% 0%, rgba(251,191,36,0.45), transparent 55%);"></div>`;
        }
        if (festival === "christmas") {
            return `<div class="th-fest-pattern" style="opacity:${op};background:radial-gradient(circle at 50% 0%, rgba(224,242,254,0.6), transparent 50%);"></div>`;
        }
        if (festival === "valentine") {
            return `<div class="th-fest-pattern" style="opacity:${op};background:radial-gradient(circle at 50% 10%, rgba(251,113,133,0.45), transparent 52%);"></div>`;
        }
        if (festival === "new_year") {
            return `<div class="th-fest-pattern" style="opacity:${op};background:radial-gradient(circle at 20% 20%, rgba(250,204,21,0.4), transparent 36%), radial-gradient(circle at 80% 15%, rgba(56,189,248,0.35), transparent 34%);"></div>`;
        }
        return "";
    }

    function createParticles(festival, count, w, h) {
        const list = [];
        for (let i = 0; i < count; i++) {
            const p = {
                x: Math.random() * w,
                y: Math.random() * h,
                r: 2.5 + Math.random() * 4.5,
                vx: (Math.random() - 0.5) * 0.6,
                vy: 0.6 + Math.random() * 1.1,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.04,
                alpha: 0.45 + Math.random() * 0.45,
                phase: Math.random() * Math.PI * 2
            };
            if (festival === "diwali") {
                p.vy = -(0.4 + Math.random() * 0.85);
                p.r = 1.6 + Math.random() * 3.0;
                p.color = ["#FDE047", "#FBBF24", "#F59E0B", "#FFFBEB"][i % 4];
            } else if (festival === "christmas") {
                p.vy = 0.5 + Math.random() * 0.9;
                p.color = "#FFFFFF";
                p.isFlake = i % 4 === 0;
            } else if (festival === "pongal" || festival === "tamil_new_year") {
                p.vy = 0.55 + Math.random() * 0.85;
                p.r = 4 + Math.random() * 4.5;
                p.color = festival === "pongal"
                    ? ["#F59E0B", "#F97316", "#FEF08A", "#FFFFFF"][i % 4]
                    : ["#FACC15", "#F59E0B", "#FFFFFF", "#FDE047"][i % 4];
            } else if (festival === "halloween") {
                p.isBat = i % 3 === 0;
                p.vy = p.isBat ? (Math.random() - 0.5) * 0.35 : -0.35 - Math.random() * 0.4;
                p.vx = p.isBat ? (Math.random() < 0.5 ? 0.9 : -0.9) * (0.7 + Math.random() * 0.6) : (Math.random() - 0.5) * 0.4;
                p.r = p.isBat ? 7 + Math.random() * 6 : 2 + Math.random() * 2.5;
                p.color = p.isBat ? "#1E1B4B" : "#FB923C";
            } else if (festival === "new_year") {
                p.vy = 0.7 + Math.random() * 1.1;
                p.r = 3.5 + Math.random() * 4.0;
                p.color = ["#F59E0B", "#FDE047", "#38BDF8", "#F472B6", "#34D399", "#FFFFFF"][i % 6];
            } else if (festival === "valentine") {
                p.vy = -(0.38 + Math.random() * 0.7);
                p.r = 4.5 + Math.random() * 5.0;
                p.isHeart = i % 2 === 0;
                p.color = ["#E11D48", "#FB7185", "#FDA4AF", "#F43F5E"][i % 4];
            }
            list.push(p);
        }
        return list;
    }

    function drawParticle(ctx, p, festival, t) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (festival === "christmas" && p.isFlake) {
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1.2;
            for (let k = 0; k < 3; k++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(-p.r, 0);
                ctx.lineTo(p.r, 0);
                ctx.stroke();
            }
        } else if (festival === "christmas" || festival === "diwali" || (festival === "halloween" && !p.isBat)) {
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 2);
            ctx.fill();
        } else if (festival === "halloween" && p.isBat) {
            const wing = Math.sin(t * 0.012 + p.phase) * (p.r * 0.55);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-p.r * 0.9, -p.r + wing, -p.r * 1.8, wing);
            ctx.quadraticCurveTo(-p.r * 0.9, p.r * 0.3, 0, p.r * 0.4);
            ctx.quadraticCurveTo(p.r * 0.9, p.r * 0.3, p.r * 1.8, wing);
            ctx.quadraticCurveTo(p.r * 0.9, -p.r + wing, 0, 0);
            ctx.fill();
        } else if (festival === "new_year") {
            ctx.fillRect(-p.r, -p.r * 0.42, p.r * 2, p.r * 0.84);
        } else if (festival === "valentine" && p.isHeart) {
            const s = p.r * 0.14;
            ctx.scale(s, s);
            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.bezierCurveTo(-10, -4, -10, -12, 0, -6);
            ctx.bezierCurveTo(10, -12, 10, -4, 0, 4);
            ctx.fill();
        } else {
            // Petal shape (Pongal, Tamil New Year, Valentine petals)
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function applyEffect(cfg) {
        teardown();
        if (!cfg || !cfg.festival) return;
        activeConfig = cfg;
        injectStyles();

        const root = document.createElement("div");
        root.id = "thFestivalOverlay";
        root.setAttribute("aria-hidden", "true");
        const dec = cfg.decorations || { particles: true, lights: true, corners: true, patterns: true };
        const intensity = Math.min(1, Math.max(0.1, Number(cfg.intensity ?? 0.7)));
        const speed = Math.min(2.5, Math.max(0.3, Number(cfg.speed ?? 1)));
        const density = Math.min(1, Math.max(0.1, Number(cfg.density ?? 0.65)));

        let html = "";
        if (dec.patterns) html += buildPatternSvg(cfg.festival, intensity);
        if (dec.particles) html += `<canvas id="thFestivalCanvas"></canvas>`;
        if (dec.lights) html += `<div class="th-fest-lights">${buildLightsSvg(cfg.festival, intensity)}</div>`;
        if (dec.corners) html += buildCornerMarkup(cfg.festival, intensity);
        root.innerHTML = html;
        document.body.appendChild(root);

        const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        if (!dec.particles || prefersReduced) return;

        const canvas = document.getElementById("thFestivalCanvas");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const isMobile = window.innerWidth <= 768;
        const maxCount = isMobile ? 28 : 56;
        const count = Math.max(8, Math.round(maxCount * density));

        let w = 0;
        let h = 0;
        let particles = [];

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!particles.length) particles = createParticles(cfg.festival, count, w, h);
        };
        resizeHandler = resize;
        resize();
        window.addEventListener("resize", resize);

        isRunning = true;
        lastTime = performance.now();

        const step = (now) => {
            if (!isRunning) return;
            if (document.hidden) {
                rafId = null;
                return;
            }
            const dt = Math.min(2.2, (now - lastTime) / 16.67) * speed;
            lastTime = now;
            ctx.clearRect(0, 0, w, h);
            for (const p of particles) {
                p.x += (p.vx + Math.sin(now * 0.001 + p.phase) * 0.25) * dt;
                p.y += p.vy * dt;
                p.rot += p.vrot * dt;
                if (p.vy > 0 && p.y > h + 16) { p.y = -14; p.x = Math.random() * w; }
                if (p.vy < 0 && p.y < -16) { p.y = h + 14; p.x = Math.random() * w; }
                if (p.x > w + 24) p.x = -20;
                if (p.x < -24) p.x = w + 20;
                drawParticle(ctx, p, cfg.festival, now);
            }
            rafId = requestAnimationFrame(step);
        };

        visHandler = () => {
            if (document.hidden) {
                if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
            } else if (isRunning && rafId === null) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(step);
            }
        };
        document.addEventListener("visibilitychange", visHandler);
        rafId = requestAnimationFrame(step);
    }

    async function loadActive() {
        if (IS_PREVIEW) return;
        try {
            const res = await fetch(`/api/festival-effects/active?service=${encodeURIComponent(SERVICE)}`, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            if (data?.active && data?.effect) {
                applyEffect(data.effect);
            } else {
                teardown();
            }
        } catch (_) {}
    }

    // Live preview messaging strictly from same origin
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

