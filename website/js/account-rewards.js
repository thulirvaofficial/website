/**
 * THULIRVA Customer Rewards, Wallet, Loyalty, Cashback & Deposit Dashboard
 */
(function () {
    function getApiBase() {
        if (window.THULIRVA_API_BASE) return window.THULIRVA_API_BASE;
        if (window.location.protocol === "file:") {
            return "http://127.0.0.1:5500/api";
        }
        return `${window.location.origin}/api`;
    }

    function getAuthHeaders() {
        const token = localStorage.getItem("thulirva_token") || localStorage.getItem("token") || "";
        return {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        };
    }

    function friendlyRewardsError(err, fallback = "Wallet & Rewards is temporarily unavailable. Please try again.") {
        const msg = String(err?.message || err || "");
        if (!msg || /relation\s+"|column\s+"|syntax error|constraint|pg_|does not exist|duplicate key|internal server/i.test(msg)) {
            return fallback;
        }
        return msg;
    }

    function escHtml(v) {
        return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    let currentSummary = null;

    window.loadAccountRewardsDashboard = async function () {
        const root = document.getElementById("rewardsDashboardRoot");
        if (!root) return;
        root.innerHTML = `<div class="loading"></div>`;

        try {
            const res = await fetch(`${getApiBase()}/rewards/summary`, { headers: getAuthHeaders() });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Failed to load rewards");
            }
            currentSummary = data;
            renderRewardsDashboard(data);
        } catch (err) {
            root.innerHTML = `<div style="padding:20px; background:#fff9e9; border:1px solid #e6b943; border-radius:12px; color:#173f2d;">${escHtml(friendlyRewardsError(err))}</div>`;
        }
    };

    function renderRewardsDashboard(d) {
        const root = document.getElementById("rewardsDashboardRoot");
        if (!root) return;
        const w = d.wallet || {};
        const l = d.loyalty || {};
        const c = d.cashback || {};
        const dep = d.deposits || {};
        const cfgs = d.configs || {};

        const eligibleDeposits = (dep.records || []).filter(r => r.status === "eligible");

        root.innerHTML = `
            <!-- 1 & 2. My Wallet & Available Balance -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-bottom:22px;">
                <div style="background:linear-gradient(135deg,#173F2D 0%,#0F2D1F 100%); color:#FFFDF5; border-radius:16px; padding:20px; border:1px solid rgba(212,175,55,0.45);">
                    <div style="font-size:11px; letter-spacing:1.5px; text-transform:uppercase; color:#E6C15A; font-weight:700;">1. My Wallet &bull; Available Balance</div>
                    <div style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:34px; font-weight:800; margin:6px 0;">₹${Number(w.available_balance || 0).toFixed(2)}</div>
                    <div style="font-size:12px; color:#C8DBBF;">Credits: ₹${Number(w.total_credits || 0).toFixed(2)} &bull; Debits: ₹${Number(w.total_debits || 0).toFixed(2)}</div>
                </div>

                <!-- 3. My Loyalty Points -->
                <div style="background:#FFFDF6; border:1.5px solid #D8BC7A; border-radius:16px; padding:20px;">
                    <div style="font-size:11px; letter-spacing:1.2px; text-transform:uppercase; color:#9A7A30; font-weight:700;">3. My Loyalty Points</div>
                    <div style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:32px; font-weight:800; color:#173F2D; margin:6px 0;">${l.available_points || 0} <span style="font-size:14px; font-weight:600;">pts</span></div>
                    <div style="font-size:12px; color:#4A5D4F;">Value: ₹${Number(l.point_value_inr || 0).toFixed(2)} &bull; Earned: ${l.total_earned || 0} &bull; Redeemed: ${l.total_redeemed || 0}</div>
                </div>

                <!-- 4. Cashback Rewards -->
                <div style="background:#FFFDF6; border:1.5px solid #C8DBBF; border-radius:16px; padding:20px;">
                    <div style="font-size:11px; letter-spacing:1.2px; text-transform:uppercase; color:#2D5A3C; font-weight:700;">4. Cashback Rewards</div>
                    <div style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:32px; font-weight:800; color:#173F2D; margin:6px 0;">₹${Number(c.available_cashback || 0).toFixed(2)}</div>
                    <div style="font-size:12px; color:#4A5D4F;">Earned: ₹${Number(c.earned_total || 0).toFixed(2)} &bull; Claimed: ₹${Number(c.claimed_total || 0).toFixed(2)}</div>
                    ${Number(c.available_cashback || 0) > 0 ? `<button type="button" onclick="claimCashbackNow()" class="btn btn-primary btn-sm" style="margin-top:10px; width:100%;">Claim ₹${Number(c.available_cashback).toFixed(2)} to Wallet</button>` : ""}
                </div>

                <!-- 5. Bottle Deposit Rewards -->
                <div style="background:#FFFDF6; border:1.5px solid #D8BC7A; border-radius:16px; padding:20px;">
                    <div style="font-size:11px; letter-spacing:1.2px; text-transform:uppercase; color:#9A7A30; font-weight:700;">5. Bottle Deposit Rewards</div>
                    <div style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:32px; font-weight:800; color:#173F2D; margin:6px 0;">₹${Number(dep.eligible_rewards || 0).toFixed(2)}</div>
                    <div style="font-size:12px; color:#4A5D4F;">Deposits Paid: ₹${Number(dep.total_deposits_paid || 0).toFixed(2)} &bull; Claimed: ₹${Number(dep.claimed_rewards || 0).toFixed(2)}</div>
                </div>
            </div>

            <!-- 6 & 7. Claim Rewards & Redeem Points -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:18px; margin-bottom:22px;">
                <div style="background:#FAF5E6; border:1px solid rgba(201,157,61,0.45); border-radius:16px; padding:18px;">
                    <h3 style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:18px; color:#173F2D; margin-bottom:10px;">6. Claim Deposit Rewards</h3>
                    ${eligibleDeposits.length === 0
                        ? `<p style="font-size:13px; color:#4A5D4F;">No unclaimed bottle/can deposit rewards right now.</p>`
                        : eligibleDeposits.map(r => `
                            <div style="display:flex; justify-content:space-between; align-items:center; background:#FFFDF6; border:1px solid #D8BC7A; border-radius:10px; padding:10px 12px; margin-bottom:8px;">
                                <div>
                                    <div style="font-size:13px; font-weight:700; color:#173F2D;">${r.container_type} (${r.reference_code})</div>
                                    <div style="font-size:11.5px; color:#4A5D4F;">Deposit Paid: ₹${Number(r.deposit_amount_paid).toFixed(2)} &rarr; Reward: ₹${Number(r.eligible_reward_amount).toFixed(2)}</div>
                                </div>
                                <button type="button" onclick="claimDepositNow(${r.id})" class="btn btn-gold btn-sm">Claim ₹${Number(r.eligible_reward_amount).toFixed(0)}</button>
                            </div>
                        `).join("")
                    }
                </div>

                <div style="background:#FAF5E6; border:1px solid rgba(201,157,61,0.45); border-radius:16px; padding:18px;">
                    <h3 style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:18px; color:#173F2D; margin-bottom:10px;">7. Redeem Loyalty Points</h3>
                    <p style="font-size:12.5px; color:#4A5D4F; margin-bottom:10px;">Convert available loyalty points into THULIRVA Wallet credit (or redeem directly at checkout).</p>
                    <div style="display:flex; gap:8px;">
                        <input type="number" id="redeemPointsInput" min="1" max="${l.available_points || 0}" placeholder="Enter points" style="flex:1; padding:9px 12px; border:1.5px solid #C8DBBF; border-radius:10px; background:#fff;">
                        <button type="button" onclick="redeemPointsToWallet()" class="btn btn-primary btn-sm">Redeem to Wallet</button>
                    </div>
                    <div id="redeemPointsFeedback" style="font-size:12px; margin-top:8px; color:#173F2D;"></div>
                </div>
            </div>

            <!-- 8. Transaction History -->
            <div style="background:#FFFDF6; border:1px solid #DDE8D5; border-radius:16px; padding:18px; margin-bottom:22px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                    <h3 style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:18px; color:#173F2D;">8. Transaction History</h3>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-sm btn-primary" onclick="renderRewardsLedger('wallet')">Wallet (${(w.transactions || []).length})</button>
                        <button type="button" class="btn btn-sm btn-outline" onclick="renderRewardsLedger('loyalty')">Loyalty (${(l.transactions || []).length})</button>
                        <button type="button" class="btn btn-sm btn-outline" onclick="renderRewardsLedger('cashback')">Cashback (${(c.transactions || []).length})</button>
                        <button type="button" class="btn btn-sm btn-outline" onclick="renderRewardsLedger('deposits')">Deposits (${(dep.records || []).length})</button>
                    </div>
                </div>
                <div id="rewardsLedgerTable"></div>
            </div>

            <!-- 9. Rewards Information -->
            <div style="background:#FAF5E6; border:1px solid rgba(201,157,61,0.4); border-radius:16px; padding:18px;">
                <h3 style="font-family:'Manrope', 'Noto Sans Tamil', sans-serif; font-size:18px; color:#173F2D; margin-bottom:8px;">9. Rewards Information</h3>
                <ul style="font-size:13px; color:#3D4F32; line-height:1.7; padding-left:18px; list-style:disc;">
                    <li><strong>Loyalty Points:</strong> ${cfgs.loyalty?.is_enabled && cfgs.loyalty?.earn_rate_points > 0 ? `Earn ${cfgs.loyalty.earn_rate_points} pts per ₹${cfgs.loyalty.earn_per_amount} (Min order ₹${cfgs.loyalty.min_order_amount}, 1 pt = ₹${cfgs.loyalty.redemption_value_per_point}).` : "Currently inactive (0 pts/order until enabled by admin)."}</li>
                    <li><strong>Cashback:</strong> ${cfgs.cashback?.is_enabled ? `${cfgs.cashback.mode === "fixed" ? `₹${cfgs.cashback.fixed_cashback_amount} fixed` : `${cfgs.cashback.cashback_percentage}%`} cashback (Min purchase ₹${cfgs.cashback.min_purchase_amount}).` : "Currently inactive."}</li>
                    <li><strong>Bottle Deposit Rewards:</strong> ${cfgs.deposit?.is_enabled ? `Active for eligible milk bottles/cans (Default reward ₹${cfgs.deposit.default_reward_amount}).` : "Currently inactive."}</li>
                </ul>
            </div>
        `;

        window.renderRewardsLedger("wallet");
    }

    window.renderRewardsLedger = function (kind) {
        const el = document.getElementById("rewardsLedgerTable");
        if (!el || !currentSummary) return;

        let rows = [];
        if (kind === "wallet") rows = currentSummary.wallet?.transactions || [];
        else if (kind === "loyalty") rows = currentSummary.loyalty?.transactions || [];
        else if (kind === "cashback") rows = currentSummary.cashback?.transactions || [];
        else if (kind === "deposits") rows = currentSummary.deposits?.records || [];

        if (!rows.length) {
            el.innerHTML = `<p style="font-size:13px; color:#627054; padding:10px 0;">No ${kind} transactions yet.</p>`;
            return;
        }

        el.innerHTML = rows.slice(0, 20).map(r => {
            const title = r.description || r.container_type || r.type || "Transaction";
            const dt = r.created_at ? new Date(r.created_at).toLocaleString("en-IN") : "";
            const ref = r.txn_ref || r.reference_code || r.order_id || "";
            const amtHtml = kind === "loyalty"
                ? `<strong style="color:${r.points >= 0 ? "#173F2D" : "#B42318"};">${r.points >= 0 ? "+" : ""}${r.points} pts</strong>`
                : kind === "deposits"
                    ? `<strong style="color:#173F2D;">₹${Number(r.eligible_reward_amount || 0).toFixed(2)} (${r.status})</strong>`
                    : `<strong style="color:${r.type === "debit" ? "#B42318" : "#173F2D"};">${r.type === "debit" ? "-" : "+"}₹${Number(r.amount || 0).toFixed(2)}</strong>`;

            return `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #EDF4E7; gap:10px;">
                    <div>
                        <div style="font-size:13px; font-weight:600; color:#1E2A18;">${title}</div>
                        <div style="font-size:11px; color:#627054;">${ref ? `${ref} • ` : ""}${dt}</div>
                    </div>
                    <div style="text-align:right;">${amtHtml}</div>
                </div>
            `;
        }).join("");
    };

    window.claimDepositNow = async function (depositId) {
        try {
            const res = await fetch(`${getApiBase()}/rewards/deposits/${depositId}/claim`, {
                method: "POST",
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message || "Claim failed");
            if (typeof showToast === "function") showToast("✓ Deposit reward credited to your wallet!");
            currentSummary = data;
            renderRewardsDashboard(data);
        } catch (err) {
            alert(friendlyRewardsError(err, "Unable to claim deposit reward right now."));
        }
    };

    window.claimCashbackNow = async function () {
        try {
            const res = await fetch(`${getApiBase()}/rewards/cashback/claim`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({})
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message || "Cashback claim failed");
            if (typeof showToast === "function") showToast("✓ Cashback credited to your wallet!");
            currentSummary = data;
            renderRewardsDashboard(data);
        } catch (err) {
            alert(friendlyRewardsError(err, "Unable to claim cashback right now."));
        }
    };

    window.redeemPointsToWallet = async function () {
        const input = document.getElementById("redeemPointsInput");
        const fb = document.getElementById("redeemPointsFeedback");
        const pts = parseInt(input?.value || "0", 10);
        if (!pts || pts <= 0) {
            if (fb) fb.textContent = "Please enter valid points to redeem.";
            return;
        }
        try {
            const res = await fetch(`${getApiBase()}/rewards/loyalty/redeem`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ points: pts })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message || "Redeem failed");
            if (typeof showToast === "function") showToast(`✓ Redeemed ${pts} points to your wallet!`);
            currentSummary = data;
            renderRewardsDashboard(data);
        } catch (err) {
            if (fb) fb.textContent = friendlyRewardsError(err, "Unable to redeem loyalty points right now.");
        }
    };
})();

