const TelegramBot = require('node-telegram-bot-api');
const baileys = require("@whiskeysockets/baileys");
const makeWASocket = baileys.default?.default || baileys.default || baileys.makeWASocket;
const {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    Browsers
} = baileys;

const P = require("pino");
const fs = require("fs");
const path = require("path");
const readline = require("readline");

// ================= كود الحماية من التدمير ================= //
process.on("uncaughtException", () => {});
process.on("unhandledRejection", () => {});

// ================= توكن التلجرام ================= //
const TELEGRAM_TOKEN = "8741531941:AAEIlEh4TkFfISWcvGsnuB5JugBijkQj2xg"; 
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

// ================= هوية البوت والزخرفة الفخمة المعتمدة ================= //
const BOT_NAME = "🍷𝑶𝑹͜❦͜𝑬𝑵 🍷";
const LINE = "❐═━━━═╊⊰🍷⊱╉═━━━═❐";
const SUB_LINE = "⊱╉═━━━═";
const FOOTER = "«🍷 𝑶𝑹͜❦͜𝑬𝑵»";

const activeSockets = new Map(); 
const userStates = new Map(); 
const SESSIONS_DIR = path.join(__dirname, "sessions");

if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR);

function formatTgMsg(title, detailsArray) {
    const lines = Array.isArray(detailsArray) ? detailsArray.join("\n") : detailsArray;
    return `«${BOT_NAME}\n${LINE}\n『 ${title} 』\n${LINE}\n${lines}\n${LINE}\n${FOOTER}»`;
}

// القوائم بالزخرفة المعتمدة حرفياً
const MENUS = {
    main:
`«🍷𝑶𝑹͜❦͜𝑬𝑵 🍷
❐═━━━═╊⊰🍷⊱╉═━━━═❐
❐  "『 🔒 أوامـر الـحـمـايـة』"
⊱╉═━━━═
❐ "『 👑 أوامـر الـمـالـك 』"
⊱╉═━━━═
❐ "『 🔇 أوامـر الـكـتـم 』"
⊱╉═━━━═
❐ "『 📜 عـام 』"»

❐═━━━═╊⊰🍷⊱╉═━━━═❐

> 🍷 𝑶𝑹͜❦͜𝑬𝑵»»`,

    protection:
`«🍷𝑶𝑹͜❦͜𝑬𝑵 🍷
❐═━━━═╊⊰🍷⊱╉═━━━═❐
『 🔒 أوامـر الـحـمـايـة 』
╭┈⊰ 🍷 ⊱┈╮
┇ .حماية تشغيل
┇ .مشدد تشغيل
┇ .مشدد ايقاف
┇ .منع الاسبام
┇ .ايقاف الاسبام
┇ .كشف
┇ .كشف الغاء
╰┈⊰ 🍷 ⊱┈╯
❐═━━━═╊⊰🍷⊱╉═━━━═❐
> 🍷 𝑶𝑹͜❦͜𝑬𝑵»`,

    owner:
`«🍷𝑶𝑹͜❦͜𝑬𝑵 🍷
❐═━━━═╊⊰🍷⊱╉═━━━═❐
『 👑 أوامـر الـمـالـك 』
╭┈⊰ 🍷 ⊱┈╮
┇ .المالك تشغيل
┇ .المالك الغاء
┇ .معلومات
┇ .السجل
┇ .النخبه
╰┈⊰ 🍷 ⊱┈╯
❐═━━━═╊⊰🍷⊱╉═━━━═❐
«🍷 𝑶𝑹͜❦͜𝑬𝑵»`,

    mute:
`«🍷𝑶𝑹͜❦͜𝑬𝑵 🍷
❐═━━━═╊⊰🍷⊱╉═━━━═❐
『 🔇 أوامـر الـكـتـم 』
╭┈⊰ 🍷 ⊱┈╮
┇ .كتم
┇ .يكفي
╰┈⊰ 🍷 ⊱┈╯
❐═━━━═╊⊰🍷⊱╉═━━━═❐
«🍷 𝑶𝑹͜❦͜𝑬𝑵»`,

    public:
`«🍷𝑶𝑹͜❦͜𝑬𝑵 🍷
❐═━━━═╊⊰🍷⊱╉═━━━═❐
『 📜 أوامـر عـام 』
╭┈⊰ 🍷 ⊱┈╮
┇ .بنعال
┇ .إنذار
┇ .رحمه 1
┇ .سحب
┇ .رفع
┇ .قفل
┇ .فتح
┇ .قبول 2
┇ .قبول الكل
╰┈⊰ 🍷 ⊱┈╯
❐═━━━═╊⊰🍷⊱╉═━━━═❐
> 🍷 𝑶𝑹͜❦͜𝑬𝑵»`
};

// ================= واجهة التلجرام ================= //
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const text = formatTgMsg("أهلاً بك في بوت أورين", [
        "👋 مرحباً بك في نظام الحماية الجماعي.",
        "🔗 يمكنك ربط رقم واتساب الخاص بك الآن للحصول على حماية كاملة لمجموعاتك.",
        "⚡ اضغط على الزر أدناه للبدء:"
    ]);
    bot.sendMessage(chatId, text, {
        reply_markup: { inline_keyboard: [[{ text: "🔗 ربط حساب الواتساب 🔗", callback_data: "link_whatsapp" }]] }
    });
});

bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    if (query.data === 'link_whatsapp') {
        userStates.set(chatId, 'awaiting_phone');
        bot.sendMessage(chatId, formatTgMsg("خطوة الربط الأولى", [
            "📱 يرجى إرسال رقم هاتفك مع رمز الدولة (بدون علامة + أو أصفار).",
            "مثال: 967771234567"
        ]));
    }
});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    if (!text || text.startsWith('/')) return;
    if (userStates.get(chatId) === 'awaiting_phone') {
        const phone = text.replace(/[^0-9]/g, '');
        if (phone.length < 8) return bot.sendMessage(chatId, "❌ رقم غير صالح. يرجى إرسال الرقم مع رمز الدولة.");
        userStates.delete(chatId);
        if (activeSockets.has(phone)) return bot.sendMessage(chatId, "⚠️ هذا الرقم مرتبط بالفعل بالبوت ويعمل حالياً.");
        bot.sendMessage(chatId, formatTgMsg("جاري التجهيز...", ["⏳ يرجى الانتظار قليلاً، يتم الآن تجهيز جلسة الواتساب الخاصة بك."]));
        startWhatsAppInstance(phone, chatId);
    }
});

