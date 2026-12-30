(function () {
    const DISMISS_KEY = "thulirva_install_dismiss_until_v1";
    const DISMISS_DAYS = 7;

    function detectEnv() {
        const ua = navigator.userAgent || "";
        const isIPhone = /iPhone|iPod/i.test(ua);
        const isIPad = /iPad/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        const isIOS = isIPhone || isIPad;
        const isAndroid = /Android/i.test(ua);
        const isWindows = /Windows/i.test(ua);
        const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIPad;
        const isDesktop = !isIOS && !isAndroid;
        const isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
        const isIOSSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|Instagram|WhatsApp/i.test(ua);
        const isKC = window.location.pathname.replace(/\\/g, "/").startsWith("/kc");
        return { isIPhone, isIPad, isIOS, isAndroid, isWindows, isMac, isDesktop, isStandalone, isIOSSafari, isKC };
    }

    function isSuppressedPath() {
        const p = window.location.pathname.toLowerCase();
        return /\/(cart|checkout|orders|download-app|download)\.html$/i.test(p) || p.startsWith("/admin");
    }

    function isDismissed() {
        try {
            const until = Number(localStorage.getItem(DISMISS_KEY) || 0);
            return until > Date.now();
        } catch (_) { return false; }
    }

    function setDismissed() {
        try { localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DAYS * 86400000)); } catch (_) {}
    }

    function esc(v) {
        return String(v ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    }

    function ensureStyles() {
        if (document.getElementById("thSmartInstallStyle")) return;
        const style = document.createElement("style");
        style.id = "thSmartInstallStyle";
        style.textContent = `
            .tsi-card { position: fixed; left: 12px; right: 12px; bottom: calc(74px + env(safe-area-inset-bottom, 0px)); max-width: 420px; margin: 0 auto; z-index: 945; border-radius: 16px; padding: 14px; box-shadow: 0 12px 30px rgba(0,0,0,0.28); font-family: "Plus Jakarta Sans", system-ui, sans-serif; display: flex; flex-direction: column; gap: 10px; }
            .tsi-card.th { background: #F7F6EB; color: #103B2B; border: 1.5px solid #D6B45C; }
            .tsi-card.kc { background: #141414; color: #F8F5EC; border: 1.5px solid #D6AD45; }
            .tsi-row { display: flex; align-items: center; gap: 11px; }
            .tsi-icon { width: 44px; height: 44px; border-radius: 12px; object-fit: cover; flex-shrink: 0; border: 1px solid rgba(214,173,69,0.5); background: #fff; }
            .tsi-title { font-size: 14px; font-weight: 800; margin: 0; }
            .tsi-sub { font-size: 12px; opacity: 0.85; margin: 2px 0 0; line-height: 1.35; }
            .tsi-close { margin-left: auto; border: none; background: rgba(128,128,128,0.16); color: inherit; width: 26px; height: 26px; border-radius: 50%; cursor: pointer; font-size: 12px; flex-shrink: 0; }
            .tsi-actions { display: flex; gap: 8px; }
            .tsi-btn { flex: 1; border: none; border-radius: 10px; padding: 9px 12px; font-size: 12.5px; font-weight: 800; cursor: pointer; text-align: center; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
            .tsi-card.th .tsi-btn-primary { background: #174F38; color: #F4DE93; }
            .tsi-card.kc .tsi-btn-primary { background: #D6AD45; color: #111111; }
            .tsi-btn-ghost { background: transparent; color: inherit; border: 1px solid currentColor; opacity: 0.78; }
            .tsi-modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.62); z-index: 2200; display: flex; align-items: flex-end; justify-content: center; padding: 14px; }
            @media (min-width: 720px) {
                .tsi-card { left: 20px; right: auto; bottom: 20px; width: 340px; margin: 0; }
                .tsi-modal-bg { align-items: center; }
            }
            .tsi-modal { width: 100%; max-width: 430px; border-radius: 20px; padding: 20px; box-shadow: 0 20px 50px rgba(0,0,0,0.4); font-family: "Plus Jakarta Sans", system-ui, sans-serif; }
            .tsi-modal.th { background: #FFFFFF; color: #103B2B; border: 1.5px solid #D6B45C; }
            .tsi-modal.kc { background: #141414; color: #F8F5EC; border: 1.5px solid #D6AD45; }
            .tsi-step { display: flex; align-items: flex-start; gap: 10px; padding: 9px 0; border-bottom: 1px solid rgba(128,128,128,0.16); font-size: 13px; }
            .tsi-step:last-of-type { border-bottom: none; }
            .tsi-num { width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 800; flex-shrink: 0; }
            .tsi-modal.th .tsi-num { background: #174F38; color: #F4DE93; }
            .tsi-modal.kc .tsi-num { background: #D6AD45; color: #111111; }
        `;
        document.head.appendChild(style);
    }

    function openGuideModal(forceKC) {
        ensureStyles();
        const env = detectEnv();
        const isKC = typeof forceKC === "boolean" ? forceKC : env.isKC;
        const brand = isKC ? "Kari & Catch" : "THULIRVA";
        const old = document.getElementById("tsiGuideModalBg");
        if (old) old.remove();

        const bg = document.createElement("div");
        bg.id = "tsiGuideModalBg";
        bg.className = "tsi-modal-bg";
        bg.innerHTML = `
            <div class="tsi-modal ${isKC ? "kc" : "th"}" role="dialog" aria-label="Install ${brand}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <h3 style="margin:0;font-size:17px;font-weight:800;">Add ${brand} to Home Screen</h3>
                    <button type="button" class="tsi-close" id="tsiModalClose" aria-label="Close">✕</button>
                </div>
                ${!env.isIOSSafari && env.isIOS ? `
                    <div style="background:rgba(245,158,11,0.16);border:1px solid #F59E0B;padding:10px 12px;border-radius:10px;font-size:12.5px;margin-bottom:12px;">
                        <strong>Open in Safari first:</strong> Apple requires Safari to install Home Screen Web Apps. Copy this link and open it in <strong>Safari</strong>.
                    </div>
                ` : ""}
                <div class="tsi-step"><span class="tsi-num">1</span><span>Open <strong>thulirva.com${isKC ? "/kc/" : ""}</strong> in <strong>Safari</strong>.</span></div>
                <div class="tsi-step"><span class="tsi-num">2</span><span>Tap the <strong>Share</strong> icon (square with arrow pointing up).</span></div>
                <div class="tsi-step"><span class="tsi-num">3</span><span>Scroll down and select <strong>Add to Home Screen</strong>.</span></div>
                <div class="tsi-step"><span class="tsi-num">4</span><span>Enable <strong>Open as Web App</strong> where available.</span></div>
                <div class="tsi-step"><span class="tsi-num">5</span><span>Tap <strong>Add</strong> in the top corner to launch ${brand} like an app!</span></div>
                <button type="button" class="tsi-btn ${isKC ? "kc" : "th"} tsi-btn-primary" id="tsiModalDone" style="width:100%;margin-top:14px;background:${isKC ? "#D6AD45" : "#174F38"};color:${isKC ? "#111111" : "#F4DE93"};">Got It</button>
            </div>
        `;
        document.body.appendChild(bg);
        const close = () => bg.remove();
        bg.addEventListener("click", e => { if (e.target === bg) close(); });
        document.getElementById("tsiModalClose").addEventListener("click", close);
        document.getElementById("tsiModalDone").addEventListener("click", close);
    }

    async function renderPrompt() {
        const env = detectEnv();
        if (env.isStandalone || isSuppressedPath() || isDismissed()) return;
        if (document.getElementById("tsiPromptCard")) return;
        ensureStyles();

        const isKC = env.isKC;
        const brand = isKC ? "Kari & Catch" : "THULIRVA";
        const iconSrc = isKC ? "/assets/images/kari_and_catch_logo.png" : "/thulirva-favicon-192.png";
        const installPage = isKC ? "/kc/download.html" : "/pages/download-app.html";
        const appKey = isKC ? "kc" : "thulirva";

        const card = document.createElement("aside");
        card.id = "tsiPromptCard";
        card.className = `tsi-card ${isKC ? "kc" : "th"}`;

        if (env.isIOS) {
            card.innerHTML = `
                <div class="tsi-row">
                    <img src="${iconSrc}" alt="${brand}" class="tsi-icon">
                    <div>
                        <h4 class="tsi-title">Take ${brand} Everywhere!</h4>
                        <p class="tsi-sub">Add our shopping experience to your Home Screen for faster access to shopping, orders and exclusive benefits.</p>
                    </div>
                    <button type="button" class="tsi-close" id="tsiDismissX" aria-label="Dismiss">✕</button>
                </div>
                <div class="tsi-actions">
                    <button type="button" class="tsi-btn tsi-btn-primary" id="tsiOpenGuideBtn">Add to Home Screen</button>
                    <button type="button" class="tsi-btn tsi-btn-ghost" id="tsiLaterBtn">Maybe Later</button>
                </div>
            `;
            document.body.appendChild(card);
            document.getElementById("tsiOpenGuideBtn").addEventListener("click", () => { openGuideModal(isKC); card.remove(); });
        } else if (env.isAndroid) {
            let metaText = "Install our app directly from our official HTTPS server.";
            let dlUrl = `/api/app/releases/download?app=${encodeURIComponent(appKey)}`;
            try {
                const res = await fetch(`/api/app/releases/latest?app=${encodeURIComponent(appKey)}`, { cache: "no-store" });
                if (res.ok) {
                    const d = await res.json();
                    if (d.release) {
                        metaText = `v${d.release.version} (${d.release.file_size}) • Direct signed HTTPS APK`;
                        dlUrl = d.release.download_url || dlUrl;
                    }
                } else {
                    dlUrl = installPage;
                }
            } catch (_) { dlUrl = installPage; }

            card.innerHTML = `
                <div class="tsi-row">
                    <img src="${iconSrc}" alt="${brand}" class="tsi-icon">
                    <div>
                        <h4 class="tsi-title">Get the ${brand} Android App</h4>
                        <p class="tsi-sub">${esc(metaText)}</p>
                    </div>
                    <button type="button" class="tsi-close" id="tsiDismissX" aria-label="Dismiss">✕</button>
                </div>
                <div class="tsi-actions">
                    <a href="${esc(dlUrl)}" class="tsi-btn tsi-btn-primary">Download APK</a>
                    <a href="${installPage}" class="tsi-btn tsi-btn-ghost">Install Guide</a>
                </div>
            `;
            document.body.appendChild(card);
        } else {
            const targetUrl = `${window.location.origin}${installPage}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=96x96&data=${encodeURIComponent(targetUrl)}`;
            card.innerHTML = `
                <div class="tsi-row">
                    <img src="${qrUrl}" alt="Scan QR to install ${brand}" class="tsi-icon" style="background:#fff;padding:3px;">
                    <div>
                        <h4 class="tsi-title">Get ${brand} on Your Phone</h4>
                        <p class="tsi-sub">Scan the QR code for Android APK or iPhone Home Screen setup.</p>
                    </div>
                    <button type="button" class="tsi-close" id="tsiDismissX" aria-label="Dismiss">✕</button>
                </div>
                <div class="tsi-actions">
                    <a href="${installPage}" class="tsi-btn tsi-btn-primary">Open Install Page</a>
                    <button type="button" class="tsi-btn tsi-btn-ghost" id="tsiLaterBtn">Maybe Later</button>
                </div>
            `;
            document.body.appendChild(card);
        }

        const dismiss = () => { setDismissed(); card.remove(); };
        const x = document.getElementById("tsiDismissX");
        const later = document.getElementById("tsiLaterBtn");
        if (x) x.addEventListener("click", dismiss);
        if (later) later.addEventListener("click", dismiss);
    }

    window.openSmartInstallGuide = openGuideModal;
    window.TH_DEVICE_ENV = detectEnv;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(renderPrompt, 2200));
    } else {
        setTimeout(renderPrompt, 2200);
    }
})();
