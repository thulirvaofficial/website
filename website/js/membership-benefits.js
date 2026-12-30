(function () {
    function esc(v) {
        return String(v ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
    }

    async function renderMembershipBenefits(mountId, serviceType) {
        const mount = document.getElementById(mountId);
        if (!mount) return;
        const isKc = serviceType === "meat_seafood";
        const svc = isKc ? "meat_seafood" : "daily_essentials";
        const token = localStorage.getItem("thulirva_token") || localStorage.getItem("token") || "";

        try {
            const annRes = await fetch(`/api/benefits/announcements?service_type=${svc}&_t=${Date.now()}`, { cache: "no-store" });
            const annData = annRes.ok ? await annRes.json() : { announcements: [] };
            let myData = null;
            if (token) {
                const myRes = await fetch(`/api/benefits/my?service_type=${svc}&_t=${Date.now()}`, {
                    headers: { Authorization: `Bearer ${token}` },
                    cache: "no-store"
                });
                if (myRes.ok) myData = await myRes.json();
            }

            const anns = (myData && myData.announcements) ? myData.announcements : (annData.announcements || []);
            const benefits = myData ? (myData.active_benefits || []) : [];

            if (!anns.length && !myData) {
                mount.innerHTML = "";
                return;
            }

            const accent = isKc ? "#D6AD45" : "#D6B45C";
            const bg = isKc ? "#141414" : "#174F38";
            const fg = isKc ? "#F8F5EC" : "#FFFFFF";

            mount.innerHTML = `
                <section style="background:${bg};color:${fg};border:1.5px solid ${accent};border-radius:16px;padding:18px;margin:18px 0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                        <h3 style="margin:0;font-size:16px;font-weight:800;color:${accent};">MY MEMBERSHIP BENEFITS</h3>
                        ${myData ? `<span style="font-size:12px;font-weight:700;">Wallet ₹${Math.round(myData.wallet_balance || 0)} &bull; ${myData.wallet_points || 0} pts &bull; ${myData.free_deliveries_remaining || 0} free deliv.</span>` : ""}
                    </div>
                    ${anns.map(a => `
                        <div style="background:rgba(255,255,255,0.08);border:1px solid ${accent};border-radius:10px;padding:10px 12px;margin-bottom:8px;">
                            <div style="font-weight:800;font-size:13.5px;">${esc(a.title)}</div>
                            ${a.description ? `<div style="font-size:12px;opacity:0.88;margin-top:2px;">${esc(a.description)}</div>` : ""}
                        </div>
                    `).join("")}
                    ${benefits.length ? `
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px;">
                            ${benefits.map(b => `
                                <div style="background:rgba(255,255,255,0.06);border-radius:10px;padding:10px 12px;border:1px solid rgba(255,255,255,0.16);">
                                    <div style="font-size:10px;font-weight:800;color:${accent};text-transform:uppercase;">${esc(b.offer_type.replace(/_/g, " "))}</div>
                                    <div style="font-weight:700;font-size:13px;margin:2px 0;">${esc(b.title)}</div>
                                    <div style="font-size:11px;opacity:0.8;">${b.remaining_uses} remaining${b.expires_at ? " &bull; Exp " + esc(String(b.expires_at).slice(0, 10)) : ""}</div>
                                </div>
                            `).join("")}
                        </div>
                    ` : ""}
                </section>
            `;
        } catch (_) {}
    }

    window.renderMembershipBenefits = renderMembershipBenefits;
})();
