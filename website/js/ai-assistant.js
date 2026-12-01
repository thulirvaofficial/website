(function () {
    const API_BASE = window.THULIRVA_API_BASE || "https://thulirva.com/api";
    const SESSION_KEY = "thulirva_ai_session_id";

    function getSessionId() {
        let sid = sessionStorage.getItem(SESSION_KEY);
        if (!sid) {
            sid = "web_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
            sessionStorage.setItem(SESSION_KEY, sid);
        }
        return sid;
    }

    function getAuthToken() {
        return localStorage.getItem("thulirva_token") || "";
    }

    function initMobileBottomNav() {
        if (document.querySelector(".mobile-bottom-nav")) return;
        const inPages = window.location.pathname.includes("/pages/");
        const p = (path) => (inPages ? path : "pages/" + path);
        const homeHref = inPages ? "../index.html" : "index.html";
        const path = window.location.pathname;

        const nav = document.createElement("nav");
        nav.className = "mobile-bottom-nav";
        nav.innerHTML = `
            <a href="${homeHref}" class="${path.endsWith("index.html") || path === "/" ? "active" : ""}">
                <span>🏠</span><span>Home</span>
            </a>
            <a href="${p("shop.html")}" class="${path.includes("shop.html") ? "active" : ""}">
                <span>🛒</span><span>Shop</span>
            </a>
            <a href="${p("subscriptions.html")}" class="${path.includes("subscriptions.html") ? "active" : ""}">
                <span>🥛</span><span>Milk Sub</span>
            </a>
            <a href="${p("account.html")}" class="${path.includes("account.html") ? "active" : ""}">
                <span>🎁</span><span>Rewards</span>
            </a>
            <a href="${p("cart.html")}" class="${path.includes("cart.html") ? "active" : ""}">
                <span>🛍️</span><span>Cart</span>
            </a>
        `;
        document.body.appendChild(nav);
    }

    async function initAiAssistant() {
        if (document.getElementById("thulirvaAiFab")) return;

        let config = {
            is_enabled: true,
            assistant_name: "Thulirva Care AI",
            welcome_message: "Vanakkam! Ask me about milk volumes, vegetable weights, prices, your orders, loyalty points, or curd pot deposits.",
            escalation_enabled: true,
            suggested_questions: [
                "What are today's milk volumes & prices?",
                "What vegetable weights do you offer?",
                "Check my order status",
                "How do curd pot deposits work?",
                "Check my loyalty points & rewards"
            ]
        };

        try {
            const res = await fetch(`${API_BASE}/ai/config`);
            const data = await res.json();
            if (data.success && data.config) config = data.config;
        } catch (_) {}

        if (config.is_enabled === false) return;

        const fab = document.createElement("button");
        fab.id = "thulirvaAiFab";
        fab.className = "thulirva-ai-fab";
        fab.innerHTML = `<span>🌿</span><span>Ask Thulirva AI</span>`;

        const drawer = document.createElement("div");
        drawer.id = "thulirvaAiDrawer";
        drawer.className = "thulirva-ai-drawer";
        drawer.innerHTML = `
            <div class="ai-header">
                <div>
                    <div style="font-weight:800; font-size:15px;">🌿 ${config.assistant_name || "Thulirva Care AI"}</div>
                    <div style="font-size:11px; opacity:0.85;">Live catalogue, orders, loyalty &amp; pot support</div>
                </div>
                <button id="aiCloseBtn" style="background:rgba(255,255,255,0.16); color:#fff; border:none; width:32px; height:32px; border-radius:50%; cursor:pointer; font-size:16px;">✕</button>
            </div>
            <div class="ai-messages" id="aiMessages"></div>
            <div class="ai-suggestions" id="aiSuggestions"></div>
            <div id="aiEscalateBar" style="display:none; padding:8px 14px; background:#FFF8E6; border-top:1px solid #E6B943; justify-content:space-between; align-items:center; gap:8px;">
                <span style="font-size:12px; color:#7A5400; font-weight:600;">Need a human support agent?</span>
                <button id="aiEscalateBtn" style="background:#1B4332; color:#fff; border:none; border-radius:999px; padding:6px 12px; font-size:12px; font-weight:700; cursor:pointer;">Create Support Ticket</button>
            </div>
            <div class="ai-input-bar">
                <input type="text" id="aiChatInput" placeholder="Ask about prices, orders, rewards...">
                <button id="aiSendBtn" style="background:#1B4332; color:#fff; border:none; border-radius:999px; padding:0 16px; font-weight:700; cursor:pointer;">Send</button>
            </div>
        `;

        document.body.appendChild(fab);
        document.body.appendChild(drawer);

        const msgBox = document.getElementById("aiMessages");
        const sugBox = document.getElementById("aiSuggestions");
        const input = document.getElementById("aiChatInput");
        const sendBtn = document.getElementById("aiSendBtn");
        const escalateBar = document.getElementById("aiEscalateBar");
        const escalateBtn = document.getElementById("aiEscalateBtn");

        function appendMsg(role, text) {
            const div = document.createElement("div");
            div.className = `ai-msg ${role === "user" ? "user" : "bot"}`;
            div.innerHTML = String(text || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\n/g, "<br>");
            msgBox.appendChild(div);
            msgBox.scrollTop = msgBox.scrollHeight;
        }

        appendMsg("bot", config.welcome_message);

        const suggestions = Array.isArray(config.suggested_questions) ? config.suggested_questions : [];
        suggestions.slice(0, 5).forEach((q) => {
            const btn = document.createElement("button");
            btn.className = "ai-chip";
            btn.textContent = q;
            btn.addEventListener("click", () => sendMessage(q));
            sugBox.appendChild(btn);
        });

        async function sendMessage(text) {
            const msg = String(text || input.value).trim();
            if (!msg) return;
            input.value = "";
            appendMsg("user", msg);

            const typing = document.createElement("div");
            typing.className = "ai-msg bot";
            typing.textContent = "Checking live THULIRVA records...";
            msgBox.appendChild(typing);
            msgBox.scrollTop = msgBox.scrollHeight;

            try {
                const headers = { "Content-Type": "application/json" };
                const token = getAuthToken();
                if (token) headers["Authorization"] = `Bearer ${token}`;

                const res = await fetch(`${API_BASE}/ai/chat`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ session_id: getSessionId(), message: msg })
                });
                const data = await res.json();
                typing.remove();
                appendMsg("bot", data.reply || "Sorry, I couldn't process that right now.");
                if (data.offerEscalation && config.escalation_enabled !== false) {
                    escalateBar.style.display = "flex";
                }
            } catch (_) {
                typing.remove();
                appendMsg("bot", "Connection error. You can try again or create a support ticket.");
                escalateBar.style.display = "flex";
            }
        }

        fab.addEventListener("click", () => drawer.classList.add("open"));
        document.getElementById("aiCloseBtn").addEventListener("click", () => drawer.classList.remove("open"));
        sendBtn.addEventListener("click", () => sendMessage());
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") sendMessage();
        });

        escalateBtn.addEventListener("click", async () => {
            const token = getAuthToken();
            if (!token) {
                appendMsg("bot", "Please log in to your THULIRVA account to create a support ticket.");
                return;
            }
            const desc = prompt("Briefly describe your issue for our support team:", "Need assistance with my order/account");
            if (!desc) return;
            try {
                const res = await fetch(`${API_BASE}/ai/escalate`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        session_id: getSessionId(),
                        subject: "Customer Support Request",
                        description: desc
                    })
                });
                const data = await res.json();
                if (data.success && data.ticket) {
                    appendMsg("bot", `Support Ticket **${data.ticket.ticket_number}** created! Our team will reply shortly and you can track it in Account > Support Tickets.`);
                    escalateBar.style.display = "none";
                } else {
                    appendMsg("bot", data.message || "Could not create ticket.");
                }
            } catch (_) {
                appendMsg("bot", "Failed to create support ticket. Please try again.");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initMobileBottomNav();
        initAiAssistant();
    });
})();
