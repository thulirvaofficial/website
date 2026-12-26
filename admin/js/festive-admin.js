/* Independent Admin controller for Thulirva & Kari & Catch Festive Themes */
(function () {
    const token = localStorage.getItem("thulirva_admin_token") || localStorage.getItem("token") || "";
    const LEVEL_VALS = {
        low: { intensity: 0.45, density: 0.45 },
        medium: { intensity: 0.78, density: 0.75 },
        high: { intensity: 1.0, density: 1.0 }
    };

    let catalog = [];
    let store = { thulirva: {}, kc: {} };
    let editingSvc = "thulirva"; // independent config tab
    let selectedFestival = "christmas";
    let selectedLevel = "medium";

    function showToast(msg, isErr = false) {
        const el = document.getElementById("feToast");
        if (!el) return;
        el.textContent = msg;
        el.style.background = isErr ? "#B91C1C" : "#174B36";
        el.style.display = "block";
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => { el.style.display = "none"; }, 3200);
    }

    function readForm() {
        return {
            target_service: editingSvc,
            festival: selectedFestival,
            mode: document.getElementById("feMode").value,
            enabled: document.getElementById("feEnabled").checked,
            emergency_disable: false,
            speed: Number(document.getElementById("feSpeed").value),
            density: Number(document.getElementById("feDensity").value),
            intensity_level: selectedLevel,
            intensity: (LEVEL_VALS[selectedLevel] || LEVEL_VALS.medium).intensity,
            decorations: {
                particles: document.getElementById("feDecParticles").checked,
                lights: document.getElementById("feDecLights").checked,
                corners: document.getElementById("feDecCorners").checked,
                atmosphere: document.getElementById("feDecAtmo").checked
            },
            schedule: {
                enabled: document.getElementById("feSchedEnabled").checked,
                start_at: document.getElementById("feStart").value,
                end_at: document.getElementById("feEnd").value
            }
        };
    }

    function pushPreview() {
        const frame = document.getElementById("fePreviewFrame");
        if (!frame) return;
        const cfg = readForm();
        frame.contentWindow?.postMessage({
            type: "THULIRVA_FESTIVAL_PREVIEW",
            enabled: cfg.enabled !== false || true, // Preview shows selected festival even before publishing
            effect: cfg
        }, window.location.origin);
    }

    function syncLevelButtons() {
        document.querySelectorAll("#feIntensitySeg button").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.level === selectedLevel);
        });
    }

    function renderCatalog() {
        const grid = document.getElementById("feFestivalGrid");
        if (!grid) return;
        grid.innerHTML = catalog.map(f => `
            <button type="button" class="fe-fest-btn ${f.id === selectedFestival ? "active" : ""}" data-id="${f.id}">
                <strong>${f.name}</strong>
                <small>${f.tagline}</small>
            </button>
        `).join("");
        grid.querySelectorAll(".fe-fest-btn").forEach(btn => {
            btn.onclick = () => {
                selectedFestival = btn.dataset.id;
                renderCatalog();
                pushPreview();
            };
        });
    }

    function fillForm(cfg) {
        const c = cfg || {};
        selectedFestival = c.festival || (editingSvc === "kc" ? "diwali" : "christmas");
        selectedLevel = c.intensity_level || "medium";
        document.getElementById("feEnabled").checked = Boolean(c.enabled);
        document.getElementById("feMode").value = c.mode || "auto";
        document.getElementById("feSpeed").value = c.speed ?? 1.0;
        document.getElementById("feSpeedVal").textContent = `${Number(document.getElementById("feSpeed").value).toFixed(2)}×`;
        document.getElementById("feDensity").value = c.density ?? 0.75;
        document.getElementById("feDenVal").textContent = `${Math.round(Number(document.getElementById("feDensity").value) * 100)}%`;
        document.getElementById("feDecParticles").checked = c.decorations?.particles !== false;
        document.getElementById("feDecLights").checked = c.decorations?.lights !== false;
        document.getElementById("feDecCorners").checked = c.decorations?.corners !== false;
        document.getElementById("feDecAtmo").checked = c.decorations?.atmosphere !== false;
        document.getElementById("feSchedEnabled").checked = Boolean(c.schedule?.enabled);
        document.getElementById("feStart").value = c.schedule?.start_at || "";
        document.getElementById("feEnd").value = c.schedule?.end_at || "";
        document.getElementById("feEditingLabel").textContent = editingSvc === "kc"
            ? "Kari & Catch (Independent Config)"
            : "Thulirva (Independent Config)";
        syncLevelButtons();
        renderCatalog();
    }

    function updateBadges(data) {
        if (data.server_time_ist) {
            document.getElementById("feServerTime").textContent = String(data.server_time_ist).replace("T", " ").replace("+05:30", " IST");
        }
        const th = data.status?.thulirva || {};
        const kc = data.status?.kc || {};
        const thEl = document.getElementById("feStatusTh");
        const kcEl = document.getElementById("feStatusKc");
        thEl.className = "fe-pill " + (th.active ? "live" : "");
        thEl.textContent = `Thulirva: ${th.active ? `LIVE — ${th.effect?.festival}` : (th.reason || "Normal")}`;
        kcEl.className = "fe-pill " + (kc.active ? "live" : "");
        kcEl.textContent = `Kari & Catch: ${kc.active ? `LIVE — ${kc.effect?.festival}` : (kc.reason || "Normal")}`;
    }

    function switchServiceTab(svc) {
        // Cache current unsaved edits before switching
        store[editingSvc] = { ...store[editingSvc], ...readForm() };
        editingSvc = svc;
        document.getElementById("feTabTh").classList.toggle("active", svc === "thulirva");
        document.getElementById("feTabKc").classList.toggle("active", svc === "kc");
        fillForm(store[svc]);
        const frame = document.getElementById("fePreviewFrame");
        const wantSrc = svc === "kc" ? "/kc/index.html?festPreview=1" : "/index.html?festPreview=1";
        if (!frame.getAttribute("src")?.startsWith(wantSrc)) {
            frame.src = wantSrc;
        } else {
            pushPreview();
        }
    }

    async function loadState() {
        const res = await fetch("/api/admin/festival-effects", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store"
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Unable to load festive themes");
        catalog = data.catalog || [];
        store = data.services || { thulirva: data.config || {}, kc: {} };
        fillForm(store[editingSvc]);
        updateBadges(data);
        setTimeout(pushPreview, 450);
    }

    async function postAction(url, method, body) {
        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: body ? JSON.stringify(body) : undefined
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Action failed");
        if (data.services) store = data.services;
        updateBadges(data);
        return data;
    }

    let previewMode = "desktop";

    function applyPreviewScale() {
        const stage = document.getElementById("feStage");
        const slot = document.getElementById("feFrameSlot");
        const shell = document.getElementById("feFrameShell");
        if (!stage || !slot || !shell) return;
        const dims = previewMode === "mobile"
            ? { w: 390, h: 720 }
            : (previewMode === "tablet" ? { w: 768, h: 720 } : { w: 1280, h: 740 });
        const availW = Math.max(260, stage.clientWidth - 28);
        const scale = Math.min(1, availW / dims.w);
        shell.style.width = `${dims.w}px`;
        shell.style.height = `${dims.h}px`;
        shell.style.transform = `scale(${scale.toFixed(4)})`;
        slot.style.width = `${Math.round(dims.w * scale)}px`;
        slot.style.height = `${Math.round(dims.h * scale)}px`;
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (window.initAdminShell) {
            window.initAdminShell({
                activePage: "festival-effects",
                breadcrumbs: [{ label: "Marketing" }, { label: "Festive Themes" }]
            });
        }

        document.getElementById("feTabTh").onclick = () => switchServiceTab("thulirva");
        document.getElementById("feTabKc").onclick = () => switchServiceTab("kc");

        const shell = document.getElementById("feFrameShell");
        [["feDevDesk", "desktop"], ["feDevTab", "tablet"], ["feDevMob", "mobile"]].forEach(([id, mode]) => {
            document.getElementById(id).onclick = () => {
                previewMode = mode;
                ["feDevDesk", "feDevTab", "feDevMob"].forEach(x => document.getElementById(x).classList.toggle("active", x === id));
                shell.classList.remove("tablet", "mobile");
                if (mode !== "desktop") shell.classList.add(mode);
                applyPreviewScale();
                setTimeout(pushPreview, 180);
            };
        });
        applyPreviewScale();
        window.addEventListener("resize", applyPreviewScale);
        if (typeof ResizeObserver === "function") {
            const stageEl = document.getElementById("feStage");
            if (stageEl) new ResizeObserver(applyPreviewScale).observe(stageEl);
        }

        document.querySelectorAll("#feIntensitySeg button").forEach(btn => {
            btn.onclick = () => {
                selectedLevel = btn.dataset.level;
                const mapped = LEVEL_VALS[selectedLevel] || LEVEL_VALS.medium;
                document.getElementById("feDensity").value = mapped.density;
                document.getElementById("feDenVal").textContent = `${Math.round(mapped.density * 100)}%`;
                syncLevelButtons();
                pushPreview();
            };
        });

        document.getElementById("feSpeed").addEventListener("input", () => {
            document.getElementById("feSpeedVal").textContent = `${Number(document.getElementById("feSpeed").value).toFixed(2)}×`;
            pushPreview();
        });
        document.getElementById("feDensity").addEventListener("input", () => {
            document.getElementById("feDenVal").textContent = `${Math.round(Number(document.getElementById("feDensity").value) * 100)}%`;
            pushPreview();
        });
        ["feMode", "feEnabled", "feDecParticles", "feDecLights", "feDecCorners", "feDecAtmo"].forEach(id => {
            document.getElementById(id).addEventListener("change", pushPreview);
        });
        document.getElementById("fePreviewFrame").addEventListener("load", () => setTimeout(pushPreview, 450));
        document.getElementById("fePreviewBtn").onclick = pushPreview;

        document.getElementById("feSaveBtn").onclick = async () => {
            try {
                const d = await postAction("/api/admin/festival-effects", "PUT", readForm());
                showToast(d.message || "Saved.");
            } catch (e) { showToast(e.message, true); }
        };
        document.getElementById("fePublishBtn").onclick = async () => {
            try {
                const d = await postAction("/api/admin/festival-effects/publish", "POST", readForm());
                showToast(d.message || "Published live.");
                fillForm(store[editingSvc]);
            } catch (e) { showToast(e.message, true); }
        };
        document.getElementById("fePublishBothBtn").onclick = async () => {
            if (!confirm(`Apply "${selectedFestival}" theme to BOTH Thulirva and Kari & Catch?`)) return;
            try {
                const d = await postAction("/api/admin/festival-effects/publish", "POST", { ...readForm(), target_service: "both" });
                showToast(d.message || "Published to both services.");
                fillForm(store[editingSvc]);
            } catch (e) { showToast(e.message, true); }
        };
        document.getElementById("feRestoreBtn").onclick = async () => {
            try {
                const d = await postAction("/api/admin/festival-effects/disable", "POST", { target_service: editingSvc });
                showToast(d.message || "Normal theme restored.");
                fillForm(store[editingSvc]);
                document.getElementById("fePreviewFrame").contentWindow?.postMessage({ type: "THULIRVA_FESTIVAL_PREVIEW", enabled: false }, window.location.origin);
            } catch (e) { showToast(e.message, true); }
        };
        document.getElementById("feEmergencyBtn").onclick = async () => {
            if (!confirm("Immediately restore normal appearance on BOTH Thulirva and Kari & Catch?")) return;
            try {
                const d = await postAction("/api/admin/festival-effects/emergency-disable", "POST");
                showToast(d.message || "All effects disabled.");
                fillForm(store[editingSvc]);
            } catch (e) { showToast(e.message, true); }
        };

        loadState().catch(e => showToast(e.message, true));
    });
})();

