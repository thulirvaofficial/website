/**
 * THULIRVA Bilingual AI Customer Support Assistant (English & Tamil)
 * Connects to /api/ai/config, /api/ai/chat, /api/ai/escalate
 */
(function () {
    if (window._thulirvaAiInit) return;
    window._thulirvaAiInit = true;

    let aiLang = "en";
    let aiSessionId = localStorage.getItem("thulirva_ai_session") || null;
    let aiConfig = null;

    function getApiBase() {
        if (window.THULIRVA_API_BASE) return window.THULIRVA_API_BASE;
        const host = window.location.hostname;
        if (host === "localhost" || host === "127.0.0.1") {
            return `${window.location.protocol}//${host}:5500/api`;
        }
        return `${window.location.origin}/api`;
    }

    function getAuthHeaders() {
        const token = localStorage.getItem("thulirva_token") || localStorage.getItem("token") || "";
        const h = { "Content-Type": "application/json" };
        if (token) h["Authorization"] = `Bearer ${token}`;
        return h;
    }

    async function initAiWidget() {
        if (document.body.classList.contains("is-admin-page")) return;
        if (document.getElementById("thulirvaAiFab")) return;

        try {
            const res = await fetch(`${getApiBase()}/ai/config`);
            if (res.ok) {
                const data = await res.json();
                aiConfig = data.config || null;
            }
        } catch (_) {}

        const fab = document.createElement("button");
        fab.id = "thulirvaAiFab";
        fab.className = "ai-floating-btn";
        fab.type = "button";
        fab.setAttribute("aria-label", "Open THULIRVA AI Support");
        fab.innerHTML = `<span>🌿</span> <span>AI Help</span>`;
        fab.onclick = toggleAiDrawer;
        document.body.appendChild(fab);

        const panel = document.createElement("div");
        panel.id = "thulirvaAiPanel";
        panel.className = "ai-chat-panel";
        panel.innerHTML = `
            <div class="ai-chat-header">
                <div>
                    <div class="ai-chat-title">🌿 THULIRVA AI Support</div>
                    <div class="ai-chat-sub" id="aiSubLabel">English &amp; தமிழ் • Live Store Data</div>
                </div>
                <div class="ai-header-controls">
                    <button type="button" class="ai-lang-btn" id="aiLangToggle" title="Switch Language">தமிழ் / EN</button>
                    <button type="button" class="ai-close-btn" id="aiCloseBtn" aria-label="Close">✕</button>
                </div>
            </div>
            <div class="ai-chat-messages" id="aiChatMessages"></div>
            <div class="ai-quick-chips" id="aiQuickChips"></div>
            <div class="ai-escalate-bar">
                <button type="button" class="ai-escalate-btn" id="aiEscalateBtn">🎧 Connect to Human Support</button>
            </div>
            <form class="ai-chat-input-row" id="aiChatForm">
                <input type="text" id="aiChatInput" placeholder="Ask about milk price, orders, wallet, delivery..." autocomplete="off" />
                <button type="submit" id="aiSendBtn">Send</button>
            </form>
        `;
        document.body.appendChild(panel);

        document.getElementById("aiCloseBtn").onclick = toggleAiDrawer;
        document.getElementById("aiLangToggle").onclick = switchAiLang;
        document.getElementById("aiEscalateBtn").onclick = escalateToHuman;
        document.getElementById("aiChatForm").onsubmit = onSubmitChat;

        renderWelcomeAndChips();
    }

    function renderWelcomeAndChips() {
        const msgBox = document.getElementById("aiChatMessages");
        const chipsBox = document.getElementById("aiQuickChips");
        if (!msgBox || !chipsBox) return;

        if (msgBox.children.length === 0) {
            const welcome = aiLang === "ta"
                ? (aiConfig?.welcome_message_ta || "வணக்கம்! நான் துளிர்வா AI உதவியாளர். பால், நெய், விலைகள், டெலிவரி, ஆர்டர்கள் மற்றும் வாலட் பற்றி கேளுங்கள்.")
                : (aiConfig?.welcome_message_en || "Vanakkam! I am THULIRVA AI Assistant. Ask me about product prices, delivery areas, order status, wallet, or loyalty points.");
            appendMessage("assistant", welcome);
        }

        const chips = aiLang === "ta"
            ? ["பால் விலை என்ன?", "என் ஆர்டர் நிலை", "வாலட் & புள்ளிகள்", "டெலிவரி பகுதிகள்", "சந்தா திட்டங்கள்"]
            : ["Milk & Ghee Prices", "Check Order Status", "Wallet & Loyalty Points", "Delivery Areas", "Subscription Plans"];

        chipsBox.innerHTML = chips.map(c => `<button type="button" class="ai-chip">${c}</button>`).join("");
        chipsBox.querySelectorAll(".ai-chip").forEach(btn => {
            btn.onclick = () => sendChatMessage(btn.textContent);
        });

        const input = document.getElementById("aiChatInput");
        if (input) {
            input.placeholder = aiLang === "ta"
                ? "பால் விலை, ஆர்டர், வாலட் பற்றி கேளுங்கள்..."
                : "Ask about milk price, orders, wallet, delivery...";
        }
    }

    function switchAiLang() {
        aiLang = aiLang === "en" ? "ta" : "en";
        renderWelcomeAndChips();
    }

    function toggleAiDrawer() {
        const panel = document.getElementById("thulirvaAiPanel");
        if (!panel) return;
        panel.classList.toggle("active");
    }

    window.openThulirvaAiChat = function () {
        if (!document.getElementById("thulirvaAiPanel")) initAiWidget();
        const panel = document.getElementById("thulirvaAiPanel");
        if (panel) panel.classList.add("active");
    };

    function appendMessage(role, text) {
        const msgBox = document.getElementById("aiChatMessages");
        if (!msgBox) return;
        const div = document.createElement("div");
        div.className = `ai-msg ai-msg-${role}`;
        div.textContent = text;
        msgBox.appendChild(div);
        msgBox.scrollTop = msgBox.scrollHeight;
    }

    async function sendChatMessage(text) {
        const clean = (text || "").trim();
        if (!clean) return;
        appendMessage("user", clean);

        try {
            const res = await fetch(`${getApiBase()}/ai/chat`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    message: clean,
                    language: aiLang,
                    session_id: aiSessionId
                })
            });
            const data = await res.json();
            if (data.session_id) {
                aiSessionId = data.session_id;
                localStorage.setItem("thulirva_ai_session", aiSessionId);
            }
            appendMessage("assistant", data.reply || "Sorry, I could not process that request.");
        } catch (err) {
            appendMessage("assistant", aiLang === "ta"
                ? "சர்வருடன் இணைக்க முடியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்."
                : "Unable to reach THULIRVA support server right now. Please try again.");
        }
    }

    async function onSubmitChat(e) {
        e.preventDefault();
        const input = document.getElementById("aiChatInput");
        if (!input) return;
        const val = input.value;
        input.value = "";
        await sendChatMessage(val);
    }

    async function escalateToHuman() {
        try {
            const res = await fetch(`${getApiBase()}/ai/escalate`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    session_id: aiSessionId,
                    language: aiLang,
                    subject: "Customer requested human support",
                    message: "Escalated from THULIRVA Website AI Assistant"
                })
            });
            const data = await res.json();
            appendMessage("assistant", data.message || `Ticket ${data.ticket_id} created. Call ${data.human_support?.phone || "+91 93606 71533"}.`);
        } catch (_) {
            appendMessage("assistant", "Call THULIRVA Support at +91 93606 71533 or email support@thulirva.com.");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAiWidget);
    } else {
        initAiWidget();
    }
})();