// ================= تشغيل جلسة واتساب ================= //
async function startWhatsAppInstance(phone, tgChatId) {
    const sessionPath = path.join(SESSIONS_DIR, phone);
    if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
    const logger = P({ level: "silent" });
    const sock = makeWASocket({
        auth: state, logger, printQRInTerminal: false,
        browser: Browsers?.ubuntu ? Browsers.ubuntu("Chrome") : ["Ubuntu", "Chrome", "20.0.04"],
        syncFullHistory: false, markOnlineOnConnect: false, connectTimeoutMs: 60000, defaultQueryTimeoutMs: 60000
    });

    activeSockets.set(phone, sock);
    sock.ev.on("creds.update", saveCreds);

    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(phone);
                const formattedCode = code?.match(/.{1,4}/g)?.join("-") || code;
                bot.sendMessage(tgChatId, formatTgMsg("رمز الاقتران الخاص بك", [
                    `🔑 الرمز هو: *${formattedCode}*`,
                    `📌 افتح واتساب > الأجهزة المرتبطة > ربط جهاز > الربط برقم الهاتف.`,
                    `⌨️ أدخل هذا الرمز هناك.`
                ]), { parse_mode: 'Markdown' });
            } catch (e) {
                bot.sendMessage(tgChatId, `❌ حدث خطأ أثناء طلب الرمز: ${e.message}`);
                activeSockets.delete(phone);
            }
        }, 3000);
    }

    sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
        if (connection === "close") {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) setTimeout(() => startWhatsAppInstance(phone, tgChatId), 5000);
            else { activeSockets.delete(phone); bot.sendMessage(tgChatId, "❌ تم تسجيل الخروج من هذا الرقم وإيقاف الجلسة."); }
        }
        if (connection === "open") {
            bot.sendMessage(tgChatId, formatTgMsg("تم الربط بنجاح ✅", [
                `✅ البوت الآن متصل برقمك ويعمل بكفاءة.`,
                `🛡️ يمكنك استخدام أوامر الحماية في مجموعاتك الآن.`,
                `💡 اكتب .اوامر في المجموعة لعرض القائمة.`
            ]));
        }
    });

    // ================= إدارة قاعدة البيانات (معزولة لكل مستخدم) ================= //
    const dataFile = `./oren_data_${phone}.json`;
    const groupCache = new Map();
    const kickLocks = new Set();
    const strictTimers = new Map();
    const processedMsgIds = new Set();
    const recentJoinLocks = new Map();
    const logSessions = new Map();
    const spamTracker = new Map();
    const spamWarnLocks = new Set();
    const stickerTracker = new Map();
    const suspectedBotAlerts = new Set();

    function loadData() {
        try {
            if (!fs.existsSync(dataFile)) {
                const init = { ownerMode: true, elite: [], groups: {} };
                fs.writeFileSync(dataFile, JSON.stringify(init, null, 2));
                return init;
            }
            const parsed = JSON.parse(fs.readFileSync(dataFile, "utf8"));
            if (!parsed || typeof parsed !== "object") return { ownerMode: true, elite: [], groups: {} };
            if (typeof parsed.ownerMode !== "boolean") parsed.ownerMode = true;
            if (!Array.isArray(parsed.elite)) parsed.elite = [];
            if (!parsed.groups || typeof parsed.groups !== "object") parsed.groups = {};
            return parsed;
        } catch { return { ownerMode: true, elite: [], groups: {} }; }
    }

    let botData = loadData();
    function saveData() { try { fs.writeFileSync(dataFile, JSON.stringify(botData, null, 2)); } catch {} }

    function getGroupSettings(jid) {
        if (!botData.groups[jid]) {
            botData.groups[jid] = { name: "", protection: false, strict: false, antiSpam: false, botDetect: false, muted: [], warnings: {}, logs: [] };
            saveData();
        }
        const g = botData.groups[jid];
        if (typeof g.protection !== "boolean") g.protection = false;
        if (typeof g.strict !== "boolean") g.strict = false;
        if (typeof g.antiSpam !== "boolean") g.antiSpam = false;
        if (typeof g.botDetect !== "boolean") g.botDetect = false;
        if (!Array.isArray(g.muted)) g.muted = [];
        if (!g.warnings || typeof g.warnings !== "object") g.warnings = {};
        if (!Array.isArray(g.logs)) g.logs = [];
        return g;
    }

    function formatTimestamp(ts = Date.now()) {
        const d = new Date(ts);
        const pad = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function addGroupLog(groupId, text, gName = "") {
        if (!groupId || !groupId.endsWith("@g.us")) return;
        const s = getGroupSettings(groupId);
        if (gName) s.name = gName;
        const now = Date.now();
        s.logs.push({ timestamp: now, timeStr: formatTimestamp(now), event: text });
        if (s.logs.length > 300) s.logs = s.logs.slice(-300);
        saveData();
    }

    function extractJid(item) {
        if (!item) return "";
        if (typeof item === "string") return item;
        return item.id || item.jid || item.phoneNumber || item.lid || "";
    }

    function cleanNumber(id) { return extractJid(id).split("@")[0].split(":")[0].replace(/[^0-9]/g, ""); }
    function cleanKey(id) { return extractJid(id).split("@")[0].split(":")[0].trim(); }
    function toEnglishDigits(str) { return (str || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)); }
    function normalizeCommandText(raw) { let t = toEnglishDigits(raw || "").trim(); if (!t.startsWith(".")) return ""; return t.slice(1).trim().replace(/\s+/g, " ").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه"); }

    function extractText(m) {
        if (!m) return "";
        const c = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message || m;
        return (c.conversation || c.extendedTextMessage?.text || c.imageMessage?.caption || c.videoMessage?.caption || c.documentMessage?.caption || "").trim();
    }

    function extractContext(m) {
        if (!m) return null;
        const c = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m;
        return c.extendedTextMessage?.contextInfo || c.imageMessage?.contextInfo || c.videoMessage?.contextInfo || c.documentMessage?.contextInfo || null;
    }

    async function getGroupMeta(jid, force = false) {
        if (!force && groupCache.has(jid)) return groupCache.get(jid);
        try {
            const meta = await sock.groupMetadata(jid);
            if (meta) {
                groupCache.set(jid, meta);
                setTimeout(() => groupCache.delete(jid), 60000);
                if (meta.subject) {
                    const s = getGroupSettings(jid);
                    if (s.name !== meta.subject) { s.name = meta.subject; saveData(); }
                }
            }
            return meta;
        } catch { return groupCache.get(jid) || null; }
    }

    function findParticipant(meta, targetJid) {
        if (!meta?.participants || !targetJid) return null;
        const str = extractJid(targetJid);
        const key = cleanKey(str);
        const num = cleanNumber(str);
        return meta.participants.find((p) => {
            const pId = extractJid(p.id);
            const pLid = extractJid(p.lid);
            return pId === str || pLid === str || (key && (cleanKey(pId) === key || cleanKey(pLid) === key)) || (num && (cleanNumber(pId) === num || cleanNumber(pLid) === num));
        }) || null;
    }

    function getUnifiedKey(meta, targetJid) { const p = findParticipant(meta, targetJid); return p ? (cleanNumber(p.phoneNumber || p.id) || cleanKey(p.id || p.lid)) : (cleanNumber(targetJid) || cleanKey(targetJid)); }
    function getActionableJid(meta, targetJid) { const p = findParticipant(meta, targetJid); return p?.id ? extractJid(p.id) : extractJid(targetJid); }
    function isMemberAdmin(meta, jid) { const p = findParticipant(meta, jid); return p?.admin === "admin" || p?.admin === "superadmin"; }
    function isBotAdmin(meta) { if (!sock?.user || !meta) return false; return isMemberAdmin(meta, sock.user.id) || (sock.user.lid && isMemberAdmin(meta, sock.user.lid)); }
    
    function isPrimaryOwner(msg, sender) {
        if (msg?.key?.fromMe === true) return true;
        const senderNum = cleanNumber(sender);
        if (phone && senderNum && (phone === senderNum || senderNum.endsWith(phone))) return true;
        if (!sock?.user || !sender) return false;
        const botNum = cleanNumber(sock.user.id);
        const botLid = sock.user.lid ? cleanKey(sock.user.lid) : "";
        const senderKey = cleanKey(sender);
        return (botNum && senderNum && botNum === senderNum) || (botLid && senderKey && botLid === senderKey);
    }

    function isOwnerOrElite(msg, sender) {
        if (isPrimaryOwner(msg, sender)) return true;
        const senderNum = cleanNumber(sender);
        const senderKey = cleanKey(sender);
        if (!Array.isArray(botData.elite)) botData.elite = [];
        return botData.elite.some((el) => el === senderNum || el === senderKey);
    }

    function resolveTarget(ctx, raw, meta) {
        if (ctx?.mentionedJid?.length > 0) return ctx.mentionedJid[0];
        if (ctx?.participant) return ctx.participant;
        const m = toEnglishDigits(raw).match(/@([0-9]{7,15})/);
        if (m && m[1]) {
            const found = findParticipant(meta, `${m[1]}@s.whatsapp.net`);
            return found ? extractJid(found.id) : `${m[1]}@s.whatsapp.net`;
        }
        return null;
    }

    function extractInvite(text) {
        const m = (text || "").match(/chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9_-]{18,26})/i);
        return m ? m[1] : null;
    }

    function isSuspectedBotNumber(num, jid = "") {
        const n = String(num || "").trim().replace(/[^0-9]/g, "");
        if (!n) return false;
        if (n.startsWith("628") && n.length >= 13) return true;
        if (n.startsWith("1") && n.length === 11) {
            const voipPrefixes = [
                "1202", "1206", "1209", "1213", "1218", "1251", "1256", "1302", "1312", "1323",
                "1330", "1347", "1360", "1415", "1424", "1438", "1470", "1484", "1504", "1512",
                "1514", "1587", "1613", "1646", "1706", "1778", "1808", "1825", "1855", "1877", "1888"
            ];
            if (voipPrefixes.some(p => n.startsWith(p))) return true;
        }
        if (n.startsWith("48") && n.length >= 11) return true;
        if ((n.startsWith("371") || n.startsWith("370") || n.startsWith("372")) && n.length >= 11) return true;
        if ((n.startsWith("994") || n.startsWith("992")) && n.length >= 11) return true;
        if (n.length > 14) return true;
        if (typeof jid === "string" && jid.includes(":") && !jid.startsWith(`${n}:0`)) return true;
        return false;
    }

    async function handleNewParticipants(groupId, rawList) {
        if (!groupId?.endsWith("@g.us") || !Array.isArray(rawList) || rawList.length === 0) return;
        const settings = getGroupSettings(groupId);
        try {
            groupCache.delete(groupId);
            const meta = await getGroupMeta(groupId, true);
            const gTitle = meta?.subject || settings.name || "";
            const botNum = cleanNumber(sock.user?.id);
            const botLid = sock.user?.lid ? cleanKey(sock.user.lid) : "";

            for (const raw of rawList) {
                const jid = extractJid(raw);
                if (!jid) continue;
                const mKey = meta ? getUnifiedKey(meta, jid) : cleanKey(jid);
                const mNum = cleanNumber(jid) || mKey;
                if ((botNum && mKey === botNum) || (botLid && cleanKey(jid) === botLid)) continue;

                const lock = `${groupId}:${mKey}`;
                if (Date.now() - (recentJoinLocks.get(lock) || 0) < 8000) continue;
                recentJoinLocks.set(lock, Date.now());

                addGroupLog(groupId, `انضمام عضو جديد: ${mNum}`, gTitle);
                const actJid = getActionableJid(meta, jid);

                if (settings.botDetect && meta && isSuspectedBotNumber(mNum, jid)) {
                    const botAlertKey = `${groupId}:${mKey}`;
                    if (!suspectedBotAlerts.has(botAlertKey)) {
                        suspectedBotAlerts.add(botAlertKey);
                        setTimeout(() => suspectedBotAlerts.delete(botAlertKey), 300000);
                        const admins = (meta.participants || []).filter((p) =>
                            (p.admin === "admin" || p.admin === "superadmin") &&
                            cleanNumber(p.id) !== botNum &&
                            cleanNumber(p.id) !== mNum
                        );
                        if (admins.length > 0) {
                            const randomAdmin = admins[Math.floor(Math.random() * admins.length)];
                            const adminJid = getActionableJid(meta, randomAdmin.id);
                            const adminNum = cleanNumber(randomAdmin.id);
                            const botDetectMsg = formatMsg("🤖 كَـاشِـف الـبُـوتَـات", [
                                `⚠️ اشتباه في حساب بوت آلي أو رقم وهمي!`,
                                `👤 الحساب المشتبه به: @${mNum}`,
                                `👑 المشرف للمتابعة: @${adminNum}`,
                                `📌 تنبيه: تم رصد مؤشرات ترجح أن هذا الحساب قد يعمل كبوت فرعي.`,
                                `يرجى من المشرف التحقق واتخاذ الإجراء المناسب.`
                            ]);
                            await sock.sendMessage(groupId, { text: botDetectMsg, mentions: [actJid, adminJid] }).catch(() => {});
                            addGroupLog(groupId, `كاشف البوتات: اشتباه (${mNum}) وتنبيه (${adminNum})`, gTitle);
                        }
                    }
                }

                if (!settings.strict || !meta) continue;
                if (strictTimers.has(lock)) { clearTimeout(strictTimers.get(lock).timer); strictTimers.delete(lock); }

                const alertText = formatMsg("⚠️ دُخُـول عُـضْـو جَـدِيـد", [
                    `♟️ العُضو: @${mNum}`,
                    `⏳ المهلة: 60 ثانية لإلغاء الطرد.`,
                    `↳ منشن البوت أو رد على هذه الرسالة لإنقاذه!`
                ]);
                const sent = await sock.sendMessage(groupId, { text: alertText, mentions: [actJid] });
                const timer = setTimeout(async () => {
                    const rec = strictTimers.get(lock);
                    if (!rec || rec.cancelled) return;
                    strictTimers.delete(lock);
                    try {
                        if (!getGroupSettings(groupId).strict) return;
                        const fresh = await getGroupMeta(groupId, true);
                        if (!fresh || !isBotAdmin(fresh)) return;
                        const still = findParticipant(fresh, actJid);
                        if (!still || isMemberAdmin(fresh, actJid)) return;
                        const kickJid = extractJid(still.id) || actJid;
                        await sock.groupParticipantsUpdate(groupId, [kickJid], "remove");
                        addGroupLog(groupId, `طرد تلقائي (${mNum}) بعد مهلة`, fresh.subject);
                        await sock.sendMessage(groupId, { text: formatMsg("🛡️ الحِـمَـايَـة المُـشَـدَّدَة", [`👤 العضو: @${mNum}`, `⚡ تم الطرد تلقائيًا.`]), mentions: [kickJid] });
                    } catch (e) {}
                }, 60000);
                strictTimers.set(lock, { groupId, participant: actJid, memberKey: mKey, memberNum: mNum, alertMsgId: sent?.key?.id || "", joinedAt: Date.now(), cancelled: false, timer });
            }
        } catch (e) {}
    }

    async function handleInfoCmd(replyJid, text, isGroup) {
        const invite = extractInvite(text);
        if (!invite && isGroup) {
            const meta = await getGroupMeta(replyJid, true);
            if (!meta) return sock.sendMessage(replyJid, { text: formatMsg("📊 مَـعْـلُـومَـات", [`❌ تعذّر جلب المعلومات.`]) });
            const total = meta.participants?.length || meta.size || 0;
            const admins = meta.participants?.filter((p) => p.admin === "admin" || p.admin === "superadmin").length || 0;
            return sock.sendMessage(replyJid, {
                text: formatMsg("📊 مَـعْـلُـومَـات الـمَـجْـمُـوعَـة", [
                    `🏷️ الاسم: ${meta.subject || "غير معروف"}`, `🆔 المعرف: ${meta.id}`, `👥 عدد الأعضاء: ${total}`,
                    `👑 عدد المشرفين: ${admins}`, `📅 تاريخ الإنشاء: ${meta.creation ? formatTimestamp(meta.creation * 1000) : "غير متاح"}`, `📝 الوصف: ${meta.desc || "لا يوجد"}`
                ])
            });
        }
        if (!invite) return sock.sendMessage(replyJid, { text: formatMsg("📊 مَـعْـلُـومَـات", [`⚠️ يرجى إرسال رابط المجموعة:`, `.معلومات https://chat.whatsapp.com/...`]) });
        try {
            const info = await sock.groupGetInviteInfo(invite);
            let full = null; if (info.id) try { full = await sock.groupMetadata(info.id); } catch {}
            const src = full || info;
            const total = src.size || src.participants?.length || "غير متاح";
            const admins = full ? src.participants?.filter((p) => p.admin === "admin" || p.admin === "superadmin").length : "غير متاح";
            await sock.sendMessage(replyJid, { text: formatMsg("📊 مَـعْـلُـومَـات", [`🏷️ الاسم: ${src.subject}`, `🆔 المعرف: ${src.id}`, `👥 الأعضاء: ${total}`, `👑 المشرفين: ${admins}`, `📅 الإنشاء: ${src.creation ? formatTimestamp(src.creation * 1000) : "غير متاح"}`, `🤖 البوت عضو: ${full ? "نعم" : "لا"}`, `📝 الوصف: ${src.desc || "لا يوجد"}`]) });
        } catch { sock.sendMessage(replyJid, { text: formatMsg("📊 مَـعْـلُـومَـات", [`❌ تعذّر استخراج المعلومات.`]) }); }
    }

    async function handleLogList(chatJid, ownerKey) {
        try {
            const all = Object.keys(botData.groups || {}).filter((id) => id.endsWith("@g.us"));
            if (all.length === 0) return sock.sendMessage(chatJid, { text: formatMsg("📋 سِـجِـلّ", [`⚠️ لا توجد مجموعات مسجلة.`]) });
            const entries = all.map((gId, i) => { const s = getGroupSettings(gId); return { index: i + 1, groupId: gId, name: s.name || `مجموعة (${gId.split("@")[0]})`, count: s.logs?.length || 0 }; });
            logSessions.set(`${ownerKey}:${chatJid}`, { createdAt: Date.now(), groups: entries });
            const lines = entries.map((e) => `*${e.index}* - ${e.name} (${e.count} حدث)`);
            lines.push(SUB_LINE, "📌 أرسل رقم المجموعة (مثال: 1) لعرض سجلها.");
            sock.sendMessage(chatJid, { text: formatMsg("📋 قَـائِـمَـة الـمَـجْـمُـوعَـات", lines) });
        } catch { sock.sendMessage(chatJid, { text: formatMsg("📋 سِـجِـلّ", [`❌ تعذّر تحميل القائمة.`]) }); }
    }

    async function handleLogSelection(chatJid, ownerKey, raw) {
        const session = logSessions.get(`${ownerKey}:${chatJid}`);
        if (!session || Date.now() - session.createdAt > 15 * 60 * 1000) return false;
        const num = parseInt(toEnglishDigits(raw).trim(), 10);
        if (isNaN(num)) return false;
        if (num < 1 || num > session.groups.length) { sock.sendMessage(chatJid, { text: formatMsg("⚠️ خَـطَـأ", [`📌 اختر رقماً بين 1 و ${session.groups.length}.`]) }); return true; }
        const sel = session.groups.find((g) => g.index === num);
        logSessions.delete(`${ownerKey}:${chatJid}`);
        const logs = [...(getGroupSettings(sel.groupId).logs || [])].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        if (logs.length === 0) { sock.sendMessage(chatJid, { text: formatMsg(`📜 سِـجِـلّ: ${sel.name}`, [`📂 لا توجد أحداث.`]) }); return true; }
        const lines = logs.map((l, i) => `${i + 1}. [${l.timeStr || formatTimestamp(l.timestamp)}]\n↳ ${l.event}`);
        const chunks = []; let cur = [], len = 0;
        for (const line of lines) { if (cur.length >= 25 || len + line.length > 2800) { chunks.push(cur); cur = []; len = 0; } cur.push(line); len += line.length + 1; }
        if (cur.length) chunks.push(cur);
        for (let i = 0; i < chunks.length; i++) {
            const title = chunks.length > 1 ? `📜 سِـجِـلّ: ${sel.name} (${i + 1}/${chunks.length})` : `📜 سِـجِـلّ: ${sel.name}`;
            await sock.sendMessage(chatJid, { text: formatMsg(title, chunks[i]) });
        }
        return true;
    }

    function formatMsg(title, detailsArray) {
        const lines = Array.isArray(detailsArray) ? detailsArray.join("\n") : detailsArray;
        return `«${BOT_NAME}\n${LINE}\n『 ${title} 』\n${LINE}\n${lines}\n${LINE}\n${FOOTER}»`;
    }

    sock.ev.on("group-participants.update", async (u) => {
        const { id, participants, action, author } = u;
        if (!id?.endsWith("@g.us")) return;
        groupCache.delete(id);
        if (action === "add" && Array.isArray(participants)) return handleNewParticipants(id, participants);
        try {
            const meta = await getGroupMeta(id, false);
            const gTitle = meta?.subject || "";
            const act = author ? cleanNumber(author) : "";
            for (const raw of participants || []) {
                const p = cleanNumber(raw) || cleanKey(raw);
                if (action === "remove") addGroupLog(id, `مغادرة/إزالة: ${p}${act ? ` (بواسطة ${act})` : ""}`, gTitle);
                else if (action === "promote") addGroupLog(id, `ترقية لمشرف: ${p}${act ? ` (بواسطة ${act})` : ""}`, gTitle);
                else if (action === "demote") addGroupLog(id, `تنزيل لعضو: ${p}${act ? ` (بواسطة ${act})` : ""}`, gTitle);
            }
        } catch {}
    });

    sock.ev.on("messages.upsert", async ({ messages }) => {
        if (!Array.isArray(messages)) return;
        for (const msg of messages) {
            try {
                if (!msg?.key) continue;
                const jid = msg.key.remoteJid;
                if (!jid || jid === "status@broadcast" || jid.endsWith("@newsletter")) continue;
                const isGroup = jid.endsWith("@g.us");
                const uid = `${jid}:${msg.key.id}`;
                if (msg.key.id && processedMsgIds.has(uid)) continue;
                if (msg.key.id) { processedMsgIds.add(uid); if (processedMsgIds.size > 2000) processedMsgIds.delete(processedMsgIds.values().next().value); }

                if (isGroup && (msg.messageStubType === 27 || msg.messageStubType === 31)) {
                    if (Array.isArray(msg.messageStubParameters) && msg.messageStubParameters.length) await handleNewParticipants(jid, msg.messageStubParameters);
                    continue;
                }
                if (!msg.message) continue;
                const text = extractText(msg.message);
                const ctx = extractContext(msg.message);
                const sender = msg.key.participant || msg.participant || (msg.key.fromMe ? sock.user?.id : jid);
                
                const senderIsPrimaryOwner = isPrimaryOwner(msg, sender);
                const senderIsOwnerOrElite = isOwnerOrElite(msg, sender);
                let meta = isGroup ? await getGroupMeta(jid) : null;
                const senderIsGroupAdmin = isGroup && meta ? isMemberAdmin(meta, sender) : false;
                const senderKey = isGroup && meta ? getUnifiedKey(meta, sender) : cleanKey(sender);
                const senderNum = cleanNumber(sender) || senderKey;
                const ownerKey = cleanNumber(sock.user?.id) || "owner";

                if (!isGroup && senderIsPrimaryOwner && !text.startsWith(".")) {
                    if (await handleLogSelection(jid, ownerKey, text)) continue;
                }

                if (isGroup) {
                    const settings = getGroupSettings(jid);
                    if (!senderIsOwnerOrElite && settings.muted.includes(senderKey)) {
                        if (meta && isBotAdmin(meta)) await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
                        continue;
                    }

                    if (settings.botDetect && meta && !senderIsOwnerOrElite && !senderIsGroupAdmin) {
                        const trimmedLower = text.toLowerCase();
                        if ([".menu", "!menu", "/menu", ".help", "!help", "/help", ".alive", "!bot", "/start"].includes(trimmedLower)) {
                            const botAlertKey = `${jid}:${senderKey}`;
                            if (!suspectedBotAlerts.has(botAlertKey)) {
                                suspectedBotAlerts.add(botAlertKey);
                                setTimeout(() => suspectedBotAlerts.delete(botAlertKey), 300000);
                                const admins = (meta.participants || []).filter((p) => (p.admin === "admin" || p.admin === "superadmin") && cleanNumber(p.id) !== cleanNumber(sock.user?.id) && cleanNumber(p.id) !== senderNum);
                                if (admins.length > 0) {
                                    const randomAdmin = admins[Math.floor(Math.random() * admins.length)];
                                    const adminJid = getActionableJid(meta, randomAdmin.id);
                                    const actSender = getActionableJid(meta, sender);
                                    await sock.sendMessage(jid, { text: formatMsg("🤖 كَـاشِـف الـبُـوتَـات", [`⚠️ رصد نمط تشغيل بوت آلي!`, `👤 الحساب: @${senderNum}`, `👑 المشرف: @${cleanNumber(adminJid)}`, `📌 أرسل أوامر (${text}). يرجى التحقق.`]), mentions: [actSender, adminJid] }).catch(() => {});
                                }
                            }
                        }
                    }

                    if (settings.antiSpam && !senderIsOwnerOrElite && !senderIsGroupAdmin) {
                        const trimmedText = text.trim();
                        if (trimmedText.length > 0) {
                            const spamKey = `${jid}:${senderKey}`;
                            let spamRec = spamTracker.get(spamKey) || { times: [], lastMsg: "", repeatCount: 0 };
                            spamTracker.set(spamKey, spamRec);
                            const nowTime = Date.now();
                            spamRec.times = spamRec.times.filter((t) => nowTime - t < 3000); spamRec.times.push(nowTime);
                            if (trimmedText.length >= 2 && trimmedText === spamRec.lastMsg) spamRec.repeatCount += 1;
                            else { spamRec.lastMsg = trimmedText; spamRec.repeatCount = 1; }
                            if (spamRec.times.length >= 6 || spamRec.repeatCount >= 4) {
                                if (isBotAdmin(meta)) await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
                                const warnCooldownKey = `${jid}:${senderKey}`;
                                if (!spamWarnLocks.has(warnCooldownKey)) {
                                    spamWarnLocks.add(warnCooldownKey); setTimeout(() => spamWarnLocks.delete(warnCooldownKey), 12000);
                                    settings.warnings[senderKey] = (settings.warnings[senderKey] || 0) + 1;
                                    const curWarns = settings.warnings[senderKey]; saveData();
                                    if (curWarns >= 3) {
                                        delete settings.warnings[senderKey]; saveData();
                                        if (isBotAdmin(meta)) await sock.groupParticipantsUpdate(jid, [getActionableJid(meta, sender)], "remove").catch(() => {});
                                        await sock.sendMessage(jid, { text: formatMsg("🚫 مَـنْـع الـسَّـبَـام", [`👤 العضو: @${senderNum}`, `🔢 الإنذار: 3/3`, `⚡ تم الطرد.`]), mentions: [getActionableJid(meta, sender)] });
                                    } else {
                                        await sock.sendMessage(jid, { text: formatMsg("🚫 مَـنْـع الـسَّـبَـام", [`👤 العضو: @${senderNum}`, `🔢 الإنذار: ${curWarns}/3`, `🗑️ تم حذف الرسالة.`]), mentions: [getActionableJid(meta, sender)] });
                                    }
                                } continue;
                            }
                        }
                    }

                    if (settings.strict && strictTimers.size > 0) {
                        const pending = [];
                        for (const [k, v] of strictTimers.entries()) if (v.groupId === jid && !v.cancelled && Date.now() - v.joinedAt <= 60000) pending.push({ key: k, rec: v });
                        if (pending.length > 0) {
                            const quoted = ctx?.stanzaId || ""; const ment = ctx?.mentionedJid || []; const botN = cleanNumber(sock.user?.id);
                            let target = quoted ? pending.find((p) => p.rec.alertMsgId === quoted) : null;
                            if (!target && (ment.some((m) => cleanNumber(m) === botN) || (botN && text.includes(`@${botN}`)))) { pending.sort((a, b) => b.rec.joinedAt - a.rec.joinedAt); target = pending[0]; }
                            if (target) {
                                const fresh = await getGroupMeta(jid, true);
                                if (fresh && (isMemberAdmin(fresh, sender) || senderIsOwnerOrElite)) {
                                    target.rec.cancelled = true; clearTimeout(target.rec.timer); strictTimers.delete(target.key);
                                    await sock.sendMessage(jid, { text: formatMsg("🛡️ إِنْـقَـاذ", [`♟️ العُضو: @${target.rec.memberNum}`, `👑 المشرف: @${senderNum}`, `✅ تم إلغاء الطرد.`]), mentions: [target.rec.participant, sender] });
                                    continue;
                                }
                            }
                        }
                    }
                }

                if (text.startsWith(".")) {
                    const cmd = normalizeCommandText(text);
                    if (botData.ownerMode && !senderIsOwnerOrElite) return;
                    const isAuthorized = senderIsOwnerOrElite || (isGroup && isMemberAdmin(meta, sender));
                    if (!isAuthorized) return;

                    if (cmd === "اوامر" || cmd === "الاوامر") return sock.sendMessage(jid, { text: MENUS.main });
                    if (cmd === "اوامر الحمايه" || cmd === "اوامر حمايه" || cmd === "اوامرالحمايه") { if (senderIsOwnerOrElite) return sock.sendMessage(jid, { text: MENUS.protection }); }
                    if (cmd === "اوامر المالك" || cmd === "اوامر مالك" || cmd === "اوامرالمالك") { if (senderIsOwnerOrElite) return sock.sendMessage(jid, { text: MENUS.owner }); }
                    if (cmd === "اوامر الكتم" || cmd === "اوامر كتم" || cmd === "اوامرالكتم" || cmd === "الكتم") { if (senderIsOwnerOrElite) return sock.sendMessage(jid, { text: MENUS.mute }); }
                    if (cmd === "اوامر عام" || cmd === "اوامر العام" || cmd === "عام" || cmd === "اوامرعام") return sock.sendMessage(jid, { text: MENUS.public });

                    if (cmd === "السجل" || cmd.startsWith("السجل ")) {
                        if (!senderIsPrimaryOwner) return;
                        if (isGroup) return sock.sendMessage(jid, { text: formatMsg("📋 سِـجِـلّ", [`⚠️ مخصص في الخاص فقط.`]) });
                        return handleLogList(jid, ownerKey);
                    }

                    if (cmd === "النخبه" || cmd.startsWith("النخبه ")) {
                        if (!senderIsPrimaryOwner) return;
                        const fresh = isGroup ? await getGroupMeta(jid, true) : null;
                        const tRaw = resolveTarget(ctx, text, fresh);
                        if (!Array.isArray(botData.elite)) botData.elite = [];
                        if (!tRaw) {
                            const eliteList = botData.elite.length > 0 ? botData.elite.map((e, idx) => `*${idx + 1}* - @${e}`).join("\n") : "لا يوجد نخبة.";
                            return sock.sendMessage(jid, { text: formatMsg("⭐ النُّـخْـبَـة", [eliteList, LINE, `📌 اكتب .النخبه مع منشن للإضافة/الإزالة.`]), mentions: botData.elite.map(e => `${e}@s.whatsapp.net`) });
                        }
                        const tKey = fresh ? getUnifiedKey(fresh, tRaw) : cleanKey(tRaw);
                        const tJid = fresh ? getActionableJid(fresh, tRaw) : tRaw;
                        const tNum = cleanNumber(tJid) || tKey;
                        if (botData.elite.includes(tKey) || botData.elite.includes(tNum)) {
                            botData.elite = botData.elite.filter(e => e !== tKey && e !== tNum); saveData();
                            return sock.sendMessage(jid, { text: formatMsg("⭐ النُّـخْـبَـة", [`👤 @${tNum}`, `❌ تمت الإزالة.`]), mentions: [tJid] });
                        } else {
                            botData.elite.push(tNum); saveData();
                            return sock.sendMessage(jid, { text: formatMsg("⭐ النُّـخْـبَـة", [`👤 @${tNum}`, `👑 تمت الإضافة.`]), mentions: [tJid] });
                        }
                    }

                    if (cmd === "المالك تشغيل") { if (!senderIsPrimaryOwner) return; botData.ownerMode = true; saveData(); return sock.sendMessage(jid, { text: formatMsg("👑 الـمَـالِـك", [`✅ تم التفعيل.`]) }); }
                    if (cmd === "المالك الغاء") { if (!senderIsPrimaryOwner) return; botData.ownerMode = false; saveData(); return sock.sendMessage(jid, { text: formatMsg("👑 الـمَـالِـك", [`✅ تم الإلغاء.`]) }); }

                    const isOwnerCmd = ["معلومات", "حمايه تشغيل", "مشدد تشغيل", "مشدد تفعيل", "مشدد ايقاف", "مشدد الغاء", "منع الاسبام", "منع السبام", "منع اسبام", "منع سبام", "ايقاف الاسبام", "ايقاف السبام", "ايقاف اسبام", "ايقاف سبام", "الغاء الاسبام", "كشف", "كشف الغاء", "كشف ايقاف", "كتم", "يكفي"].some((c) => cmd === c || cmd.startsWith(c + " "));
                    if (isOwnerCmd) {
                        if (!senderIsOwnerOrElite) return;
                        if (cmd === "معلومات" || cmd.startsWith("معلومات ")) return handleInfoCmd(jid, text, isGroup);
                        if (!isGroup) continue;
                        const s = getGroupSettings(jid);
                        if (cmd === "حمايه تشغيل") { s.protection = true; saveData(); return sock.sendMessage(jid, { text: formatMsg("🔒 الـحِـمَـايَـة", [`✅ تم التفعيل.`]) }); }
                        if (cmd === "مشدد تشغيل" || cmd === "مشدد تفعيل") { s.strict = true; saveData(); return sock.sendMessage(jid, { text: formatMsg("⚠️ الـمُـشَـدَّدَة", [`✅ تم التفعيل (60 ث).`]) }); }
                        if (cmd === "مشدد ايقاف" || cmd === "مشدد الغاء") { s.strict = false; saveData(); for (const [k, v] of strictTimers.entries()) if (v.groupId === jid) { v.cancelled = true; clearTimeout(v.timer); strictTimers.delete(k); } return sock.sendMessage(jid, { text: formatMsg("⚠️ الـمُـشَـدَّدَة", [`🛑 تم الإيقاف.`]) }); }
                        if (cmd === "منع الاسبام" || cmd === "منع السبام" || cmd === "منع اسبام" || cmd === "منع سبام") { s.antiSpam = true; saveData(); return sock.sendMessage(jid, { text: formatMsg("🚫 الـسَّـبَـام", [`✅ تم التفعيل.`]) }); }
                        if (cmd === "ايقاف الاسبام" || cmd === "ايقاف السبام" || cmd === "ايقاف اسبام" || cmd === "ايقاف سبام" || cmd === "الغاء الاسبام") { s.antiSpam = false; saveData(); return sock.sendMessage(jid, { text: formatMsg("🚫 الـسَّـبَـام", [`🛑 تم الإيقاف.`]) }); }
                        if (cmd === "كشف") { s.botDetect = true; saveData(); return sock.sendMessage(jid, { text: formatMsg("🤖 الـكَـاشِـف", [`✅ تم التفعيل.`]) }); }
                        if (cmd === "كشف الغاء" || cmd === "كشف ايقاف") { s.botDetect = false; saveData(); return sock.sendMessage(jid, { text: formatMsg("🤖 الـكَـاشِـف", [`🛑 تم الإيقاف.`]) }); }
                        if (cmd === "كتم" || cmd.startsWith("كتم ")) {
                            const fresh = await getGroupMeta(jid, true); const tRaw = resolveTarget(ctx, text, fresh);
                            if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("🔇 الـكَـتْـم", [`⚠️ حدد العضو.`]) });
                            const tKey = getUnifiedKey(fresh, tRaw); if (!s.muted.includes(tKey)) { s.muted.push(tKey); saveData(); }
                            return sock.sendMessage(jid, { text: formatMsg("🔇 الـكَـتْـم", [`👤 @${cleanNumber(tRaw)}`, `✅ تم الكتم.`]), mentions: [getActionableJid(fresh, tRaw)] });
                        }
                        if (cmd === "يكفي" || cmd.startsWith("يكفي ")) {
                            const fresh = await getGroupMeta(jid, true); const tRaw = resolveTarget(ctx, text, fresh);
                            if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("🔊 الـكَـتْـم", [`⚠️ حدد العضو.`]) });
                            const tKey = getUnifiedKey(fresh, tRaw); s.muted = s.muted.filter((u) => u !== tKey && u !== cleanKey(tRaw)); saveData();
                            return sock.sendMessage(jid, { text: formatMsg("🔊 الـكَـتْـم", [`👤 @${cleanNumber(tRaw)}`, `✅ تم فك الكتم.`]), mentions: [getActionableJid(fresh, tRaw)] });
                        }
                    }

                    const isKick = cmd === "بنعال" || cmd.startsWith("بنعال ");
                    const isWarn = cmd === "انذار" || cmd.startsWith("انذار ");
                    const isMercy = cmd === "رحمه" || cmd.startsWith("رحمه ");
                    const isDemote = cmd === "سحب" || cmd.startsWith("سحب ");
                    const isPromote = cmd === "رفع" || cmd.startsWith("رفع ");
                    const isClose = cmd === "قفل";
                    const isOpen = cmd === "فتح";
                    const isApproveAll = cmd === "قبول الكل" || cmd === "قبول كل";
                    const isApproveCount = cmd.startsWith("قبول ") && !isApproveAll;

                    if (isKick || isWarn || isMercy || isDemote || isPromote || isClose || isOpen || isApproveAll || isApproveCount) {
                        if (!isGroup) continue;
                        const fresh = await getGroupMeta(jid, true);
                        if (!fresh || (!isMemberAdmin(fresh, sender) && !senderIsOwnerOrElite)) continue;
                        const s = getGroupSettings(jid); const botHasAdmin = isBotAdmin(fresh);
                        if (isKick) {
                            if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) });
                            const tRaw = resolveTarget(ctx, text, fresh); if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("👞 الـطَّـرْد", [`⚠️ حدد العضو.`]) });
                            const tJid = getActionableJid(fresh, tRaw); if (isMemberAdmin(fresh, tJid) && !senderIsOwnerOrElite) return sock.sendMessage(jid, { text: formatMsg("👞", [`⚠️ لا يمكن طرد مشرف.`]) });
                            await sock.groupParticipantsUpdate(jid, [tJid], "remove");
                            return sock.sendMessage(jid, { text: formatMsg("👞 الـطَّـرْد", [`👤 @${cleanNumber(tJid)}`, `⚡ تم الطرد.`]), mentions: [tJid] });
                        }
                        if (isDemote) {
                            if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) });
                            const tRaw = resolveTarget(ctx, text, fresh); if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("🔻", [`⚠️ حدد العضو.`]) });
                            const tJid = getActionableJid(fresh, tRaw); if (!isMemberAdmin(fresh, tJid)) return sock.sendMessage(jid, { text: formatMsg("🔻", [`⚠️ العضو ليس مشرفاً.`]) });
                            await sock.groupParticipantsUpdate(jid, [tJid], "demote");
                            return sock.sendMessage(jid, { text: formatMsg("🔻 سَـحْـب", [`👤 @${cleanNumber(tJid)}`, `⚡ تم السحب.`]), mentions: [tJid] });
                        }
                        if (isPromote) {
                            if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) });
                            const tRaw = resolveTarget(ctx, text, fresh); if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("🔺", [`⚠️ حدد العضو.`]) });
                            const tJid = getActionableJid(fresh, tRaw); if (isMemberAdmin(fresh, tJid)) return sock.sendMessage(jid, { text: formatMsg("🔺", [`⚠️ مشرف بالفعل.`]) });
                            await sock.groupParticipantsUpdate(jid, [tJid], "promote");
                            return sock.sendMessage(jid, { text: formatMsg("🔺 رَفْـع", [`👤 @${cleanNumber(tJid)}`, `👑 تم الرفع.`]), mentions: [tJid] });
                        }
                        if (isClose) { if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) }); await sock.groupSettingUpdate(jid, "announcement"); return sock.sendMessage(jid, { text: formatMsg("🔒", [`🔒 تم القفل.`]) }); }
                        if (isOpen) { if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) }); await sock.groupSettingUpdate(jid, "not_announcement"); return sock.sendMessage(jid, { text: formatMsg("🔓", [`🔓 تم الفتح.`]) }); }
                        if (isApproveAll || isApproveCount) {
                            if (!botHasAdmin) return sock.sendMessage(jid, { text: formatMsg("⚠️", [`❌ البوت ليس مشرفاً.`]) });
                            try {
                                const pendingRequests = await sock.groupRequestParticipantsList(jid);
                                if (!pendingRequests || pendingRequests.length === 0) return sock.sendMessage(jid, { text: formatMsg("👥", [`📂 لا توجد طلبات.`]) });
                                let targetRequests = [];
                                if (isApproveAll) targetRequests = pendingRequests;
                                else {
                                    const countMatch = cmd.replace(/^قبول\s*/, "").trim().match(/^([0-9]+)/);
                                    const reqCount = countMatch ? parseInt(countMatch[1], 10) : 0;
                                    if (isNaN(reqCount) || reqCount <= 0) return sock.sendMessage(jid, { text: formatMsg("👥", [`⚠️ حدد العدد (مثال: .قبول 2).`]) });
                                    targetRequests = [...pendingRequests].sort(() => 0.5 - Math.random()).slice(0, reqCount);
                                }
                                await sock.groupRequestParticipantsUpdate(jid, targetRequests.map(r => r.jid || r.id || r), "approve");
                                return sock.sendMessage(jid, { text: formatMsg("👥", [`✅ تم قبول ${targetRequests.length} طلب.`]) });
                            } catch { return sock.sendMessage(jid, { text: formatMsg("👥", [`❌ تعذّر قبول الطلبات.`]) }); }
                        }
                        if (isWarn) {
                            const tRaw = resolveTarget(ctx, text, fresh); if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("⚠️ إنذار", [`⚠️ حدد العضو.`]) });
                            const tJid = getActionableJid(fresh, tRaw); const tKey = getUnifiedKey(fresh, tRaw);
                            s.warnings[tKey] = (s.warnings[tKey] || 0) + 1; const w = s.warnings[tKey]; saveData();
                            if (w >= 3) {
                                delete s.warnings[tKey]; saveData();
                                if (botHasAdmin) { await sock.groupParticipantsUpdate(jid, [tJid], "remove"); return sock.sendMessage(jid, { text: formatMsg("⚠️ إنذار", [`👤 @${cleanNumber(tJid)}`, `🔢 3/3`, `⚡ تم الطرد.`]), mentions: [tJid] }); }
                            } else return sock.sendMessage(jid, { text: formatMsg("⚠️ إنذار", [`👤 @${cleanNumber(tJid)}`, `🔢 ${w}/3`]), mentions: [tJid] });
                        }
                        if (isMercy) {
                            const tRaw = resolveTarget(ctx, text, fresh); if (!tRaw) return sock.sendMessage(jid, { text: formatMsg("🕊️", [`⚠️ حدد العضو.`]) });
                            const m = cmd.replace(/^رحمه\s*/, "").match(/^([0-9]+)/); const cnt = m ? Math.max(1, parseInt(m[1], 10)) : 1;
                            const tJid = getActionableJid(fresh, tRaw); const tKey = getUnifiedKey(fresh, tRaw);
                            const oldW = s.warnings[tKey] || 0; const newW = Math.max(0, oldW - cnt);
                            if (newW === 0) delete s.warnings[tKey]; else s.warnings[tKey] = newW; saveData();
                            return sock.sendMessage(jid, { text: formatMsg("🕊️ رحمة", [`👤 @${cleanNumber(tJid)}`, `🔢 ${newW}/3`]), mentions: [tJid] });
                        }
                    }
                }

                if (!isGroup) continue;
                const s = getGroupSettings(jid);
                if (!s.protection || senderIsOwnerOrElite) continue;
                const c = msg.message.ephemeralMessage?.message || msg.message.viewOnceMessage?.message || msg.message.viewOnceMessageV2?.message || msg.message;
                const isContact = Boolean(c.contactMessage || c.contactsArrayMessage);
                const isLink = /https?:\/\/|wa\.me\/|chat\.whatsapp\.com\/|www\./i.test(text);
                const isSticker = Boolean(c.stickerMessage);
                if (!isContact && !isLink && !isSticker) continue;
                const fresh = await getGroupMeta(jid, true);
                if (!fresh || !isBotAdmin(fresh) || isMemberAdmin(fresh, sender)) continue;
                const actSender = getActionableJid(fresh, sender);

                if (isSticker) {
                    const stickerKey = `${jid}:${senderKey}`;
                    let stTimes = stickerTracker.get(stickerKey) || [];
                    const nowTime = Date.now();
                    stTimes = stTimes.filter(t => nowTime - t < 5000);
                    stTimes.push(nowTime);
                    stickerTracker.set(stickerKey, stTimes);
                    if (stTimes.length >= 10) {
                        await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
                        if (!s.muted.includes(senderKey)) { s.muted.push(senderKey); saveData(); }
                        stickerTracker.set(stickerKey, []);
                        await sock.sendMessage(jid, { text: formatMsg("🔇 حِـمَـايَـة", [`👤 @${senderNum}`, `⚠️ إرسال 10 ملصقات.`, `⚡ تم الكتم.`]), mentions: [actSender] });
                        continue;
                    }
                    continue;
                }
                if (isContact) {
                    await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
                    const lockId = `${jid}:${senderKey}`;
                    if (!kickLocks.has(lockId)) {
                        kickLocks.add(lockId);
                        try {
                            await sock.groupParticipantsUpdate(jid, [actSender], "remove");
                            await sock.sendMessage(jid, { text: formatMsg("🚫 حِـمَـايَـة", [`👤 @${senderNum}`, `⚡ تم الطرد.`]), mentions: [actSender] });
                        } catch {}
                        setTimeout(() => kickLocks.delete(lockId), 8000);
                    }
                    continue;
                }
                if (isLink) {
                    await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
                    s.warnings[senderKey] = (s.warnings[senderKey] || 0) + 1;
                    const w = s.warnings[senderKey]; saveData();
                    if (w >= 3) {
                        delete s.warnings[senderKey]; saveData();
                        await sock.groupParticipantsUpdate(jid, [actSender], "remove").catch(() => {});
                        await sock.sendMessage(jid, { text: formatMsg("⚠️ إِنْـذَار", [`👤 @${senderNum}`, `🔢 3/3`, `⚡ تم الطرد.`]), mentions: [actSender] });
                    } else await sock.sendMessage(jid, { text: formatMsg("⚠️ إِنْـذَار", [`👤 @${senderNum}`, `🔢 ${w}/3`, `🗑️ تم الحذف.`]), mentions: [actSender] });
                }
            } catch {}
        }
    });
}

console.log("🤖 بوت تلجرام أورين يعمل الآن...");