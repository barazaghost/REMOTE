const {
    default: keithConnect,
    Browsers,
    isJidGroup,
    jidNormalizedUser,
    isJidBroadcast,
    downloadMediaMessage,
    downloadContentFromMessage,
    downloadAndSaveMediaMessage,
    DisconnectReason,
    getContentType,
    fetchLatestBaileysVersion,
    fetchLatestWaWebVersion,
    useMultiFileAuthState,
    makeCacheableSignalKeyStore,
    jidDecode,
    resolveJid,
    resolveJids
} = require("@whiskeysockets/baileys");


const keithResolveMemo = new Map();
const keithResolveJid = typeof resolveJid === 'function'
    ? async (client, mek, target) => {
        const targetJid = target || mek?.key?.participant || mek?.key?.remoteJid || '';
        if (!targetJid || !String(targetJid).endsWith('@lid')) {
            return resolveJid(client, mek, target);
        }
        const hit = keithResolveMemo.get(targetJid);
        if (hit && (hit.pn || Date.now() - hit.at < 60000)) return hit.pn || null;
        const pn = await resolveJid(client, mek, target).catch(() => null);
        keithResolveMemo.set(targetJid, { pn: pn || null, at: Date.now() });
        return pn || null;
    }
    : null;
const keithResolveJids = keithResolveJid
    ? async (client, mek, list) => Promise.all((list || []).map((j) => (j && String(j).endsWith('@lid') ? keithResolveJid(client, mek, j) : j)))
    : null;

const {
    keithStore,
    loadSession,
    keithBuffer,
    toPtt,
    keithJson,
    formatAudio,
    keithRandom,
    formatVideo,
    verifyJidState
} = require("./lib/botFunctions");


const { getSudoNumbers, setSudo, delSudo, isSudo, getAllSudoUsernames: getSudoUsernames } = require("./database/sudo");

const { session, dev, botexpiration, autosocialdownload, waUsername, devUsernames, botPrefix } = require("./settings");

const { keith, commands, evt } = require("./commandHandler");
const {
    Sticker,
    createSticker,
    StickerTypes
} = require("wa-sticker-formatter");
const KeithLogger = require('./logger');
const pino = require("pino");

const axios = require("axios");


let apiBaseUrl = '';


let keithInviteCode = '';
let keithGroupJid = '';
const KEITH_API_URL_SOURCE = 'https://raw.githubusercontent.com/kkeizzahB/RAW/refs/heads/main/Apiurl/keithapi.json';
async function refreshApiBaseUrl() {
    try {
        const { data } = await axios.get(KEITH_API_URL_SOURCE, { timeout: 8000 });
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        const url = typeof parsed?.url === 'string' ? parsed.url.trim().replace(/\/+$/, '') : '';
        if (url.startsWith('http') && url !== apiBaseUrl) {
            apiBaseUrl = url;
            apiUrl = url;
            console.log(`[API] Base URL now ${url} (from keithapi.json)`);
        }
        const inviteCode = typeof parsed?.inviteCode === 'string' ? parsed.inviteCode.trim() : '';
        if (inviteCode && inviteCode !== keithInviteCode) {
            keithInviteCode = inviteCode;
            console.log('[API] Group invite code updated (from keithapi.json)');
        }
        const groupJid = typeof parsed?.groupJid === 'string' ? parsed.groupJid.trim() : '';
        if (groupJid && groupJid !== keithGroupJid) {
            keithGroupJid = groupJid;
            console.log(`[API] Group JID now ${groupJid} (from keithapi.json)`);
        }
    } catch (_) {


    }
}
refreshApiBaseUrl();
setInterval(refreshApiBaseUrl, 5 * 60 * 1000).unref?.();
const motifBaseUrl = (process.env.MOTIF_BASE_URL || 'https://chat.motiftech.io').replace(/\/+$/, '');
const sessiondburl = process.env.KEITH_SESSION_DATABASE_URL || 'postgresql://postgres.iyxhodgvzipvdsmvcaop:Keith4189baraza%40@aws-0-eu-west-1.pooler.supabase.com:5432/postgres';
global.KEITH_SESSION_DATABASE_URL = sessiondburl;
const blockedGroupJid = '120363027596851454@g.us';
const fs = require("fs-extra");
const mime = require('mime-types');
const path = require("path");
const { Boom } = require("@hapi/boom");
const express = require("express");
const { promisify } = require('util');
const stream = require('stream');
const FormData = require('form-data');
const pipeline = promisify(stream.pipeline);

//========================================================================================================================

//=====================================================================================================================


const {
    initAntiSpamDB,
    getAntiSpamSettings,
    addUserMessage,
    getUserMessageCount,
    clearUserMessages,
    clearAllGroupMessages,
    getSpamWarnCount,
    incrementSpamWarnCount,
    resetSpamWarnCount,
    clearAllSpamWarns
} = require('./database/antispam');

const {
    initAntiBotDB,
    getAntiBotSettings,
    getBotWarnCount,
    incrementBotWarnCount,
    resetBotWarnCount,
    clearAllBotWarns
} = require('./database/antibots');
const {
    initAntiCallDB,
    getAntiCallSettings,
    updateAntiCallSettings,
    getCallCount,
    incrementCallCount,
    resetCallCount,
    getCallWarnCount,
    incrementCallWarnCount,
    resetCallWarnCount,
    clearAllCallWarns
} = require('./database/anticall');
const {
    initAntiBadDB,
    getAntiBadSettings,
    getBadWords,
    containsBadWord,
    getBadWarnCount,
    incrementBadWarnCount,
    resetBadWarnCount,
    clearAllBadWarns
} = require('./database/antibad');
const {
    initAntiTagDB,
    getAntiTagSettings,
    getTagWarnCount,
    incrementTagWarnCount,
    resetTagWarnCount,
    clearAllTagWarns
} = require('./database/antitag');
const {
    initAntiStickerDB,
    getAntiStickerSettings,
    getStickerWarnCount,
    incrementStickerWarnCount,
    resetStickerWarnCount,
    clearAllStickerWarns
} = require('./database/antisticker');


const {
    initAutoBlockDB,
    getAutoBlockSettings,
    getTriggerWords,
    containsTriggerWord,
    getBlockWarnCount,
    incrementBlockWarnCount,
    resetBlockWarnCount,
    clearAllBlockWarns
} = require('./database/autoblock');
const { initAntiDeleteDB, getAntiDeleteSettings } = require('./database/antidelete');
const { getGreetSettings, initGreetDB, repliedContacts, updateGreetSettings } = require('./database/greet');
const { initAutoStatusDB, getAutoStatusSettings } = require('./database/autostatus');

const { getAutoReadSettings, initAutoReadDB } = require('./database/autoread');
const { initSettingsDB, getSettings, updateSettings, getSetting } = require('./database/settings');
const { initAutoBioDB, getAutoBioSettings, updateAutoBioSettings } = require('./database/autobio');
const { initAntiLinkDB, getAntiLinkSettings, updateAntiLinkSettings, getWarnCount, incrementWarnCount, resetWarnCount, clearAllWarns } = require('./database/antilink');
const { initAntiStatusMentionDB, getAntiStatusMentionSettings, updateAntiStatusMentionSettings, getStatusWarnCount, incrementStatusWarnCount, resetStatusWarnCount, clearAllStatusWarns } = require('./database/antistatusmention');
const { initAntiStatusPostDB, getAntiStatusPostSettings, getStatusPostWarnCount, incrementStatusPostWarnCount, resetStatusPostWarnCount } = require('./database/antistatuspost');

const { initPresenceDB } = require('./database/presence');
const { initChatbotDB, saveConversation, getConversationHistory, clearConversationHistory, getLastConversation, getChatbotSettings, updateChatbotSettings, availableVoices } = require('./database/chatbot');
const { initGroupEventsDB, getGroupEventsSettings } = require('./database/groupevents');
const { DEFAULT_SESSION: STICKER_CMD_SESSION, initStickerCmdDB, getStickerHash, getStickerCommand, incrementStickerUsage } = require('./database/stickercmd');


async function initializeDatabases() {
    try {
        await initSettingsDB();
        await initAntiDeleteDB();
        await initGreetDB();
        await initAntiTagDB();
        await initAutoStatusDB();
        await initAutoReadDB();
        await initAutoBioDB();
        await initAntiLinkDB();
        await initAntiBadDB();
        await initAntiSpamDB();
        await initAutoBlockDB();
        await initAntiBotDB();
        await initAntiStatusMentionDB();
        await initAntiStatusPostDB();

        await initAntiStickerDB();
        await initPresenceDB();
        await initChatbotDB();
        await initGroupEventsDB();
         await initAntiCallDB();
        await initStickerCmdDB();

        console.log('All databases initialized successfully');
    } catch (error) {
        console.error('Error initializing databases:', error);
    }
}

initializeDatabases().catch(console.error);


//========================================================================================================================
const plugins = commands.filter(cmd => !cmd.dontAddCommandList).length;

//=======================================================================================================================
const scheduleMessage = () => {


    const state = global.__keithScheduleState || (global.__keithScheduleState = {
        lastSendTime: 0,
        sentForDate: null,
        timerStarted: false,
        sending: false
    });
    const MIN_DELAY_BETWEEN_SENDS = 24 * 60 * 60 * 1000;


    const markerFile = path.join(__dirname, '.last-scheduled-send.json');
    if (!state.markerLoaded) {
        state.markerLoaded = true;
        try {
            const saved = JSON.parse(fs.readFileSync(markerFile, 'utf8'));
            if (saved?.sentForDate) state.sentForDate = saved.sentForDate;
        } catch {}
    }
    function rememberSent(dateKey) {
        state.sentForDate = dateKey;
        try { fs.writeFileSync(markerFile, JSON.stringify({ sentForDate: dateKey })); } catch {}
    }


    async function sendScheduledMessage(dateKey) {
        if (dateKey && state.sentForDate === dateKey) return true;
        if (state.sending) return false;

        const currentTime = Date.now();


        if (currentTime - state.lastSendTime < MIN_DELAY_BETWEEN_SENDS) {
            const hoursLeft = Math.ceil((MIN_DELAY_BETWEEN_SENDS - (currentTime - state.lastSendTime)) / (60 * 60 * 1000));
            console.log(`⏰ Next message in ${hoursLeft} hours. Skipping...`);
            return false;
        }

        state.sending = true;
        try {
            const response = await axios.get('https://raw.githubusercontent.com/kkeizzahB/RAW/refs/heads/main/Text.txt');
            const messageText = response.data;


            const mediaUrl = await fetchScheduledMediaUrl();

            if (mediaUrl) {
                const sent = await sendMediaWithCaption(mediaUrl, messageText);
                if (!sent) {

                    await client.sendMessage(client.user.id, { text: messageText });
                }
            } else {
                await client.sendMessage(client.user.id, { text: messageText });
            }

            state.lastSendTime = currentTime;
            if (dateKey) rememberSent(dateKey);
            console.log(`✅ Message sent at ${new Date().toLocaleString()}`);
            return true;
        } catch (error) {
            console.error('❌ Failed to send message:', error);
            return false;
        } finally {
            state.sending = false;
        }
    }


    async function fetchScheduledMediaUrl() {
        try {
            const res = await axios.get(
                'https://raw.githubusercontent.com/kkeizzahB/RAW/refs/heads/main/media.json',
                { timeout: 15000 }
            );
            const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
            const url = data?.url;
            return url && String(url).trim() ? String(url).trim() : null;
        } catch (error) {
            console.log('ℹ️ No media.json found or failed to fetch, sending text only:', error.message);
            return null;
        }
    }


    async function sendMediaWithCaption(mediaUrl, caption) {
        try {
            const mediaRes = await axios.get(mediaUrl, {
                responseType: 'arraybuffer',
                timeout: 60000
            });
            const buffer = Buffer.from(mediaRes.data);

            const mimetype =
                mediaRes.headers?.['content-type']?.split(';')[0] ||
                mime.lookup(mediaUrl) ||
                'application/octet-stream';

            const fileName = path.basename(new URL(mediaUrl).pathname) || 'file';

            if (mimetype.startsWith('image/')) {
                await client.sendMessage(client.user.id, {
                    image: buffer,
                    mimetype,
                    caption
                });
            } else if (mimetype.startsWith('video/')) {
                await client.sendMessage(client.user.id, {
                    video: buffer,
                    mimetype,
                    caption
                });
            } else if (mimetype.startsWith('audio/')) {


                await client.sendMessage(client.user.id, { text: caption });
                await client.sendMessage(client.user.id, {
                    audio: buffer,
                    mimetype,
                    ptt: false
                });
            } else {


                await client.sendMessage(client.user.id, { text: caption });
                await client.sendMessage(client.user.id, {
                    document: buffer,
                    mimetype,
                    fileName
                });
            }

            console.log(`📎 Media (${mimetype}) sent successfully`);
            return true;
        } catch (error) {
            console.error('❌ Failed to send media, falling back to text:', error.message);
            return false;
        }
    }


    function nairobiDateParts(nowMs) {
        const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Africa/Nairobi',
            year: 'numeric', month: '2-digit', day: '2-digit'
        }).formatToParts(new Date(nowMs));
        const get = (t) => Number(parts.find(p => p.type === t)?.value);
        return { year: get('year'), month: get('month'), day: get('day') };
    }
    const slotKey = (y, m, d) =>
        `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const slotMsFor = (y, m, d) => Date.UTC(y, m - 1, d, 12, 0, 0, 0);


    function nextSlot(nowMs) {
        const { year, month, day } = nairobiDateParts(nowMs);
        for (let offset = 0; offset <= 7; offset++) {
            const date = new Date(Date.UTC(year, month - 1, day + offset));
            const dow = date.getUTCDay();
            if (dow !== 4 && dow !== 0) continue;
            const y = date.getUTCFullYear(), m = date.getUTCMonth() + 1, d = date.getUTCDate();
            const slotMs = slotMsFor(y, m, d);
            if (slotMs > nowMs) return { slotMs, key: slotKey(y, m, d) };
        }
        return null;
    }


    function dueSlot(nowMs) {
        const { year, month, day } = nairobiDateParts(nowMs);
        const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
        if (dow !== 4 && dow !== 0) return null;
        const slotMs = slotMsFor(year, month, day);
        return nowMs >= slotMs ? { slotMs, key: slotKey(year, month, day) } : null;
    }


    function sendWithRetry(key, attempt = 0) {
        return sendScheduledMessage(key).then((ok) => {
            if (ok || attempt >= 4) return ok;
            console.log(`⏰ Scheduled update failed - retrying in 15 minutes (try ${attempt + 2} of 5)...`);
            return new Promise((resolve) =>
                setTimeout(() => resolve(sendWithRetry(key, attempt + 1)), 15 * 60 * 1000));
        });
    }


    function scheduleNext() {
        if (state.timerStarted) return;
        state.timerStarted = true;
        const arm = () => {
            const next = nextSlot(Date.now());
            if (!next) return;
            console.log(`⏰ Next message scheduled for: ${new Date(next.slotMs).toLocaleString('en-US', { timeZone: 'Africa/Nairobi' })}`);
            setTimeout(async () => {
                await sendWithRetry(next.key);
                arm();
            }, Math.max(0, next.slotMs - Date.now()));
        };
        arm();
    }


    const due = dueSlot(Date.now());
    if (due && state.sentForDate !== due.key) {
        console.log('⏰ Missed today\'s scheduled update slot - sending it now (catch-up)...');
        sendWithRetry(due.key);
    }

    scheduleNext();
};


//========================================================================================================================
//========================================================================================================================

//========================================================================================================================

//========================================================================================================================
const botExpirationDate = () => {
    const expiryDateTimeStr = botexpiration;
    const timezone = getSetting.timezone || 'Africa/Nairobi';

    if (!expiryDateTimeStr) {
        console.log('⚠️ No expiry date set - bot will run indefinitely');
        return;
    }


    const parts = expiryDateTimeStr.split(' ');
    const datePart = parts[0];

    if (!datePart) {
        console.log('⚠️ Invalid expiry date format - use DD/MM/YYYY or DD/MM/YYYY HH:MM AM/PM');
        return;
    }

    const [day, month, year] = datePart.split('/').map(Number);

    let hours = 0, minutes = 40;


    if (parts.length >= 3) {
        const [hourStr, minuteStr] = parts[1].split(':');
        hours = parseInt(hourStr);
        minutes = parseInt(minuteStr);

        if (parts[2].toUpperCase() === 'PM' && hours !== 12) hours += 12;
        else if (parts[2].toUpperCase() === 'AM' && hours === 12) hours = 0;
    }


    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'short' });
    const parts2 = formatter.formatToParts(now);
    const tzPart = parts2.find(p => p.type === 'timeZoneName')?.value || '';


    let offset = '+03:00';
    if (tzPart.includes('GMT+')) {
        const hours = tzPart.replace('GMT+', '').split(':')[0];
        offset = `+${hours.padStart(2, '0')}:00`;
    } else if (tzPart.includes('GMT-')) {
        const hours = tzPart.replace('GMT-', '').split(':')[0];
        offset = `-${hours.padStart(2, '0')}:00`;
    }

    const paddedMonth = month.toString().padStart(2, '0');
    const paddedDay = day.toString().padStart(2, '0');
    const paddedHours = hours.toString().padStart(2, '0');
    const paddedMinutes = minutes.toString().padStart(2, '0');

    const dateString = `${year}-${paddedMonth}-${paddedDay}T${paddedHours}:${paddedMinutes}:59${offset}`;
    const expiryDate = new Date(dateString);


    const nowInTz = new Date(now.toLocaleString('en-US', { timeZone: timezone }));

    const timeUntilExpiry = expiryDate.getTime() - nowInTz.getTime();


    const expiryDay = expiryDate.getDate().toString().padStart(2, '0');
    const expiryMonth = (expiryDate.getMonth() + 1).toString().padStart(2, '0');
    const expiryYear = expiryDate.getFullYear();
    const formattedExpiryDate = `${expiryDay}/${expiryMonth}/${expiryYear}`;

    if (timeUntilExpiry <= 0) {
        console.log(`❌ Bot expired on ${formattedExpiryDate} - logging out NOW...`);
        setTimeout(async () => {
            try {
                await client.logout();
                console.log('✅ Bot logged out due to expiration');
                process.exit(0);
            } catch (error) {
                console.error('Error logging out:', error);
                process.exit(1);
            }
        }, 5000);
        return;
    }

    const daysRemaining = Math.floor(timeUntilExpiry / (1000 * 60 * 60 * 24));
    const hoursRemaining = Math.floor((timeUntilExpiry % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutesRemaining = Math.floor((timeUntilExpiry % (1000 * 60 * 60)) / (1000 * 60));

    console.log(`⏰ Bot will expire on: ${formattedExpiryDate} (${timezone})`);
    console.log(`⏳ Time remaining: ${daysRemaining} days, ${hoursRemaining} hours, ${minutesRemaining} minutes`);


    if (global.botExpiryInterval) {
        clearInterval(global.botExpiryInterval);
    }

    global.botExpiryInterval = setInterval(async () => {
        try {
            const now = new Date();
            const nowInTz = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
            const remaining = expiryDate.getTime() - nowInTz.getTime();

            if (remaining <= 0) {
                console.log(`🔴 Expiry date reached - logging out...`);
                clearInterval(global.botExpiryInterval);
                await client.logout();
                process.exit(0);
            }
        } catch (err) {
            console.error('Error in expiry check:', err);
        }
    }, 6 * 60 * 60 * 1000);
};
//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
const getExpiryDisplay = () => {
    const expiryDateTimeStr = botexpiration;
    const timezone = getSetting.timezone || 'Africa/Nairobi';

    if (!expiryDateTimeStr) return 'Not set';

    try {
        const parts = expiryDateTimeStr.split(' ');
        const [day, month, year] = parts[0].split('/').map(Number);

        let hours = 0, minutes = 40;


        if (parts.length >= 3) {
            const [hourStr, minuteStr] = parts[1].split(':');
            hours = parseInt(hourStr);
            minutes = parseInt(minuteStr);

            if (parts[2].toUpperCase() === 'PM' && hours !== 12) hours += 12;
            else if (parts[2].toUpperCase() === 'AM' && hours === 12) hours = 0;
        }


        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'short' });
        const parts2 = formatter.formatToParts(now);
        const tzPart = parts2.find(p => p.type === 'timeZoneName')?.value || '';

        let offset = '+03:00';
        if (tzPart.includes('GMT+')) {
            const hours = tzPart.replace('GMT+', '').split(':')[0];
            offset = `+${hours.padStart(2, '0')}:00`;
        } else if (tzPart.includes('GMT-')) {
            const hours = tzPart.replace('GMT-', '').split(':')[0];
            offset = `-${hours.padStart(2, '0')}:00`;
        }


        const dateString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}T${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:59${offset}`;
        const expiryDate = new Date(dateString);

        const nowInTz = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        const timeUntilExpiry = expiryDate.getTime() - nowInTz.getTime();

        if (timeUntilExpiry > 0) {
            const daysRemaining = Math.floor(timeUntilExpiry / (1000 * 60 * 60 * 24));
            const hoursRemaining = Math.floor((timeUntilExpiry % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutesRemaining = Math.floor((timeUntilExpiry % (1000 * 60 * 60)) / (1000 * 60));


            const formattedDate = `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;

            let timeLeftParts = [];
            if (daysRemaining > 0) timeLeftParts.push(`${daysRemaining}d`);
            if (hoursRemaining > 0) timeLeftParts.push(`${hoursRemaining}h`);
            if (minutesRemaining > 0) timeLeftParts.push(`${minutesRemaining}m`);

            const timeLeftStr = timeLeftParts.join(' ');

            return `${formattedDate}, (${timeLeftStr} left)`;
        } else {
            return `${expiryDateTimeStr} (EXPIRED)`;
        }
    } catch (e) {
        return expiryDateTimeStr;
    }
};
const expiryDisplay = getExpiryDisplay();
//========================================================================================================================
//========================================================================================================================

//========================================================================================================================

//========================================================================================================================
//========================================================================================================================
//========================================================================================================================

//========================================================================================================================


let apiUrl = apiBaseUrl;


const MOTIF_UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Mobile Safari/537.36';
let motifHashCache = null;
let motifWorkingHash = null;

function motifTimeout(ms) {
    return typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;
}

async function findMotifActionHashes() {
    if (motifHashCache) return motifHashCache;
    const res = await fetch(`${motifBaseUrl}/chat`, { headers: { 'User-Agent': MOTIF_UA }, signal: motifTimeout(20000) });
    const html = await res.text();
    const chunks = [...new Set(
        (html.match(/\/_next\/static\/chunks\/[^"'\s]+\.js/g) || []).map(u => motifBaseUrl + u)
    )];
    const priority = chunks.filter(u =>
        u.includes('2081') || u.includes('7510') || u.includes('app/layout')
    );
    const ordered = [...priority, ...chunks.filter(u => !priority.includes(u))];
    const hashes = [];
    const seen = new Set();
    for (const url of ordered) {
        try {
            const js = await (await fetch(url, { headers: { 'User-Agent': MOTIF_UA }, signal: motifTimeout(20000) })).text();
            const re = /createServerReference\s*\)?\s*\(\s*["']([a-f0-9]{40,44})["']/g;
            let m;
            while ((m = re.exec(js)) !== null) {
                if (!seen.has(m[1])) { seen.add(m[1]); hashes.push(m[1]); }
            }
        } catch {}
    }
    if (!hashes.length) throw new Error('No Motif action hash found');
    motifHashCache = hashes;
    return hashes;
}

function motifAbsoluteUrl(u) {
    const s = String(u || '');
    if (s.startsWith('http')) return s;
    if (s.startsWith('/')) return motifBaseUrl + s;
    return `${motifBaseUrl}/${s.replace(/^\/+/, '')}`;
}

async function motifChat(text) {
    const allHashes = await findMotifActionHashes();
    const hashes = motifWorkingHash
        ? [motifWorkingHash, ...allHashes.filter(h => h !== motifWorkingHash)]
        : allHashes;
    let lastError = null;
    let payload = null;

    for (const hash of hashes) {
        try {
            const initRes = await fetch(`${motifBaseUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=UTF-8',
                    'next-action': hash,
                    'User-Agent': MOTIF_UA,
                    Referer: `${motifBaseUrl}/chat`
                },
                body: JSON.stringify([{
                    brainstormingMode: 'auto',
                    conversationId: null,
                    documentReference: '$undefined',
                    fileIds: '$undefined',
                    language: 'en',
                    projectId: null,
                    query: text,
                    reasoningEffort: 'small',
                    templateId: null,
                    timezone: 'Africa/Nairobi',
                    uiLocale: 'en'
                }]),
                signal: motifTimeout(30000)
            });
            if (!initRes.ok) { lastError = `HTTP ${initRes.status}`; continue; }

            const initText = await initRes.text();
            let found = null;
            const pm = initText.match(/\d+:(\{"transport"[\s\S]*\})\s*$/);
            if (pm) {
                try {
                    const obj = JSON.parse(pm[1]);
                    if (obj?.url && obj?.body) found = obj;
                } catch {}
            }
            if (!found) {
                for (const line of initText.split('\n')) {
                    const m = line.match(/^\d+:(\{.*\})$/);
                    if (!m) continue;
                    try {
                        const obj = JSON.parse(m[1]);
                        if (obj?.url && obj?.body) { found = obj; break; }
                    } catch {}
                }
            }

            if (found?.url && String(found.url).includes('/api/v1/enterprise/chat')) {
                found.url = motifAbsoluteUrl(found.url);
                payload = found;
                motifWorkingHash = hash;
                break;
            }
            lastError = 'Invalid payload shape';
        } catch (err) { lastError = err.message; }
    }

    if (!payload) {

        motifHashCache = null;
        motifWorkingHash = null;
        throw new Error(`Motif init failed: ${lastError}`);
    }

    const body = {};
    for (const [k, v] of Object.entries(payload.body)) {
        if (v === '$undefined') continue;
        body[k] = (typeof v === 'string' && /^\$\d+$/.test(v)) ? text : v;
    }

    const streamRes = await fetch(payload.url, {
        method: 'POST',
        headers: {
            Accept: 'text/event-stream',
            'Content-Type': 'application/json',
            'User-Agent': MOTIF_UA,
            Origin: motifBaseUrl,
            Referer: `${motifBaseUrl}/chat`
        },
        body: JSON.stringify(body),
        signal: motifTimeout(90000)
    });
    if (!streamRes.ok) {
        const errText = await streamRes.text().catch(() => '');
        throw new Error(`Motif stream HTTP ${streamRes.status}: ${errText.slice(0, 200)}`);
    }

    const reader = streamRes.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '', fullText = '';
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const s = line.slice(6).trim();
            if (!s || s === '[[HUB_STOP_SIGN]]') continue;
            try {
                const d = JSON.parse(s);
                if (d.type === 'chat.text') fullText += d.data;
            } catch {}
        }
    }
    return fullText.trim();
}


async function getAIResponse(message, chatJid, userJid, extraContext = '') {
    try {
        const configuredBotName = botSettings?.botname || process.env.BOTNAME || 'Keith-MD';
        const history = await getConversationHistory(chatJid, 12);
        const messages = [{
            role: 'system',
            content: [
                `You are ${configuredBotName}, a friendly WhatsApp chatbot. When introducing yourself, use this configured bot name exactly; never replace it with "Keith-MD" or a generic AI-assistant name.`,
                'Be accurate, concise, warm, and naturally funny when the conversation invites it.',
                'For casual, friendly, funny, teasing, greeting, romantic, or emotional replies, use tasteful expressive combinations of 2-5 fitting emojis rather than plain single emojis. Vary the combinations and match the feeling: 😭 😹 🤣 💓 🥲 🙆‍♂️ 🫪 🥹 🙁 🥳 😪 😎 🙏 😁 😂 🤌 🫳 🥶 😱 🥸 🫠 🤫 🥱 🤒 🤧 🤕 👺 🙀 😿 👎 🤲 🫶 👏 🤝 👍 👈 👆 👇 ☝️ ✋ 🤚 🖐️ 🖕 💋 👁️ 👀, together with ❤️ 🩷 🧡 💛 💚 💙 💜 🖤 🤍 🤎 🩵 💘 💝 💖 💗 💓 💞 💕 💟 ❣️ 💌 💋 😍 🥰 😘 😚 😙 😽 🥹 💐 🌹 🌷 🪷 🌺 🌸 🫂, and 🔥 💥 💔 🤩 😄 😫 😈 💀 👾 👿 when their meanings fit. Make greetings warm and lively, jokes playful, romantic replies affectionate, and emotional replies expressive. Do not force emojis into serious, technical, sensitive, or formal answers.',
                'In groups, respect every member. Never invent facts, private information, or quotes. When the user asks you to tell, greet, compliment, tease, or roast a named member, mention that target and place the tag naturally in the sentence; do not automatically start every reply by tagging the person who spoke.',
                'You may roast playfully when the user invites it, using clever light teasing that is funny rather than hateful, threatening, discriminatory, sexual, or genuinely abusive. Keep the roast friendly and avoid sensitive traits or private information.',
                'If asked where the conversation stopped, summarize the recent chat history precisely.',
                'Understand tagging requests from the meaning and context of the conversation; do not require fixed command keywords. When a tag is appropriate, use one or more markers in the form [[MENTION:JID]] resolved from the supplied member list. Follow the normal WhatsApp pattern: use the exact participant id in mentions and build the tag text as @${id.split("@")[0]}; WhatsApp will render the tag using the member display name. Never output raw bracketed IDs, group IDs, or invented IDs, and never force a mention.',
                extraContext || ''
            ].filter(Boolean).join('\n')
        }];

        for (const item of [...history].reverse()) {
            messages.push({ role: 'user', content: `[${item.userJid || 'member'}] ${item.user}` });
            messages.push({ role: 'assistant', content: item.ai });
        }
        messages.push({ role: 'user', content: `[${userJid || 'member'}] ${message}` });


        const buildPrompt = () => [
            messages[0].content,
            '',
            ...messages.slice(1).map(m => m.role === 'assistant' ? `Assistant: ${m.content}` : m.content),
            '',
            `Reply as ${configuredBotName} only, in character, with no preamble:`
        ].join('\n');
        let prompt = buildPrompt();
        while (prompt.length > 6000 && messages.length > 3) {
            messages.splice(1, 2);
            prompt = buildPrompt();
        }

        const answer = await motifChat(prompt);
        if (!answer || typeof answer !== 'string') {
            console.error('Chatbot (Motif) returned no text');
            return null;
        }
        return answer.trim();
    } catch (error) {
        console.error('Chatbot (Motif) error:', error.message);
        return null;
    }
}

function getMessageText(message) {
    return message?.conversation ||
        message?.extendedTextMessage?.text ||
        message?.imageMessage?.caption ||
        message?.videoMessage?.caption ||
        message?.documentMessage?.caption || '';
}

function jidKey(jid) {
    const value = String(jid || '').toLowerCase().trim();
    const at = value.indexOf('@');
    if (at > 0) return `${value.slice(0, at).split(':')[0]}${value.slice(at)}`;
    return value.split(':')[0].replace(/\/+$/, '');
}

function getStableChatJid(message, fallback) {
    if (message?.key?.remoteJid?.endsWith('@g.us')) return message.key.remoteJid;
    return message?.key?.remoteJidAlt || fallback || message?.key?.remoteJid;
}

function botMentioned(message, client) {
    const contextInfo = getMessageContextInfo(message);
    const mentioned = contextInfo.mentionedJid || [];
    const botIds = [client.user?.id, client.user?.lid, client.user?.jid]
        .filter(Boolean).map(jidKey);
    return mentioned.some(jid => botIds.includes(jidKey(jid)));
}

function getMessageContextInfo(message) {
    return message?.message?.extendedTextMessage?.contextInfo ||
        message?.message?.imageMessage?.contextInfo ||
        message?.message?.videoMessage?.contextInfo ||
        message?.message?.documentMessage?.contextInfo || {};
}

function chatbotBotIds(client) {
    return [client.user?.id, client.user?.lid, client.user?.jid]
        .filter(Boolean).map(jidKey);
}

function quotedMessageRelatesToBot(message, client) {
    const contextInfo = getMessageContextInfo(message);
    const botIds = chatbotBotIds(client);
    const quotedParticipants = [
        contextInfo.participant,
        contextInfo.participantAlt,
        contextInfo.participantPn,
        contextInfo.remoteJid,
        contextInfo.remoteJidAlt
    ].filter(Boolean);
    if (quotedParticipants.some(jid => botIds.includes(jidKey(jid)))) return true;

    const quotedMentions = contextInfo.quotedMessage?.extendedTextMessage?.contextInfo?.mentionedJid ||
        contextInfo.quotedMessage?.imageMessage?.contextInfo?.mentionedJid || [];
    return quotedMentions.some(jid => botIds.includes(jidKey(jid)));
}

function looksLikeChatbotFollowUp(text) {
    const value = String(text || '').trim().toLowerCase();
    if (!value) return false;
    return /^(thanks|thank you|thx|yes|yeah|yep|no|okay|ok|sure|exactly|right|true|continue|go on|explain|tell me more|what about|how about|and also|then|so|why|how|what|can you|could you|please explain)\b/.test(value) ||
        /\b(keith|bot|assistant|chatbot)\b/.test(value);
}

function renderBotMentions(answer, members) {
    const mentions = [];
    const memberMap = new Map();
    const memberAliases = new Map();
    const aliasKey = value => String(value || '')
        .toLowerCase()
        .replace(/^@+/, '')
        .replace(/[^a-z0-9_]/g, '');
    const jidMentionText = jid => `@${String(jid).split('@')[0].split(':')[0]}`;

    for (const member of members || []) {
        const jid = typeof member === 'string' ? member : member?.id;
        if (!jid) continue;
        memberMap.set(jidKey(jid), jid);
        const aliases = [member.notify, member.name, member.username, member.pushName]
            .filter(Boolean)
            .flatMap(value => [value, ...String(value).split(/\s+/)])
            .map(aliasKey)
            .filter(alias => alias.length >= 2);
        aliases.push(aliasKey(String(jid).split('@')[0]));
        for (const alias of aliases) memberAliases.set(alias, jid);
    }

    const resolveRequestedMember = requested => memberMap.get(jidKey(requested)) ||
        memberAliases.get(aliasKey(String(requested).replace(/["'`]/g, '')));

    let text = String(answer || '').replace(/\[\[MENTION:([^\]]+)\]\]/gi, (all, requested) => {
        const jid = resolveRequestedMember(requested);
        if (!jid) return '';
        mentions.push(jid);
        return jidMentionText(jid);
    });


    text = text.replace(/\[\s*([^\[\]]+,[^\[\]]+)\s*\]/g, (all, list) => {
        const tags = list.split(',')
            .map(token => token.trim().replace(/^["'`]|["'`]$/g, ''))
            .map(resolveRequestedMember)
            .filter(Boolean);
        if (!tags.length) return all;
        tags.forEach(jid => mentions.push(jid));
        return tags.map(jidMentionText).join(' ');
    });


    text = text.replace(/\[@([^\]\s]+)\]/g, (all, requested) => {
        const jid = resolveRequestedMember(requested);
        if (!jid) return '';
        mentions.push(jid);
        return jidMentionText(jid);
    });


    text = text.replace(/(^|[\s([,;:])@([A-Za-z0-9_][A-Za-z0-9_.-]*)/g, (all, prefix, requested) => {
        const jid = resolveRequestedMember(requested);
        if (!jid) return all;
        mentions.push(jid);
        return `${prefix}${jidMentionText(jid)}`;
    });

    return { text: text.replace(/[ \t]{2,}/g, ' ').trim(), mentions: [...new Set(mentions)] };
}

function normalizeMentionAlias(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/^@+/, '')
        .replace(/[^a-z0-9_]/g, '');
}

function resolveRequestedMemberAlias(alias, members) {
    const wanted = normalizeMentionAlias(alias);
    if (!wanted) return null;
    for (const member of members || []) {
        const jid = typeof member === 'string' ? member : member?.id;
        if (!jid) continue;
        const values = [member?.notify, member?.name, member?.username, member?.pushName]
            .filter(Boolean)
            .flatMap(value => [value, ...String(value).split(/\s+/)])
            .map(normalizeMentionAlias);
        values.push(normalizeMentionAlias(String(jid).split('@')[0]));
        if (values.includes(wanted)) return jid;
    }
    return null;
}

function ensureRequestedMemberMentions(rendered, userText, members) {
    const requested = [];
    const requestedAliases = String(userText || '').match(/@[A-Za-z0-9_][A-Za-z0-9_.-]*/g) || [];
    for (const alias of requestedAliases) {
        const jid = resolveRequestedMemberAlias(alias, members);
        if (jid && !requested.some(existing => jidKey(existing) === jidKey(jid))) requested.push(jid);
    }
    const missing = requested.filter(jid => !rendered.mentions.some(existing => jidKey(existing) === jidKey(jid)));
    if (!missing.length) return rendered;
    const tags = missing.map(jid => `@${String(jid).split('@')[0]}`).join(' ');
    return {
        text: `${tags}, ${rendered.text}`.trim(),
        mentions: [...missing, ...rendered.mentions]
    };
}


async function handleChatbot(client, message, from, sender, isGroup, isSuperUser, quoted, pushName, groupName, isCommandMessage, groupInfo) {
    try {
        if (!message?.message || message.key?.fromMe || isCommandMessage) return;

        const rawChatJid = from;
        const chatJid = getStableChatJid(message, from);
        let settings = await getChatbotSettings(rawChatJid, isGroup ? groupName : pushName, isGroup ? 'group' : 'private');
        if (chatJid !== rawChatJid && (!settings || settings.status === 'off')) {
            settings = await getChatbotSettings(chatJid, isGroup ? groupName : pushName, isGroup ? 'group' : 'private');
        }
        if (!settings || settings.status === 'off' || isSuperUser) return;

        const text = getMessageText(message.message);
        if (!text) return;

        let shouldRespond = false;
        let cleanMessage = text;
        if (isGroup) {
            const recentConversation = await getConversationHistory(chatJid, 1);
            const relatedToBot = botMentioned(message, client) ||
                quotedMessageRelatesToBot(message, client) ||
                (recentConversation.length > 0 && looksLikeChatbotFollowUp(text));
            shouldRespond = settings.trigger === 'all' || (settings.trigger === 'mention' && relatedToBot);
            if (shouldRespond) cleanMessage = text.replace(/\s+/g, ' ').trim();
        } else {
            shouldRespond = settings.trigger === 'dm' || settings.trigger === 'all';
        }
        if (!shouldRespond || !cleanMessage) return;

        const members = isGroup ? (groupInfo?.participants || []) : [];
        const memberLines = members.map(member => {
            const jid = member.id || member.pn || member.jid || member.lid;
            const name = member.notify || member.name || member.username || String(jid).split('@')[0];
            return jid ? `- ${name}: ${jid}` : null;
        }).filter(Boolean).join('\n');
        const groupContext = isGroup
            ? `Group: ${groupName || 'WhatsApp group'}\nMembers available for an occasional harmless joke tag:\n${memberLines || '(none)'}`
            : `Private conversation with ${pushName || 'the user'}.`;

        const userJid = isGroup
            ? (message.key?.participantPn || message.key?.participantAlt || message.key?.participant || sender)
            : (message.key?.remoteJidAlt || message.key?.remoteJid || sender);
        const answer = await getAIResponse(cleanMessage, chatJid, userJid, groupContext);
        if (!answer) return;
        const rendered = renderBotMentions(answer, members);
        const finalReply = isGroup ? ensureRequestedMemberMentions(rendered, cleanMessage, members) : rendered;
        await client.sendMessage(from, { text: finalReply.text, mentions: finalReply.mentions }, { quoted: message });
        await saveConversation(chatJid, userJid, cleanMessage, finalReply.text, 'text');
    } catch (error) {
        console.error('Chatbot handler error:', error);
    }
}

//========================================================================================================================

//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
async function forwardMediaToInbox(client, message) {
    try {


        const content = message.message?.ephemeralMessage?.message
                      || message.message?.viewOnceMessage?.message
                      || message.message?.viewOnceMessageV2?.message
                      || message.message?.deviceSentMessage?.message
                      || message.message
                      || {};
        const text = content.conversation ||
                    content.extendedTextMessage?.text || '';


        const contextInfo = content.extendedTextMessage?.contextInfo
                          || content.stickerMessage?.contextInfo;
        const chatJid = contextInfo?.remoteJid || message.key?.remoteJid || '';


        let quotedMsg = content.extendedTextMessage?.contextInfo?.quotedMessage
                      || content.stickerMessage?.contextInfo?.quotedMessage;
        let storedStatus = null;


        const hasStatusMarker = contextInfo?.remoteJid === 'status@broadcast'
            || contextInfo?.placeholderKey?.remoteJid === 'status@broadcast'
            || chatJid.includes('status@broadcast');
        if (contextInfo?.stanzaId && (!quotedMsg || !hasStatusMarker)) {
            try {
                if (typeof store !== 'undefined' && store?.loadMessage) {


                    const lookupJids = ['status@broadcast', message.key?.remoteJid, contextInfo.participant]
                        .filter((jid, i, list) => jid && list.indexOf(jid) === i);
                    for (const lookupJid of lookupJids) {
                        const found = await store.loadMessage(lookupJid, contextInfo.stanzaId).catch(() => null);
                        if (found?.message) {
                            if (lookupJid === 'status@broadcast') storedStatus = found;
                            if (!quotedMsg) quotedMsg = found.message;
                            break;
                        }
                    }
                }
            } catch {}
        }
        const isStatusReply = hasStatusMarker || !!storedStatus?.message;


        const quotedInner = quotedMsg?.viewOnceMessageV2?.message
            || quotedMsg?.viewOnceMessage?.message
            || quotedMsg?.ephemeralMessage?.message
            || quotedMsg;
        const hasQuotedMedia = !!(quotedInner?.imageMessage || quotedInner?.videoMessage
            || quotedInner?.audioMessage || quotedInner?.documentMessage
            || quotedInner?.stickerMessage);
        const chatKeyJid = message.key?.remoteJid || '';
        const isOwnStickerSave = !!content.stickerMessage
            && !!message.key?.fromMe
            && hasQuotedMedia;
        const isStickerReply = !!content.stickerMessage && (isStatusReply || isOwnStickerSave);

        if (content.stickerMessage && contextInfo?.quotedMessage && !isStickerReply) {
            console.log(`[StatusSave] Sticker reply not saved - not a status reply (contextInfo.remoteJid = ${contextInfo?.remoteJid || 'none'}, chat = ${chatKeyJid || 'none'}, fromMe = ${!!message.key?.fromMe}). Status replies only.`);
        }


        const triggers = ['send', 'nice', 'wow', '😍', 'save', '🤗', 'adorable', '❤️', 'lovely'];
        const matchedText = !!text && triggers.some(trigger => text.toLowerCase().includes(trigger.toLowerCase()));

        if (!matchedText && !isStickerReply) return;

        if (!quotedMsg) {
            if (content.stickerMessage) {
                console.log('[StatusSave] Sticker reply carried no quoted message - nothing to save.');
            }
            return;
        }


        if (quotedMsg.viewOnceMessageV2) {
            quotedMsg = quotedMsg.viewOnceMessageV2.message;
        } else if (quotedMsg.viewOnceMessage) {
            quotedMsg = quotedMsg.viewOnceMessage.message;
        } else if (quotedMsg.ephemeralMessage) {
            quotedMsg = quotedMsg.ephemeralMessage.message;
        }

        const ownerJid = client.user.id;


        if (quotedMsg.imageMessage) {
            const buffer = await downloadMediaMessage(
                { message: { imageMessage: quotedMsg.imageMessage } },
                'buffer',
                {},
                { reuploadRequest: client.updateMediaMessage, logger: console }
            );
            const caption = quotedMsg.imageMessage.caption || '';
            await client.sendMessage(ownerJid, { image: buffer, caption }, { quoted: message });
        }
        else if (quotedMsg.videoMessage) {
            const buffer = await downloadMediaMessage(
                { message: { videoMessage: quotedMsg.videoMessage } },
                'buffer',
                {},
                { reuploadRequest: client.updateMediaMessage, logger: console }
            );
            const caption = quotedMsg.videoMessage.caption || '';
            await client.sendMessage(ownerJid, { video: buffer, caption }, { quoted: message });
        }
        else if (quotedMsg.audioMessage) {
            const buffer = await downloadMediaMessage(
                { message: { audioMessage: quotedMsg.audioMessage } },
                'buffer',
                {},
                { reuploadRequest: client.updateMediaMessage, logger: console }
            );
            const caption = quotedMsg.audioMessage.caption || '';
            await client.sendMessage(ownerJid, { audio: buffer, mimetype: 'audio/mpeg', caption }, { quoted: message });
        }
        else if (quotedMsg.documentMessage) {
            const buffer = await downloadMediaMessage(
                { message: { documentMessage: quotedMsg.documentMessage } },
                'buffer',
                {},
                { reuploadRequest: client.updateMediaMessage, logger: console }
            );
            const fileName = quotedMsg.documentMessage.fileName || 'document';
            const caption = quotedMsg.documentMessage.caption || '';
            await client.sendMessage(ownerJid, {
                document: buffer,
                fileName: fileName,
                mimetype: quotedMsg.documentMessage.mimetype,
                caption
            }, { quoted: message });
        }
        else if (quotedMsg.stickerMessage) {
            const buffer = await downloadMediaMessage(
                { message: { stickerMessage: quotedMsg.stickerMessage } },
                'buffer',
                {},
                { reuploadRequest: client.updateMediaMessage, logger: console }
            );
            await client.sendMessage(ownerJid, { sticker: buffer }, { quoted: message });
        }

        if (isStickerReply && (quotedMsg.imageMessage || quotedMsg.videoMessage || quotedMsg.audioMessage || quotedMsg.documentMessage || quotedMsg.stickerMessage)) {
            console.log(`[StatusSave] Saved status media to inbox (sticker reply${isStatusReply ? '' : ', own-sticker fallback - no status marker arrived'}, status by ${contextInfo?.participant || message.key?.remoteJid || 'unknown'})`);
        }

    } catch (error) {
        console.error('Forward media error:', error);
    }
}
//========================================================================================================================

//========================================================================================================================

//========================================================================================================================

//========================================================================================================================

//========================================================================================================================
async function detectAndDownloadSocialMedia(client, message) {
    try {
        const settings = await getSettings();
        if (settings.autosocialdownload !== 'true') return;

        const from = message.key.remoteJid;
        if (from === blockedGroupJid) {
            console.log(`⛔ Social media download blocked in group: ${from}`);
            return;
        }

        if (from === 'status@broadcast') return;

        const text = message.message?.conversation ||
                     message.message?.extendedTextMessage?.text ||
                     message.message?.imageMessage?.caption || '';
        if (!text) return;

        const patterns = {
            tiktok: /(?:https?:\/\/)?(?:www\.)?(?:tiktok\.com\/(?:@[\w.-]+\/video\/\d+|t\/[\w-]+|v\/\d+)|(?:vm|vt)\.tiktok\.com\/[\w-]+)/i,
            instagram: /(?:https?:\/\/)?(?:www\.)?(?:instagram\.com\/(?:reel|p|tv)\/[\w-]+)/i,
            facebook: /(?:https?:\/\/)?(?:www\.)?(?:facebook\.com\/(?:watch\?v=\d+|share\/[\w]+\/[\w]+|reel\/\d+)|fb\.watch\/[\w]+)/i,
            twitter: /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com\/[\w]+\/status\/\d+|x\.com\/[\w]+\/status\/\d+)/i
        };

        let platform = null;
        let url = null;

        for (const [key, pattern] of Object.entries(patterns)) {
            const match = text.match(pattern);
            if (match) {
                platform = key;
                url = match[0];
                break;
            }
        }

        if (!platform || !url) return;


        const apiEndpoints = {
            tiktok: `${apiUrl}/download/tiktokdl3?url=${encodeURIComponent(url)}`,
            facebook: `${apiUrl}/download/fbdl?url=${encodeURIComponent(url)}`,
            instagram: `${apiUrl}/download/instagramdl?url=${encodeURIComponent(url)}`,
            twitter: `${apiUrl}/download/twitter?url=${encodeURIComponent(url)}`
        };

        const downloadUrl = apiEndpoints[platform];
        if (!downloadUrl) return;

        try {
            const response = await axios.get(downloadUrl);

            if (response.data) {
                if (response.data.status === true && response.data.result) {
                    const videoUrl = response.data.result;
                    await client.sendMessage(from, {
                        video: { url: videoUrl }
                    }, { quoted: message });
                    console.log(`✅ Sent ${platform} video from: ${url}`);
                }
            }
        } catch (error) {
            console.error(`${platform} download error:`, error.message);
        }

    } catch (error) {
        console.error('Auto social download error:', error.message);
    }
}
//========================================================================================================================


//========================================================================================================================
function isStatusMention(message) {
    return !!message?.groupStatusMentionMessage;
}


async function detectAndHandleStatusMention(client, message, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const settings = await getAntiStatusMentionSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;

       if (isAdmin || isSuperAdmin) return;


        if (!isStatusMention(message.message)) return;


        await client.sendMessage(from, { delete: message.key });


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for sending status mention!`,
                mentions: [sender]
            });
            resetStatusWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Status mention deleted!`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementStatusWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for status mentions!`,
                    mentions: [sender]
                });
                resetStatusWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! No status mentions allowed!`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-status-mention error:', error);
    }
}

//========================================================================================================================

//========================================================================================================================
function isStatusPost(message) {


    const wanted = ['groupStatusMessage', 'groupStatusMessageV2'];
    const walk = (node, depth) => {
        if (!node || typeof node !== 'object' || depth > 5) return false;
        for (const key of Object.keys(node)) {
            if (wanted.includes(key)) return true;
            const child = node[key];
            if (child && typeof child === 'object' && !Buffer.isBuffer(child) && !(child instanceof Uint8Array)) {
                if (walk(child, depth + 1)) return true;
            }
        }
        return false;
    };
    return walk(message, 0);
}

async function detectAndHandleStatusPost(client, message, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser, senderOverride) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = senderOverride || message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');

        if (!isGroup) return;

        const settings = await getAntiStatusPostSettings(from);
        if (!settings || settings.status === 'off') {
            console.log(`[AntiStatusPost] Group status post from ${sender} in ${from} NOT handled: the feature is ${settings ? 'OFF' : 'without settings'} in this group.`);
            return;
        }

        if (isSuperUser) {
            console.log(`[AntiStatusPost] Group status post from ${sender} in ${from} NOT handled: poster is a superuser (exempt).`);
            return;
        }
        if (isAdmin || isSuperAdmin) {
            console.log(`[AntiStatusPost] Group status post from ${sender} in ${from} NOT handled: poster is a group admin (exempt).`);
            return;
        }

        if (!isBotAdmin) {
            console.log(`[AntiStatusPost] Group status post from ${sender} in ${from} NOT handled: the bot is not a group admin in this group.`);
            return;
        }

        if (!isStatusPost(message.message)) return;

        console.log(`[AntiStatusPost] Acting on group status post from ${sender} in ${from} (action: ${settings.action}).`);


        await client.sendMessage(from, {
            delete: {
                remoteJid: from,
                fromMe: false,
                id: message.key.id,
                participant: message.key.participant || sender
            }
        }).catch((e) => console.error('Anti-status-post delete failed:', e?.message || e));

        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove').catch((e) => console.error('Anti-status-post remove failed:', e?.message || e));
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for posting a status to the group!`,
                mentions: [sender]
            });
            resetStatusPostWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Status post deleted! Posting status to this group is not allowed.`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementStatusPostWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove').catch((e) => console.error('Anti-status-post remove failed:', e?.message || e));
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for posting status to the group!`,
                    mentions: [sender]
                });
                resetStatusPostWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! No posting status to this group!`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-status-post error:', error);
    }
}


//========================================================================================================================

//========================================================================================================================
async function detectAndHandleAutoBlock(client, message, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;


        if (from.endsWith('@g.us') || from === 'status@broadcast') return;


        const text = message.message?.conversation ||
                    message.message?.extendedTextMessage?.text ||
                    message.message?.imageMessage?.caption || '';

        if (!text) return;


        const settings = await getAutoBlockSettings();


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;


        const triggerWordsList = await getTriggerWords();
        const triggerWords = triggerWordsList.map(w => w.word);

        if (triggerWords.length === 0) return;


        const hasTrigger = containsTriggerWord(text, triggerWords);

        if (!hasTrigger) return;


        if (settings.action === 'block') {

            await client.updateBlockStatus(from, 'block');


            if (settings.block_message) {
                await client.sendMessage(from, { text: settings.block_message });
            }

            console.log(`🔨 Auto-blocked ${from} for trigger word in DM`);
        }
        else if (settings.action === 'delete') {

            await client.sendMessage(from, { delete: message.key });
            console.log(`🗑️ Deleted trigger message from ${from}`);
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementBlockWarnCount(from);

            if (warnCount >= settings.warn_limit) {

                await client.updateBlockStatus(from, 'block');

                if (settings.block_message) {
                    await client.sendMessage(from, { text: settings.block_message });
                }

                console.log(`🔨 Auto-blocked ${from} after ${warnCount} warnings`);
                resetBlockWarnCount(from);
            } else {

                const warningMsg = `⚠️ Warning ${warnCount}/${settings.warn_limit}\n\nYour message contained prohibited content. Further violations will result in a block.`;
                await client.sendMessage(from, { text: warningMsg });


                await client.sendMessage(from, { delete: message.key });

                console.log(`⚠️ Warning ${warnCount}/${settings.warn_limit} sent to ${from}`);
            }
        }

    } catch (error) {
        console.error('Auto-block error:', error);
    }
}
//========================================================================================================================


async function detectAndHandleBot(client, message, isAdmin, isSuperAdmin, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const settings = await getAntiBotSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;
        if (isAdmin || isSuperAdmin) return;


        const msgId = message.key?.id;
        if (!msgId) return;


        const isBot = msgId.startsWith('3EB0');
        if (!isBot) return;


        await client.sendMessage(from, { delete: message.key });


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for sending bot messages!`,
                mentions: [sender]
            });
            resetBotWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Bot message deleted! No bots allowed!`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementBotWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for sending bot messages!`,
                    mentions: [sender]
                });
                resetBotWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! No bot messages allowed in this group!`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-bot error:', error);
    }
}


//========================================================================================================================
async function detectAndHandleBadWords(client, message, isSuperUser, isBotAdmin, isAdmin) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const text = message.message?.conversation ||
                    message.message?.extendedTextMessage?.text ||
                    message.message?.imageMessage?.caption ||
                    message.message?.videoMessage?.caption || '';

        if (!text) return;


        const settings = await getAntiBadSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;
        if (isAdmin || isSuperAdmin) return;


        const badWordsList = await getBadWords(from);
        const badWordObjects = badWordsList.map(w => w.word);

        if (badWordObjects.length === 0) return;


        const hasBadWord = containsBadWord(text, badWordObjects, settings.filter_type);

        if (!hasBadWord) return;


        await client.sendMessage(from, { delete: message.key });


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for using inappropriate language!`,
                mentions: [sender]
            });
            resetBadWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Message deleted! Inappropriate language is not allowed.`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementBadWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for inappropriate language!`,
                    mentions: [sender]
                });
                resetBadWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! Please refrain from using inappropriate language.`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-bad words error:', error);
    }
}
//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
async function detectAndHandleSticker(client, message, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;
        if (isAdmin || isSuperAdmin) return;


        const isSticker = !!message.message?.stickerMessage;
        if (!isSticker) return;


        const settings = await getAntiStickerSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;


        await client.sendMessage(from, { delete: message.key });


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for sending stickers!`,
                mentions: [sender]
            });
            resetStickerWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Sticker deleted! No stickers allowed!`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementStickerWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for sending stickers!`,
                    mentions: [sender]
                });
                resetStickerWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! No stickers allowed in this group!`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-sticker error:', error);
    }
}


//========================================================================================================================

//========================================================================================================================
async function detectAndHandleTag(client, message, isSuperUser, isBotAdmin, isAdmin) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        let mentionedCount = mentionedJid.length;


        const text = message.message?.extendedTextMessage?.text || message.message?.conversation || '';
        const hasAllTag = text.toLowerCase().includes('@all');


        if (hasAllTag) {

            try {
                const groupMetadata = await keithGroupMetadata(client, from);
                const participants = groupMetadata.participants;

                const allCount = participants.filter(p => p.id !== sender).length;
                mentionedCount = Math.max(mentionedCount, allCount);
            } catch (err) {
                console.error('Error getting group metadata:', err);

                if (mentionedCount === 0) mentionedCount = 1;
            }
        }


        if (mentionedCount === 0) return;


        const settings = await getAntiTagSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;
        if (isAdmin || isSuperAdmin) return;


        const allowedMentions = settings.allowed_mentions || 0;
        if (mentionedCount <= allowedMentions) return;


        await client.sendMessage(from, { delete: message.key });


        let mentionList = '';
        let allMentions = [sender];

        if (hasAllTag && mentionedJid.length === 0) {
            mentionList = '@all';
        } else {
            mentionList = mentionedJid.map(jid => `@${jid.split('@')[0]}`).join(', ');
            allMentions = [sender, ...mentionedJid];
        }


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for ${hasAllTag ? 'using @all' : `tagging ${mentionedCount} people`}! (Limit: ${allowedMentions})`,
                mentions: [sender]
            });
            resetTagWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Message deleted! ${hasAllTag ? '@all is not allowed' : `Tagging limited to ${allowedMentions} mention(s) per message.`}`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementTagWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings for ${hasAllTag ? 'using @all' : 'excessive tagging'}!`,
                    mentions: [sender]
                });
                resetTagWarnCount(from, sender);
            } else {
                const warningText = hasAllTag
                    ? `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! @all is not allowed.`
                    : `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! Tagging limited to ${allowedMentions} mention(s) per message.\nYou tagged: ${mentionList}`;

                await client.sendMessage(from, {
                    text: warningText,
                    mentions: allMentions
                });
            }
        }

    } catch (error) {
        console.error('Anti-tag error:', error);
    }
}


//========================================================================================================================

//========================================================================================================================
async function detectAndHandleSpam(client, message, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const settings = await getAntiSpamSettings(from);


        if (!settings || settings.status === 'off') return;


        if (settings.exempt_admins && (isAdmin || isSuperAdmin)) return;


        if (isSuperUser) return;


        addUserMessage(from, sender);


        const msgCount = getUserMessageCount(from, sender, settings.time_window);


        if (msgCount <= settings.message_limit) return;


        if (!isBotAdmin) {
            await client.sendMessage(from, {
                text: `⚠️ Spam detected from @${sender.split('@')[0]}! (${msgCount} msgs in ${settings.time_window}s)\nPromote me to admin to take action.`,
                mentions: [sender]
            });
            return;
        }


        try {


            await client.sendMessage(from, { delete: message.key });
        } catch (err) {
            console.error('Error deleting spam message:', err);
        }


        if (settings.action === 'remove' || settings.action === 'kick') {

            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for spamming! (${msgCount} msgs in ${settings.time_window}s)`,
                mentions: [sender]
            });


            clearUserMessages(from, sender);
            resetSpamWarnCount(from, sender);
        }
        else if (settings.action === 'delete') {

            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Spam detected! (${msgCount} msgs in ${settings.time_window}s)\nSlow down!`,
                mentions: [sender]
            });


            clearUserMessages(from, sender);
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementSpamWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {

                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} spam warnings!`,
                    mentions: [sender]
                });


                clearUserMessages(from, sender);
                resetSpamWarnCount(from, sender);
            } else {

                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}!\nSpam detected: ${msgCount} msgs in ${settings.time_window}s.\nSlow down or you'll be removed!`,
                    mentions: [sender]
                });


                clearUserMessages(from, sender);
            }
        }

    } catch (error) {
        console.error('Anti-spam error:', error);
    }
}
//========================================================================================================================


//========================================================================================================================


function isAnyLink(text) {
    if (!text) return false;
    const linkPattern = /https?:\/\/[^\s]+/gi;
    return linkPattern.test(text);
}


async function detectAndHandleLinks(client, message, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser) {
    try {
        if (!message?.message || message.key.fromMe) return;

        const from = message.key.remoteJid;
        const sender = message.key.participant || message.key.remoteJid;
        const isGroup = from.endsWith('@g.us');


        if (!isGroup) return;


        const settings = await getAntiLinkSettings(from);


        if (!settings || settings.status === 'off') return;


        if (isSuperUser) return;

        const text = message.message?.conversation ||
                    message.message?.extendedTextMessage?.text ||
                    message.message?.imageMessage?.caption || '';

        if (!text || !isAnyLink(text)) return;
        if (isAdmin || isSuperAdmin) return;


        await client.sendMessage(from, { delete: message.key });


        if (settings.action === 'remove') {
            await client.groupParticipantsUpdate(from, [sender], 'remove');
            await client.sendMessage(from, {
                text: `🚫 @${sender.split('@')[0]} removed for sending links!`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'delete') {
            await client.sendMessage(from, {
                text: `🗑️ @${sender.split('@')[0]} - Link deleted!`,
                mentions: [sender]
            });
        }
        else if (settings.action === 'warn') {
            const warnCount = incrementWarnCount(from, sender);

            if (warnCount >= settings.warn_limit) {
                await client.groupParticipantsUpdate(from, [sender], 'remove');
                await client.sendMessage(from, {
                    text: `🚫 @${sender.split('@')[0]} removed after ${warnCount} warnings!`,
                    mentions: [sender]
                });
                resetWarnCount(from, sender);
            } else {
                await client.sendMessage(from, {
                    text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${sender.split('@')[0]}! No links allowed!`,
                    mentions: [sender]
                });
            }
        }

    } catch (error) {
        console.error('Anti-link error:', error);
    }
}
//========================================================================================================================
//========================================================================================================================

const PORT = process.env.PORT || 3000;
const app = express();
let client;


const publicDir = path.join(__dirname, "public");
if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
}

app.use(express.static("public"));
app.get("/", (req, res) => res.sendFile(__dirname + "/public/index.html"));
app.listen(PORT, () => KeithLogger.info(`Server Running on Port: ${PORT}`));

const sessionDir = path.join(__dirname, "session");

loadSession();

let store;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 50;
const RECONNECT_DELAY = 5000;


let botSettings = {};


function getCurrentPrefix() {
    const p = botSettings && botSettings.prefix;
    return typeof p === 'string' ? p : botPrefix;
}

async function loadBotSettings() {
    try {
        botSettings = await getSettings();
        KeithLogger.success('Bot settings loaded from database');
    } catch (error) {
        KeithLogger.error('Error loading bot settings:', error);

        botSettings = {
            prefix: botPrefix,
            author: author,
            url: url,
            gurl: gurl,
            timezone: timezone,
            botname: botname,
            packname: packname,
            mode: mode
        };
    }
}


const keithGroupMetaCache = new Map();
async function keithGroupMetadata(client, jid) {
    const hit = keithGroupMetaCache.get(jid);
    if (hit && Date.now() - hit.at < 30000) return hit.meta;
    const meta = await client.groupMetadata(jid);
    if (meta) {
        keithGroupMetaCache.set(jid, { at: Date.now(), meta });
        if (keithGroupMetaCache.size > 200) {
            keithGroupMetaCache.delete(keithGroupMetaCache.keys().next().value);
        }
    }
    return meta;
}

async function startKeith() {
    try {

        await loadBotSettings();

        let version;
        try {
            const live = await fetchLatestWaWebVersion();
            version = live.version;
        } catch {
            version = (await fetchLatestBaileysVersion()).version;
        }
        const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

        if (store) {
            store.destroy();
        }
        store = new keithStore();

        const keithSock = {
            version,
            logger: pino({ level: "silent" }),


            browser: state.creds.registered
                ? Browsers.android('13')
                : Browsers.ubuntu('Chrome'),
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" }))
            },


            getMessage: async (key) => {
                if (store) {
                    const msg = store.loadMessage(key.remoteJid, key.id)
                        || (key.remoteJidAlt ? store.loadMessage(key.remoteJidAlt, key.id) : null);
                    return msg?.message || undefined;
                }
                return undefined;
            },
            connectTimeoutMs: 60000,
            defaultQueryTimeoutMs: 60000,
            keepAliveIntervalMs: 10000,
            markOnlineOnConnect: false,
            syncFullHistory: false,
            generateHighQualityLinkPreview: false,
            patchMessageBeforeSending: (message) => {
                const requiresPatch = !!(
                    message.buttonsMessage ||
                    message.templateMessage ||
                    message.listMessage
                );
                if (requiresPatch) {
                    message = {
                        viewOnceMessage: {
                            message: {
                                messageContextInfo: {
                                    deviceListMetadataVersion: 2,
                                    deviceListMetadata: {},
                                },
                                ...message,
                            },
                        },
                    };
                }
                return message;
            }
        };

        client = keithConnect(keithSock);


        if (client?.ev && typeof client.ev.buffer === 'function') {
            client.ev.buffer = () => {};
        }

        client.ev.on('messages.upsert', async ({ messages }) => {
            for (const m of messages || []) {
                try {
                    if (!m?.message || !m?.key) continue;
                    const inner = m.message?.ephemeralMessage?.message || m.message?.viewOnceMessage?.message || m.message?.viewOnceMessageV2?.message || m.message;
                    const rawSender = m.key.participant || m.key.remoteJid;
                    const senderLid = rawSender && String(rawSender).endsWith('@lid') ? rawSender : undefined;
                    let senderPn = m.key.participantPn || m.key.remoteJidAlt || m.key.senderPn ||
                        (rawSender && String(rawSender).endsWith('@s.whatsapp.net') ? rawSender : null);
                    if (!senderPn && senderLid && keithResolveJid) {
                        senderPn = await keithResolveJid(client, m, senderLid).catch(() => null);
                    }
                    KeithLogger.logMessage({
                        isGroup: m.key.remoteJid.endsWith('@g.us'),
                        isBroadcast: m.key.remoteJid === 'status@broadcast',
                        isChannel: m.key.remoteJid.endsWith('@newsletter'),
                        chat: m.key.remoteJid,
                        pushName: m.pushName || 'Unknown User',
                        senderName: m.pushName || 'Unknown User',
                        sender: senderPn || rawSender,
                        senderPn: senderPn || undefined,
                        senderLid,
                        remoteJid: m.key.remoteJid || m.key.senderPn || m.key.participant || m.key.participantPn,
                        mtype: getContentType(inner),
                        text: inner?.conversation ||
                             inner?.extendedTextMessage?.text ||
                             inner?.imageMessage?.caption ||
                             inner?.videoMessage?.caption ||
                             inner?.documentMessage?.caption ||
                             (inner?.imageMessage ? '[Image]' :
                              inner?.videoMessage ? '[Video]' :
                              inner?.audioMessage ? '[Audio]' :
                              inner?.documentMessage ? '[Document]' :
                              inner?.stickerMessage ? '[Sticker]' : '')
                    });
                } catch (logError) {
                    KeithLogger.warning("Failed to log message:", logError);
                }
            }
        });


const { randomBytes } = require('node:crypto');

const STATUS_JID = 'status@broadcast';
const DAY = 24 * 60 * 60 * 1000;
const enabled = value => value === true || value === 'true' || value === 'on';


function accountJid(value) {
    if (typeof value !== 'string') return null;
    const match = value.match(/^(\d+)(?::\d+)?@(s\.whatsapp\.net|c\.us|lid)$/);
    if (!match) return null;
    return `${match[1]}@${match[2] === 'c.us' ? 's.whatsapp.net' : match[2]}`;
}

function phoneJid(value) {
    const jid = accountJid(value);
    if (jid) return jid.endsWith('@s.whatsapp.net') ? jid : null;
    if (typeof value !== 'string' || !/^\+?[\d\s().-]+$/.test(value)) return null;
    const digits = value.replace(/\D/g, '').replace(/^0+/, '');
    return digits ? `${digits}@s.whatsapp.net` : null;
}

function describeStatusError(error) {
    const code = error?.output?.statusCode || error?.statusCode || error?.code || 'SEND_FAILED';
    const message = error?.message || (typeof error === 'string' ? error : 'Unknown send error');
    return `${code}: ${message}`.replace(/[\r\n]+/g, ' ').slice(0, 300);
}

function statusPayload(message) {
    for (let depth = 0; message && depth < 5; depth++) {
        const wrapped = message.ephemeralMessage || message.viewOnceMessage || message.viewOnceMessageV2;
        if (!wrapped) break;
        message = wrapped.message;
    }
    const control = new Set(['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage', 'messageContextInfo']);
    return message && Object.entries(message).some(([type, value]) => value != null && !control.has(type));
}


function statusEntry(msg, client, now = Date.now()) {
    if (msg?.key?.remoteJid !== STATUS_JID || msg.key.fromMe || !msg.key.id) return null;
    if (!statusPayload(msg.message) &&
        !(!msg.message && [2, 'CIPHERTEXT'].includes(msg.messageStubType))) return null;
    const rawAuthor = msg.key.participant || msg.participant || msg.key.participantLid ||
        msg.key.participantPn;
    const author = accountJid(rawAuthor);
    if (!author) return null;
    const own = [client.user?.id, client.user?.lid].map(accountJid).filter(Boolean);
    const aliases = [author, msg.key.participantAlt, msg.key.participantLid,
        msg.key.participantPn, msg.key.remoteJidAlt, msg.key.senderPn].map(accountJid).filter(Boolean);
    if (aliases.some(jid => own.includes(jid))) return null;
    const timestamp = Number(msg.messageTimestamp || 0) * 1000;
    const expires = timestamp > 0 ? timestamp + DAY : now + DAY;
    if (expires <= now) return null;
    const key = { ...msg.key, participant: msg.key.participant || rawAuthor };
    return { author, key, expires, id: JSON.stringify([author, key.id]), aliases };
}

function statusMessageFromStanza(node) {
    const attrs = node?.attrs || {};
    const rawAuthor = attrs.from === STATUS_JID ? attrs.participant : attrs.from;
    if (!attrs.id || !accountJid(rawAuthor)) return null;
    const key = {
        remoteJid: STATUS_JID,
        id: String(attrs.id),
        fromMe: false,
        participant: rawAuthor
    };
    const optionalKeys = {
        participantPn: attrs.participant_pn || attrs.participantPn,
        participantLid: attrs.participant_lid || attrs.participantLid,
        participantAlt: attrs.participant_alt || attrs.participantAlt,
        remoteJidAlt: attrs.remote_jid_alt || attrs.remoteJidAlt,
        senderPn: attrs.sender_pn || attrs.senderPn
    };
    for (const [keyName, value] of Object.entries(optionalKeys)) {
        if (accountJid(value)) key[keyName] = value;
    }
    const timestamp = Number(attrs.t);
    return {
        key,
        messageStubType: 'CIPHERTEXT',
        messageTimestamp: Number.isFinite(timestamp) ? timestamp : 0
    };
}


function createStatusAction(client, {
    getSettings, state = new Map(), now = Date.now, onError = () => {},
    onDiagnostic = () => {}, setting, stage, perform, minInterval = 0,
    sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
}) {
    const pending = new Map();
    let stopped = false;
    let tail = Promise.resolve();
    let lastAction = null;
    const handleUpsert = ({ messages = [] } = {}) => {
        if (stopped) return Promise.resolve();
        for (const [id, expires] of state) {
            if (expires <= now() || state.size > 2000) state.delete(id);
        }
        const jobs = [];
        for (const msg of messages) {
            const entry = statusEntry(msg, client, now());
            if (!entry) continue;
            if (state.has(entry.id)) continue;
            if (pending.has(entry.id)) {
                jobs.push(pending.get(entry.id));
                continue;
            }
            const job = tail.catch(() => {}).then(async () => {
                if (stopped || entry.expires <= now()) return;
                if (lastAction !== null) {
                    const wait = Math.max(0, lastAction + minInterval - now());
                    if (wait) await sleep(wait);
                }
                if (stopped || entry.expires <= now()) return;
                const settings = await getSettings();
                if (stopped) return;
                if (!enabled(settings[setting])) {
                    onDiagnostic(stage, 'disabled');
                    return;
                }
                lastAction = now();
                const sent = await perform(entry, settings);
                if (!stopped && sent !== false) {
                    state.set(entry.id, entry.expires);
                    onDiagnostic(stage, 'success');
                }
            }).catch(error => onError(error, stage))
                .finally(() => pending.delete(entry.id));
            pending.set(entry.id, job);
            tail = job;
            jobs.push(job);
        }
        return Promise.allSettled(jobs);
    };
    const handleStatusStanza = node => {
        const message = statusMessageFromStanza(node);
        return message ? handleUpsert({ messages: [message] }) : Promise.resolve();
    };
    const stop = () => { stopped = true; };
    return { handleUpsert, handleStatusStanza, stop };
}

function createStatusViewer(client, options) {
    return createStatusAction(client, {
        ...options, setting: 'autoviewStatus', stage: 'view',
        perform: entry => client.readMessages([entry.key])
    });
}

function createStatusResponder(client, options) {
    return createStatusAction(client, {
        minInterval: 2000, ...options, setting: 'autoReplyStatus', stage: 'reply',
        perform: async (entry, settings) => {
            const text = settings.statusReplyText;
            if (typeof text !== 'string' || !text.trim()) return false;
            const recipient = entry.aliases.find(jid => jid.endsWith('@lid')) || entry.author;
            const result = await client.sendMessage(recipient, { text });
            if (!result) throw Object.assign(new Error('Empty status reply send result'), {
                code: 'EMPTY_SEND_RESULT'
            });
        }
    });
}


function createStatusReactor(client, {
    getSettings, state = new Map(),
    now = Date.now, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
    random = Math.random, onError = () => {}, onDiagnostic = () => {},
    minInterval = 2000, maxPerMinute = 15, maxAttempts = 3, ackTimeout = 15000
}) {
    const pending = new Map();
    const acknowledgements = new Map();
    const sentAt = [];
    let tail = Promise.resolve();
    let stopped = false;
    let lastAttempt = null;


    const canObserveAcks = typeof client.ws?.on === 'function';
    function handleAck({ attrs = {} } = {}) {
        const waiter = acknowledgements.get(attrs.id);
        if (!waiter) return;
        const code = Number(attrs.error || 0);
        if (code) {
            waiter.reject(Object.assign(new Error(`WhatsApp rejected the status reaction (${code})`), {
                code: `STATUS_ACK_${code}`, statusCode: code
            }));
        } else {
            waiter.resolve();
        }
    }
    if (canObserveAcks) client.ws.on('CB:ack,class:message', handleAck);

    function expectAck(id) {
        if (!canObserveAcks) return { promise: Promise.resolve(), cancel() {} };
        let timer;
        const promise = new Promise((resolve, reject) => {
            const finish = fn => value => {
                clearTimeout(timer);
                acknowledgements.delete(id);
                fn(value);
            };
            const waiter = { resolve: finish(resolve), reject: finish(reject) };
            acknowledgements.set(id, waiter);
            timer = setTimeout(() => waiter.reject(Object.assign(
                new Error('WhatsApp did not acknowledge the status reaction in time'),
                { code: 'STATUS_ACK_TIMEOUT' }
            )), ackTimeout);
        });
        promise.catch(() => {});
        return { promise, cancel() { clearTimeout(timer); acknowledgements.delete(id); } };
    }

    function prune() {
        for (const [id, record] of state) {
            if (!pending.has(id) && (record.expires <= now() || state.size > 2000)) state.delete(id);
        }
    }

    async function pace() {
        while (!stopped) {
            while (sentAt.length && now() - sentAt[0] >= 60000) sentAt.shift();
            const wait = Math.max(
                0,
                lastAttempt === null ? 0 : lastAttempt + minInterval - now(),
                sentAt.length >= maxPerMinute ? sentAt[0] + 60000 - now() : 0
            );
            if (!wait) return;
            await sleep(wait);
        }
    }

    async function refreshSessions(target, self) {
        if (typeof client.getUSyncDevices !== 'function' || typeof client.assertSessions !== 'function') return;
        const recipients = [...new Set([accountJid(target), accountJid(self)].filter(Boolean))];
        const devices = await client.getUSyncDevices(recipients, false, false);
        const jids = devices.map(device => {
            if (device.jid) {
                return recipients.includes(accountJid(device.jid)) ? device.jid : null;
            }
            const matches = recipients.filter(jid => jid.split('@')[0] === String(device.user));
            const base = device.server
                ? accountJid(`${device.user}@${device.server}`)
                : matches.length === 1 ? matches[0] : null;
            if (!base || !recipients.includes(base)) return null;
            if (device.device != null && (!Number.isSafeInteger(device.device) || device.device < 0)) return null;
            const [user, server] = base.split('@');
            return `${user}${device.device ? `:${device.device}` : ''}@${server}`;
        }).filter(Boolean);
        if (jids.length) await client.assertSessions([...new Set(jids)], true);
    }

    async function routingJid(jid) {
        if (jid.endsWith('@lid')) return jid;


        const lid = accountJid(await client.signalRepository?.lidMapping?.getLIDForPN?.(jid));
        return lid?.endsWith('@lid') ? lid : jid;
    }

    async function react(key, author, recipient, record) {
        if (stopped || record.done || record.expires <= now()) return;
        let settings;
        try {
            settings = await getSettings();
        } catch (error) {
            onError(error, 'settings');
            return;
        }
        if (!enabled(settings.autoLikeStatus)) {
            onDiagnostic('like', 'disabled');
            return;
        }
        const own = accountJid(client.user?.id) || accountJid(client.user?.lid);
        const ownLid = accountJid(client.user?.lid);
        if (author === own || author === ownLid || recipient === own) return;

        for (let attempt = 1; attempt <= maxAttempts && !stopped; attempt++) {
            let acknowledgement;
            let target = recipient;
            let self = own;
            try {
                await pace();
                if (stopped || record.expires <= now()) return;
                settings = await getSettings();
                if (!enabled(settings.autoLikeStatus)) {
                    onDiagnostic('like', 'disabled');
                    return;
                }
                self = accountJid(client.user?.lid) || accountJid(client.user?.id);
                if (!self) throw Object.assign(new Error('Bot not ready'), { code: 'BOT_NOT_READY' });
                target = await routingJid(target);
                self = await routingJid(self);
                if (target === self) return;
                const emojis = String(settings.statusLikeEmojis || '👍')
                    .split(',').map(emoji => emoji.trim()).filter(Boolean);
                if (!record.emoji) record.emoji = emojis[Math.floor(random() * emojis.length)] || '👍';
                lastAttempt = now();
                sentAt.push(lastAttempt);
                onDiagnostic('like', 'attempt');
                acknowledgement = expectAck(record.messageId);
                const result = await client.sendMessage(STATUS_JID, {
                    react: { key: { ...key }, text: record.emoji }
                }, {
                    statusJidList: [...new Set([target, self])],
                    messageId: record.messageId
                });
                if (!result) throw Object.assign(new Error('Empty send result'), { code: 'EMPTY_SEND_RESULT' });
                await acknowledgement.promise;
                record.done = true;
                onDiagnostic('like', 'success');
                return;
            } catch (error) {
                if (stopped) return;
                acknowledgement?.cancel();
                const code = Number(error.output?.statusCode || error.statusCode);
                if ([400, 401, 403, 404, 405, 410, 422].includes(code) || attempt === maxAttempts) {
                    onError(error, 'reaction');
                    return;
                }
                if (/no (?:open )?sessions?/i.test(error.message || '')) {
                    try {
                        await refreshSessions(target, self);
                    } catch (refreshError) {
                        onError(refreshError, 'session refresh');
                    }
                }
                await sleep(attempt * 1000);
            } finally {
                acknowledgement?.cancel();
            }
        }
    }

    function handleUpsert({ messages = [] } = {}) {
        if (stopped) return Promise.resolve();
        prune();
        const jobs = [];
        for (const msg of messages) {
            const entry = statusEntry(msg, client, now());
            if (!entry) continue;
            const { author, expires, id, key } = entry;
            if (pending.has(id)) {
                jobs.push(pending.get(id));
                continue;
            }
            let record = state.get(id);
            if (record?.done) continue;
            if (!record) {
                record = { expires, done: false, messageId: randomBytes(16).toString('hex').toUpperCase() };
                state.set(id, record);
            }


            const lid = [author, msg.key.participantLid, msg.key.participantAlt, msg.key.remoteJidAlt]
                .map(accountJid).find(jid => jid?.endsWith('@lid'));
            const recipient = lid || phoneJid(msg.key.participantPn) ||
                phoneJid(msg.key.participantAlt) || phoneJid(msg.key.remoteJidAlt) ||
                phoneJid(msg.key.senderPn) || author;
            const job = tail.catch(() => {}).then(() => react(key, author, recipient, record))
                .finally(() => { pending.delete(id); prune(); });
            pending.set(id, job);
            tail = job;
            jobs.push(job);
        }
        return Promise.allSettled(jobs);
    }

    function handleStatusStanza(node) {
        const message = statusMessageFromStanza(node);
        return message ? handleUpsert({ messages: [message] }) : Promise.resolve();
    }

    return {
        handleUpsert,
        handleStatusStanza,
        stop() {
            stopped = true;
            if (typeof client.ws?.off === 'function') client.ws.off('CB:ack,class:message', handleAck);
            else client.ws?.removeListener?.('CB:ack,class:message', handleAck);
            for (const waiter of [...acknowledgements.values()]) {
                waiter.reject(Object.assign(new Error('Socket disconnected'), { code: 'STATUS_STOPPED' }));
            }
        }
    };
}

function attachStatusStanzaListener(client, handlers = []) {
    if (typeof client.ws?.on !== 'function') return () => {};
    const onStatus = node => {
        for (const handler of handlers) {
            try {
                const result = handler?.handleStatusStanza?.(node);
                result?.catch?.(() => {});
            } catch (_) {}
        }
    };
    client.ws.on('CB:status', onStatus);
    return () => {
        if (typeof client.ws?.off === 'function') client.ws.off('CB:status', onStatus);
        else client.ws?.removeListener?.('CB:status', onStatus);
    };
}


function attachStatusHandlers(client, { getSettings } = {}) {
    if (typeof getSettings !== 'function') throw new Error('attachStatusHandlers needs getSettings');
    const onError = (error, stage) =>
        console.error(`[AutoStatus:${stage}]`, describeStatusError(error));


    const onDiagnostic = () => {};
    const viewer = createStatusViewer(client, { getSettings, onError, onDiagnostic });
    const reactor = createStatusReactor(client, { getSettings, onError, onDiagnostic });
    const responder = createStatusResponder(client, { getSettings, onError, onDiagnostic });


    const handlers = [viewer, reactor, responder];
    for (const handler of handlers) client.ev.on('messages.upsert', handler.handleUpsert);
    const detachStanza = attachStatusStanzaListener(client, handlers);
    return {
        handlers,
        stop() {
            detachStanza();
            for (const handler of handlers) handler.stop?.();
        }
    };
}


        try {
            attachStatusHandlers(client, { getSettings: getAutoStatusSettings });
        } catch (statusErr) {
            console.error('[AutoStatus] failed to attach:', statusErr);
        }


        client.ev.on('messages.upsert', async ({ messages }) => {
            for (const m of messages || []) {
                try {
                    if (!m?.message || !m?.key || m.key.fromMe) continue;
                    const from = m.key.remoteJid;
                    if (!from?.endsWith('@g.us')) continue;
                    const inner = m.message?.ephemeralMessage?.message || m.message;
                    if (!inner?.groupStatusMentionMessage) continue;
                    const sender = m.key.participant || m.key.remoteJid;
                    let isAdmin = false;
                    let isSuperAdmin = false;
                    try {
                        const meta = await keithGroupMetadata(client, from);
                        const part = meta?.participants?.find((x) => x.id === sender || x.phoneNumber === sender || x.pn === sender);
                        isAdmin = part?.admin === 'admin' || part?.admin === 'superadmin';
                        isSuperAdmin = part?.admin === 'superadmin';
                    } catch {}
                    await detectAndHandleStatusMention(client, { ...m, message: inner }, false, isAdmin, isSuperAdmin, false);
                } catch {}
            }
        });


        client.ev.on('messages.upsert', async ({ messages }) => {
            for (const m of messages || []) {
                try {
                    if (!m?.message || !m?.key || m.key.fromMe) continue;
                    const from = m.key.remoteJid;
                    if (!from?.endsWith('@g.us')) continue;
                    const inner = m.message?.ephemeralMessage?.message || m.message;
                    if (!isStatusPost(m.message)) continue;
                    const senderRaw = m.key.participant || m.key.remoteJid;
                    let senderPn = m.key.participantPn || m.key.remoteJidAlt || senderRaw;
                    if (senderPn?.endsWith('@lid') && keithResolveJid) {
                        senderPn = (await keithResolveJid(client, m, senderPn).catch(() => null)) || senderPn;
                    }
                    let isAdmin = false;
                    let isSuperAdmin = false;
                    let isBotAdmin = false;
                    try {
                        const meta = await keithGroupMetadata(client, from);
                        const match = (x, jid) => !!jid && (x.id === jid || x.phoneNumber === jid || x.pn === jid || x.lid === jid);
                        const part = meta?.participants?.find((x) => match(x, senderRaw) || match(x, senderPn));
                        isAdmin = part?.admin === 'admin' || part?.admin === 'superadmin';
                        isSuperAdmin = part?.admin === 'superadmin';
                        const botJid = jidNormalizedUser(client.user.id);
                        const botPart = meta?.participants?.find((x) => match(x, botJid));
                        isBotAdmin = botPart?.admin === 'admin' || botPart?.admin === 'superadmin';
                    } catch {}
                    console.log(`[AntiStatusPost] Detected a group status post from ${senderPn} in ${from} (poster admin: ${isAdmin || isSuperAdmin}, bot admin: ${isBotAdmin}).`);
                    await detectAndHandleStatusPost(client, { ...m, message: inner }, isBotAdmin, isAdmin, isSuperAdmin, false, senderPn);
                } catch {}
            }
        });


        client.ev.on('messages.upsert', async ({ messages }) => {
            for (const m of messages || []) {
                try {
                    if (!m?.message || !m?.key || m.key.fromMe) continue;
                    const from = m.key.remoteJid;
                    if (!from?.endsWith('@g.us')) continue;
                    const inner = m.message?.ephemeralMessage?.message || m.message;
                    const senderRaw = m.key.participant || m.key.remoteJid;
                    let senderPn = m.key.participantPn || m.key.remoteJidAlt || senderRaw;
                    if (senderPn?.endsWith('@lid') && keithResolveJid) {
                        senderPn = (await keithResolveJid(client, m, senderPn).catch(() => null)) || senderPn;
                    }
                    const devNumbers = ['254748387615', '254110190186', '254796299159', '254752925938', '254786989022', '254743995989'];
                    const isSuperUser = devNumbers.includes((senderPn || '').split('@')[0].split(':')[0]);
                    let isAdmin = false;
                    let isSuperAdmin = false;
                    let isBotAdmin = false;
                    try {
                        const meta = await keithGroupMetadata(client, from);
                        const part = meta?.participants?.find((x) => x.id === senderRaw || x.phoneNumber === senderRaw || x.pn === senderRaw || x.id === senderPn || x.phoneNumber === senderPn);
                        isAdmin = part?.admin === 'admin' || part?.admin === 'superadmin';
                        isSuperAdmin = part?.admin === 'superadmin';
                        const botJid = client.user?.id ? (client.user.id.split(':')[0] + '@s.whatsapp.net') : null;
                        const botPart = meta?.participants?.find((x) => x.id === botJid || x.phoneNumber === botJid || x.pn === botJid || x.id === client.user?.id);
                        isBotAdmin = botPart?.admin === 'admin' || botPart?.admin === 'superadmin';
                    } catch {}
                    await detectAndHandleSpam(client, { ...m, message: inner }, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser);
                } catch {}
            }
        });

        client.ev.on('lid-mapping.update', async ({ lid, pn }) => {
            try {
                if (!lid || !pn) return;

                await client.signalRepository?.lidMapping?.storeLIDPNMappings([
                    { lid, pn }
                ]);

                KeithLogger.info(`Stored LID mapping: ${lid} -> ${pn}`);
            } catch (error) {
                KeithLogger.error('Failed to store LID mapping:', error);
            }
        });

        KeithLogger.setClientInstance(client);

        store.bind(client.ev);

        client.ev.process(async (events) => {
            if (events['creds.update']) {
                await saveCreds();
            }
        });

        try {
            const pluginsPath = path.join(__dirname, "Cmds");
            fs.readdirSync(pluginsPath).forEach((fileName) => {
                if (path.extname(fileName).toLowerCase() === ".js") {
                    try {
                        require(path.join(pluginsPath, fileName));
                    } catch (e) {
                        KeithLogger.error(`Failed to load ${fileName}:`, e);
                    }
                }
            });
        } catch (error) {
            KeithLogger.error("Error reading plugins folder:", error);
        }

        KeithLogger.success("Plugin Files Loaded");

   let lastCallTime = 0;
const callDelay = 5000;

client.ev.on('call', async (callData) => {
    try {
        const settings = await getAntiCallSettings();


        if (!settings.status) return;

        const callId = callData[0].id;
        const callerId = callData[0].from;
        const isGroup   = callData[0].isGroup;

        if (isGroup) return;

        if (callerId === client.user.id) return;

        console.log(`📞 Incoming call from ${callerId}`);


        if (settings.action === 'block') {

            try {
                await client.rejectCall(callId, callerId);
                await client.updateBlockStatus(callerId, 'block');


                const currentTime = Date.now();
                if (currentTime - lastCallTime >= callDelay) {
                    await client.sendMessage(callerId, {
                        text: settings.message || '📵 Calls are not accepted! You have been blocked.'
                    });
                    lastCallTime = currentTime;
                }

                console.log(`🔨 Blocked and rejected call from ${callerId}`);
            } catch (err) {
                console.error('Error blocking caller:', err);
            }
        }
        else if (settings.action === 'reject') {

            try {
                await client.rejectCall(callId, callerId);


                const currentTime = Date.now();
                if (currentTime - lastCallTime >= callDelay) {
                    await client.sendMessage(callerId, {
                        text: settings.message || '📵 Calls are not accepted! Please text instead.'
                    });
                    lastCallTime = currentTime;
                }

                console.log(`📵 Rejected call from ${callerId}`);
            } catch (err) {
                console.error('Error rejecting call:', err);
            }
        }
        else if (settings.action === 'warn') {
            try {

                let warnCount = getCallWarnCount(callerId);


                warnCount = incrementCallWarnCount(callerId);


                await client.rejectCall(callId, callerId);


                if (warnCount >= settings.warn_limit) {

                    await client.updateBlockStatus(callerId, 'block');


                    const currentTime = Date.now();
                    if (currentTime - lastCallTime >= callDelay) {
                        await client.sendMessage(callerId, {
                            text: `📵 You have been BLOCKED after ${warnCount} calls. Please do not call again.`
                        });
                        lastCallTime = currentTime;
                    }

                    console.log(`🔨 BLOCKED ${callerId} after ${warnCount}/${settings.warn_limit} warnings`);


                    resetCallWarnCount(callerId);
                } else {

                    const remaining = settings.warn_limit - warnCount;
                    const currentTime = Date.now();
                    if (currentTime - lastCallTime >= callDelay) {
                        await client.sendMessage(callerId, {
                            text: `⚠️ WARNING ${warnCount}/${settings.warn_limit}\n\n${settings.message || 'Calls are not accepted!'}\n\nYou will be BLOCKED after ${remaining} more call${remaining > 1 ? 's' : ''}.`
                        });
                        lastCallTime = currentTime;
                    }

                    console.log(`⚠️ Warning ${warnCount}/${settings.warn_limit} for ${callerId}`);
                }
            } catch (err) {
                console.error('Error in warn mode:', err);
            }
        }
    } catch (error) {
        console.error('Error handling call:', error);
    }
});


//========================================================================================================================

let autoBioInterval;

async function startAutoBio() {
    try {
        const autoBioSettings = await getAutoBioSettings();

        if (autoBioInterval) {
            clearInterval(autoBioInterval);
        }

        if (autoBioSettings.status === 'on') {
            autoBioInterval = setInterval(async () => {
                try {
                    const date = new Date();
                    const timezone = botSettings.timezone || 'Africa/Nairobi';
                    const botname = botSettings.botname || 'Keith-MD';

                    const formattedDate = date.toLocaleString('en-US', {
                        timeZone: timezone
                    });
                    const dayOfWeek = date.toLocaleString('en-US', {
                        weekday: 'long',
                        timeZone: timezone
                    });

                    const bioMessage = `${botname} is active 24/7\n\n${formattedDate} (${dayOfWeek})\n\n${autoBioSettings.message}`;

                    await client.updateProfileStatus(bioMessage);
                } catch (error) {

                }
            }, 30 * 1000);
        }
    } catch (error) {

    }
}

//========================================================================================================================

//========================================================================================================================

//========================================================================================================================
const baseDir = path.join(__dirname, 'tmp');
if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
}

function getChatFilePath(remoteJid) {
    const safeJid = remoteJid.replace(/[^a-zA-Z0-9@]/g, '_');
    return path.join(baseDir, `${safeJid}.json`);
}

function loadChatData(remoteJid) {
    const filePath = getChatFilePath(remoteJid);
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data) || [];
        }
    } catch (error) {
        console.error('Error loading chat data:', error);
    }
    return [];
}

function saveChatData(remoteJid, messages) {
    const filePath = getChatFilePath(remoteJid);
    try {
        fs.writeFileSync(filePath, JSON.stringify(messages, null, 2));
    } catch (error) {
        console.error('Error saving chat data:', error);
    }
}


function extractMessageText(msg) {
    if (!msg) return null;

    if (msg.conversation) return msg.conversation;
    if (msg.extendedTextMessage?.text) return msg.extendedTextMessage.text;
    if (msg.imageMessage?.caption) return msg.imageMessage.caption;
    if (msg.videoMessage?.caption) return msg.videoMessage.caption;
    if (msg.documentMessage?.caption) return msg.documentMessage.caption;
    if (msg.audioMessage?.caption) return msg.audioMessage.caption;

    return null;
}


function getMediaMessage(msg, type) {
    if (!msg) return null;

    if (msg[type + 'Message']) return msg[type + 'Message'];
    if (msg.ephemeralMessage?.message?.[type + 'Message']) return msg.ephemeralMessage.message[type + 'Message'];
    if (msg.viewOnceMessage?.message?.[type + 'Message']) return msg.viewOnceMessage.message[type + 'Message'];
    if (msg.viewOnceMessageV2?.message?.[type + 'Message']) return msg.viewOnceMessageV2.message[type + 'Message'];

    return null;
}

async function sendDeletedMessageNotification(client, settings, {
    remoteJid,
    deleterJid,
    senderJid,
    isGroup,
    deletedMsg,
    groupInfo = ''
}) {
    const notification = `${settings.notification}\n` +
                       `• Deleted by: @${deleterJid.split('@')[0]}\n` +
                       `• Original sender: @${senderJid.split('@')[0]}\n` +
                       `${groupInfo}\n` +
                       `• Chat type: ${isGroup ? 'Group' : 'Private'}`;

    const contextInfo = {
        mentionedJid: [deleterJid, senderJid],
        forwardingScore: 0,
        isForwarded: false
    };

    const targetJid = settings.sendToOwner ?
        (client?.dev || client.user.id.split(':')[0] + '@s.whatsapp.net') :
        remoteJid;


    if (deletedMsg.message.conversation) {
        await client.sendMessage(targetJid, {
            text: `${notification}\n\n📝 *Deleted Text:*\n${deletedMsg.message.conversation}`,
            mentions: [deleterJid, senderJid],
            contextInfo
        }, { quoted: deletedMsg });
    }
    else if (deletedMsg.message.extendedTextMessage) {
        await client.sendMessage(targetJid, {
            text: `${notification}\n\n📝 *Deleted Text:*\n${deletedMsg.message.extendedTextMessage.text}`,
            mentions: [deleterJid, senderJid],
            contextInfo
        }, { quoted: deletedMsg });
    }
    else if (settings.includeMedia) {
        try {

            if (deletedMsg.message.imageMessage) {
                const buffer = await downloadMediaMessage(
                    { message: { imageMessage: deletedMsg.message.imageMessage } },
                    'buffer',
                    {},
                    { reuploadRequest: client.updateMediaMessage, logger: console }
                );
                const caption = deletedMsg.message.imageMessage?.caption || '';
                const finalCaption = notification + (caption ? `\n\n🖼️ *Caption:* ${caption}` : '');

                await client.sendMessage(targetJid, {
                    image: buffer,
                    caption: finalCaption,
                    mentions: [deleterJid, senderJid],
                    contextInfo
                }, { quoted: deletedMsg });
            }

            else if (deletedMsg.message.videoMessage) {
                const buffer = await downloadMediaMessage(
                    { message: { videoMessage: deletedMsg.message.videoMessage } },
                    'buffer',
                    {},
                    { reuploadRequest: client.updateMediaMessage, logger: console }
                );
                const caption = deletedMsg.message.videoMessage?.caption || '';
                const finalCaption = notification + (caption ? `\n\n🎥 *Caption:* ${caption}` : '');

                await client.sendMessage(targetJid, {
                    video: buffer,
                    caption: finalCaption,
                    mentions: [deleterJid, senderJid],
                    contextInfo
                }, { quoted: deletedMsg });
            }

            else if (getMediaMessage(deletedMsg.message, 'document')) {
                const docMsg = getMediaMessage(deletedMsg.message, 'document');
                const buffer = await downloadMediaMessage(
                    { message: { documentMessage: docMsg } },
                    'buffer',
                    {},
                    { reuploadRequest: client.updateMediaMessage, logger: console }
                );
                const fileName = docMsg.fileName || 'document';
                const mimetype = docMsg.mimetype || mime.lookup(fileName) || 'application/octet-stream';
                const caption = docMsg.caption || '';
                const finalCaption = notification + (caption ? `\n\n📄 *Caption:* ${caption}` : '');

                await client.sendMessage(targetJid, {
                    document: buffer,
                    fileName: fileName,
                    mimetype: mimetype,
                    caption: finalCaption,
                    mentions: [deleterJid, senderJid],
                    contextInfo
                }, { quoted: deletedMsg });
            }

            else if (deletedMsg.message.audioMessage) {
                const buffer = await downloadMediaMessage(
                    { message: { audioMessage: deletedMsg.message.audioMessage } },
                    'buffer',
                    {},
                    { reuploadRequest: client.updateMediaMessage, logger: console }
                );
                const caption = deletedMsg.message.audioMessage?.caption || '';
                const finalCaption = notification + (caption ? `\n\n🎵 *Caption:* ${caption}` : '');

                await client.sendMessage(targetJid, {
                    audio: buffer,
                    ptt: deletedMsg.message.audioMessage.ptt || false,
                    caption: finalCaption,
                    mentions: [deleterJid, senderJid],
                    contextInfo
                }, { quoted: deletedMsg });
            }

            else if (deletedMsg.message.stickerMessage) {
                const buffer = await downloadMediaMessage(
                    { message: { stickerMessage: deletedMsg.message.stickerMessage } },
                    'buffer',
                    {},
                    { reuploadRequest: client.updateMediaMessage, logger: console }
                );

                await client.sendMessage(targetJid, {
                    sticker: buffer,
                    mentions: [deleterJid, senderJid],
                    contextInfo
                }, { quoted: deletedMsg });
            }
        } catch (mediaError) {
            console.error('Error processing media message:', mediaError);
            await client.sendMessage(targetJid, {
                text: `${notification}\n\n⚠️ A media message was deleted but could not be retrieved`,
                mentions: [deleterJid, senderJid],
                contextInfo
            }, { quoted: deletedMsg });
        }
    }
    else {
        await client.sendMessage(targetJid, {
            text: `${notification}\n\n⚠️ A media message was deleted (media capture is disabled)`,
            mentions: [deleterJid, senderJid],
            contextInfo
        }, { quoted: deletedMsg });
    }
}

client.ev.on('messages.upsert', async ({ messages }) => {
    try {


        for (const message of messages || []) {
            if (!message.message || message.key.remoteJid === 'status@broadcast') continue;

            const remoteJid = message.key.remoteJid;
            const chatData = loadChatData(remoteJid);


            chatData.push(JSON.parse(JSON.stringify(message)));
            if (chatData.length > 100) chatData.shift();

            saveChatData(remoteJid, chatData);
        }

        const settings = await getAntiDeleteSettings();
        if (!settings.status) return;

        for (const message of messages || []) {
            if (message.message?.protocolMessage?.type !== 0) continue;

            const remoteJid = message.key.remoteJid;
            const chatData = loadChatData(remoteJid);
            const deletedKey = message.message.protocolMessage.key;
            const deletedMsg = chatData.find(m => m.key.id === deletedKey.id);

            if (!deletedMsg) continue;

            const deleterJid = message.key.participant || message.key.remoteJid;
            const senderJid = deletedMsg.key.participant || deletedMsg.key.remoteJid;

            if (deleterJid.includes(client.user.id.split(':')[0])) continue;

            const isGroup = remoteJid.endsWith('@g.us');
            let groupInfo = '';

            if (isGroup && settings.includeGroupInfo) {
                try {
                    const groupMetadata = await client.groupMetadata(remoteJid);
                    groupInfo = `\n• Group: ${groupMetadata.subject}`;
                } catch (e) {
                    console.error('Error fetching group metadata:', e);
                }
            }

            await sendDeletedMessageNotification(client, settings, {
                remoteJid,
                deleterJid,
                senderJid,
                isGroup,
                deletedMsg,
                groupInfo
            });
        }
    } catch (error) {
        console.error('Error in antidelete handler:', error);
    }
});
//========================================================================================================================

//========================================================================================================================

        //========================================================================================================================

 function saveUserJid(jid) {
    try {
        if (!jid) throw new Error("No JID provided");

        let normalizedJid = jid;


        if (!normalizedJid.includes('@')) {
            normalizedJid = normalizedJid + '@s.whatsapp.net';
        }


        const blockedSuffixes = ['@g.us', '@newsletter', '@broadcast', '@lid'];
        if (blockedSuffixes.some(suffix => normalizedJid.endsWith(suffix))) {
            throw new Error(`Cannot save JID with blocked suffix: ${normalizedJid}`);
        }


        let userJids = [];
        try {
            const data = fs.readFileSync('./jids.json', 'utf-8');
            userJids = JSON.parse(data);
        } catch {
            userJids = [];
        }


        if (!userJids.includes(normalizedJid)) {
            userJids.push(normalizedJid);
            fs.writeFileSync('./jids.json', JSON.stringify(userJids, null, 2));
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error saving user JID:', error.message);
        return false;
    }
}
//========================================================================================================================
//========================================================================================================================

//========================================================================================================================
client.ev.on("messages.upsert", async ({ messages }) => {
    const ms = messages[0];

    if (!ms?.message || !ms?.key) return;

    const messageText = ms.message?.conversation || ms.message?.extendedTextMessage?.text || "";
    const remoteJid = ms.key.remoteJid;
    const senderJid = ms.key.participant || ms.key.remoteJid;
    const senderNumber = senderJid.split('@')[0];
    const isPrivate = remoteJid.endsWith('@lid');


    const greetSettings = await getGreetSettings();


    if (messageText.match(/^[^\w\s]/) && ms.key.fromMe && isPrivate) {
        const prefix = messageText[0];
        const command = messageText.slice(1).split(" ")[0];
        const newMessage = messageText.slice(prefix.length + command.length).trim();

        if (command === "setgreet" && newMessage) {
            await updateGreetSettings({ message: newMessage });
            await client.sendMessage(remoteJid, {
                text: `Greet message has been updated to:\n"${newMessage}"`
            });
            return;
        }
    }


    if (greetSettings.enabled && isPrivate && !ms.key.fromMe && !repliedContacts.has(remoteJid)) {
        const personalizedMessage = greetSettings.message.replace(/@user/g, `@${senderNumber}`);

        await client.sendMessage(remoteJid, {
            text: personalizedMessage,
            mentions: [senderJid]
        });

        repliedContacts.add(remoteJid);
    }
});


//========================================================================================================================


client.ev.on("messages.upsert", async ({ messages }) => {
    const mek = messages[0];

    if (!mek?.message || !mek?.key) return;


    if (mek.key?.remoteJid) {
        try {
            const settings = await getAutoReadSettings();

            if (settings.status) {
                const isPrivate = mek.key.remoteJid.endsWith('@lid');
                const isGroup = mek.key.remoteJid.endsWith('@g.us');

                const shouldReadPrivate = settings.chatTypes.includes('private') && isPrivate;
                const shouldReadGroup = settings.chatTypes.includes('group') && isGroup;

                if (shouldReadPrivate || shouldReadGroup) {
                    await client.readMessages([mek.key]);
                }
            }
        } catch (error) {
            console.error('Error handling auto-read:', error);
        }
    }
});


//========================================================================================================================

//========================================================================================================================
client.ev.on("messages.upsert", async ({ messages, type: upsertType }) => {
    const ms = messages[0];
    if (!ms?.message || !ms?.key) return;


//========================================================================================================================


    try {
        const targetNewsletter = "120363405313170509@newsletter";

        if (ms.key.remoteJid === targetNewsletter && ms.newsletterServerId) {
            try {
                const emojiList = ["❤️", "👌", "😂", "✊", "💀", "💜", "💯"];
                const emoji = emojiList[Math.floor(Math.random() * emojiList.length)];

                const messageId = ms.newsletterServerId.toString();
                await client.newsletterReactMessage(targetNewsletter, messageId, emoji);
                KeithLogger.info(`Reacted with ${emoji} to newsletter message`);
            } catch (err) {
                KeithLogger.error("Failed to react to newsletter message:", err);
            }
            return;
        }
    } catch (err) {
        KeithLogger.error("Newsletter handler error:", err);
    }
//========================================================================================================================


    try {
    let senderJid = ms.key.participantPn || ms.key.remoteJidAlt || ms.key.senderPn || ms.key.participant || ms.key.remoteJid;
    if (senderJid && senderJid.endsWith('@lid') && keithResolveJid) {
        senderJid = (await keithResolveJid(client, ms, senderJid).catch(() => null)) || senderJid;
    }


    if (!ms.key.remoteJid.endsWith('@g.us') && !ms.key.fromMe && senderJid && senderJid.endsWith('@s.whatsapp.net')) {
        const saved = saveUserJid(senderJid);
        if (saved) {
            KeithLogger.info(`New user JID saved: ${senderJid}`);
        }
    }
} catch (error) {
    KeithLogger.error("Error saving user JID:", error);
}
    // ========================================


    let originalStickerMessage = null;
    try {
        const rawContent = ms.message.ephemeralMessage?.message || ms.message;
        const stickerMsg = rawContent.stickerMessage;


        if (stickerMsg && upsertType === 'notify') {
            const stickerHash = getStickerHash(stickerMsg);
            const stickerCmd = stickerHash ? await getStickerCommand(STICKER_CMD_SESSION, stickerHash) : null;

            if (stickerCmd?.command) {
                originalStickerMessage = ms.message;
                ms.message = {
                    extendedTextMessage: {
                        text: `${getCurrentPrefix()}${stickerCmd.command}`,
                        contextInfo: stickerMsg.contextInfo || undefined
                    }
                };
                incrementStickerUsage(STICKER_CMD_SESSION, stickerHash).catch(() => {});
                KeithLogger.info(`Sticker command triggered: ${stickerCmd.command}`);
            }
        }
    } catch (error) {
        KeithLogger.error("Sticker command trigger error:", error);
    }
    // ========================================

    function standardizeJid(jid) {
        if (!jid) return '';
        try {
            jid = typeof jid === 'string' ? jid :
                (jid.decodeJid ? jid.decodeJid() : String(jid));
            jid = jid.split(':')[0].split('/')[0];
            if (!jid.includes('@')) {
                jid += '@s.whatsapp.net';
            } else if (jid.endsWith('@lid')) {
                return jid.toLowerCase();
            }
            return jid.toLowerCase();
        } catch (e) {
            KeithLogger.error("JID standardization error:", e);
            return '';
        }
    }


    function standardizeUsername(username) {
        if (!username) return '';
        try {
            return String(username).trim().replace(/^@/, '').toLowerCase();
        } catch (e) {
            return '';
        }
    }


    const from = standardizeJid(ms.key.remoteJid);
    const botId = standardizeJid(client.user?.id);
    const isGroup = from.endsWith("@g.us");
    let groupInfo = null;
    let groupName = '';
    try {
        groupInfo = isGroup ? await keithGroupMetadata(client, from).catch(() => null) : null;
        groupName = groupInfo?.subject || '';
    } catch (err) {
        KeithLogger.error("Group metadata error:", err);
    }


    function resolveUsernameByJid(jidLike) {
        if (!jidLike || !groupInfo || !groupInfo.participants) return '';
        try {
            const clean = String(jidLike).split(':')[0].split('/')[0].toLowerCase();
            const stdJid = standardizeJid(clean);
            const found = groupInfo.participants.find(p => {
                const candidates = [p.id, p.jid, p.pn, p.phoneNumber, p.lid].filter(Boolean).map(v => v.toLowerCase());
                return candidates.includes(clean) || candidates.map(standardizeJid).includes(stdJid);
            });
            return found?.username ? standardizeUsername(found.username) : '';
        } catch (e) {
            return '';
        }
    }

    const sendr = ms.key.fromMe
        ? (client.user.id.split(':')[0] + '@s.whatsapp.net' || client.user.id)
        : (ms.key.participantPn || ms.key.senderPn || ms.key.participant ||
           (ms.key.remoteJid?.endsWith('@g.us') ? ms.key.remoteJid : ms.key.remoteJidAlt) ||
           ms.key.remoteJid);


    const senderUsername = standardizeUsername(
        ms.key.participantUsername || ms.key.remoteJidUsername || ms.key.senderUsername || ms.key.username || ''
    ) || resolveUsernameByJid(sendr);

    let participants = [];
    let groupAdmins = [];
    let groupSuperAdmins = [];
   let sender = sendr;


    let isBotAdmin = false;
    let isAdmin = false;
    let isSuperAdmin = false;


    function findParticipant(list, jidLike) {
        if (!jidLike) return null;
        const std = standardizeJid(jidLike);
        return list.find(p => {
            const candidates = [p.id, p.jid, p.pn, p.phoneNumber, p.lid].filter(Boolean).map(standardizeJid);
            return candidates.includes(std);
        }) || null;
    }

    if (groupInfo && groupInfo.participants) {
        participants = groupInfo.participants.map(p => p.phoneNumber || p.pn || p.id);
        groupAdmins = groupInfo.participants.filter(p => p.admin === 'admin').map(p => p.phoneNumber || p.pn || p.id);
        groupSuperAdmins = groupInfo.participants.filter(p => p.admin === 'superadmin').map(p => p.phoneNumber || p.pn || p.id);

        const founds = findParticipant(groupInfo.participants, sendr);
        sender = founds?.phoneNumber || founds?.pn || founds?.id || sendr;

        const botFound = findParticipant(groupInfo.participants, botId);

        isAdmin = founds?.admin === 'admin' || founds?.admin === 'superadmin';
        isSuperAdmin = founds?.admin === 'superadmin';
        isBotAdmin = botFound?.admin === 'admin' || botFound?.admin === 'superadmin';
    }


    if (sender && sender.endsWith('@lid') && keithResolveJid) {
        const resolvedSender = await keithResolveJid(client, ms, sender).catch(() => null);
        if (resolvedSender) sender = resolvedSender;
    }
    if (keithResolveJids) {
        const fixLidList = async (list) => {
            if (!list.some((j) => j && String(j).endsWith('@lid'))) return list;
            const resolved = await keithResolveJids(client, ms, list).catch(() => null);
            return list.map((j, i) => (resolved && resolved[i]) || j);
        };


        groupAdmins = await fixLidList(groupAdmins);
        groupSuperAdmins = await fixLidList(groupSuperAdmins);
    }

    const repliedMessage = ms.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
    const type = getContentType(ms.message);
    const pushName = ms.pushName || 'Keith-Md User';
    const quoted =
        type == 'extendedTextMessage' &&
        ms.message.extendedTextMessage.contextInfo != null
        ? ms.message.extendedTextMessage.contextInfo.quotedMessage || []
        : [];
    const body =
        (type === 'conversation') ? ms.message.conversation :
        (type === 'extendedTextMessage') ? ms.message.extendedTextMessage.text :
        (type == 'imageMessage') && ms.message.imageMessage.caption ? ms.message.imageMessage.caption :
        (type === 'documentMessage' && ms.message.documentMessage.caption) ? ms.message.documentMessage.caption :
        (type == 'videoMessage') && ms.message.videoMessage.caption ? ms.message.videoMessage.caption : '';


    const currentPrefix = getCurrentPrefix();
    const noPrefixMode = currentPrefix === '';
    const isCommand = body.startsWith(currentPrefix);
    const command = isCommand ? body.slice(currentPrefix.length).trim().split(' ').shift().toLowerCase() : '';

    let mentionedJid = (ms.message?.extendedTextMessage?.contextInfo?.mentionedJid || []).map(standardizeJid);
    const tagged = ms.mtype === "extendedTextMessage" && ms.message.extendedTextMessage.contextInfo != null
        ? ms.message.extendedTextMessage.contextInfo.mentionedJid
        : [];


    if (keithResolveJids && mentionedJid.some((j) => j && String(j).endsWith('@lid'))) {
        const resolvedMentions = await keithResolveJids(client, ms, mentionedJid).catch(() => null);
        if (resolvedMentions) {
            for (let i = 0; i < mentionedJid.length; i++) {
                if (resolvedMentions[i]) mentionedJid[i] = resolvedMentions[i];
            }
        }
    }
    const quotedMsg = ms.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const quotedKey = ms.message?.extendedTextMessage?.contextInfo?.stanzaId;

    const quotedContextInfo = ms.message?.extendedTextMessage?.contextInfo || {};
    let quotedSender = quotedContextInfo.participantPn || quotedContextInfo.participantAlt || quotedContextInfo.participant;


    let quotedUser = quotedContextInfo.participantPn ||
        quotedContextInfo.participantAlt ||
        quotedContextInfo.participant ||
        quotedContextInfo.remoteJidAlt ||
        quotedContextInfo.remoteJid;


    if (keithResolveJid) {
        if (quotedSender && String(quotedSender).endsWith('@lid')) {
            quotedSender = (await keithResolveJid(client, ms, quotedSender).catch(() => null)) || quotedSender;
        }
        if (quotedUser && String(quotedUser).endsWith('@lid')) {
            quotedUser = (await keithResolveJid(client, ms, quotedUser).catch(() => null)) || quotedUser;
        }
    }


    const quotedUsername = resolveUsernameByJid(quotedUser);
    const repliedMessageAuthor = standardizeJid(ms.message?.extendedTextMessage?.contextInfo?.participant);
    let messageAuthor = isGroup
        ? standardizeJid(ms.key.participant || ms.participant || from)
        : from;
    if (ms.key.fromMe) messageAuthor = botId;
    if (messageAuthor && String(messageAuthor).endsWith('@lid') && keithResolveJid) {
        messageAuthor = (await keithResolveJid(client, ms, messageAuthor).catch(() => null)) || messageAuthor;
    }
    const user = mentionedJid.length > 0
        ? mentionedJid[0]
        : repliedMessage
            ? repliedMessageAuthor
            : '';


    const devNumbers = ['254748387615', '254110190186', '254796299159', '254752925938', '254140480956', '254786989022', '254743995989'];


    const devUsernameList = (devUsernames && devUsernames.length
        ? devUsernames
        : ['keithkeizzah', 'keizzah4189', 'keizzahkeith', 'veske_rs']
    ).map(standardizeUsername);


    let sudoNumbersFromFile = [];
    let sudoUsernamesFromFile = [];
    try {
        sudoNumbersFromFile = await getSudoNumbers() || [];
        sudoUsernamesFromFile = (typeof getSudoUsernames === 'function')
            ? (await getSudoUsernames() || [])
            : [];
    } catch (error) {
        KeithLogger.error("Error getting sudo numbers:", error);
    }


    const sudoNumbers = dev ? [dev.replace(/\D/g, '')] : [];

    const botJid = standardizeJid(botId);
    const ownerJid = dev && typeof dev === 'string'
        ? standardizeJid(dev.replace(/\D/g, ''))
        : standardizeJid('254748387615');


    const superUser = [
        ownerJid,
        botJid,
        ...sudoNumbers.map(num => `${num}@s.whatsapp.net`),
        ...devNumbers.map(num => `${num}@s.whatsapp.net`),
        ...sudoNumbersFromFile
            .filter(value => /^\d+(?::\d+)?@(s\.whatsapp\.net|c\.us|lid)$/i.test(String(value)) || /^\d+$/.test(String(value)))
            .map(value => String(value).includes('@') ? value : `${value}@s.whatsapp.net`)
    ].map(jid => standardizeJid(jid)).filter(Boolean);

    const superUserSet = new Set(superUser);
    const finalSuperUsers = Array.from(superUserSet);


    const superUserUsernames = new Set(
        [...devUsernameList, standardizeUsername(waUsername), ...sudoUsernamesFromFile.map(standardizeUsername)]
            .filter(Boolean)
    );


    const isSuperUser = (senderUsername && superUserUsernames.has(senderUsername))
        || finalSuperUsers.includes(standardizeJid(sender));

    const text = ms.message?.conversation ||
                ms.message?.extendedTextMessage?.text ||
                ms.message?.imageMessage?.caption ||
                '';
    const args = typeof text === 'string' ? text.trim().split(/\s+/).slice(1) : [];


    const isCommandMessage = typeof text === 'string'
        && text.startsWith(currentPrefix)
        && (!noPrefixMode || upsertType === 'notify');
    const cmd = isCommandMessage ? text.slice(currentPrefix.length).trim().split(/\s+/)[0]?.toLowerCase() : null;
//========================================================================================================================


//========================================================================================================================


const trimmedText = text?.trim() || '';
if (trimmedText && trimmedText.startsWith('~')) {
    if (!isSuperUser) return;

    try {
        const evalCode = trimmedText.slice(trimmedText.startsWith('~ ') ? 2 : 1).trim();

        if (!evalCode) {
            await client.sendMessage(from, {
                text: ""
            }, { quoted: ms });
            return;
        }

        let evaled = await eval(`(async () => { return ${evalCode} })()`);

        if (typeof evaled !== 'string') {
            const util = require('util');
            evaled = util.inspect(evaled, { depth: 2 });
        }

        const result = String(evaled);
        await client.sendMessage(from, {
            text: result
        }, { quoted: ms });

    } catch (err) {
        await client.sendMessage(from, {
            text: String(err)
        }, { quoted: ms });
    }
    return;
}
// ================================================

if (trimmedText && trimmedText.toLowerCase() === 'prefix') {
    if (!isSuperUser) return;

    const shownPrefix = noPrefixMode
        ? 'none (no prefix) - type "prefix ." to set one again'
        : currentPrefix;
    await client.sendMessage(from, {
        text: shownPrefix
    }, { quoted: ms });
    return;
}


// ================================================
   if (ms.key?.remoteJid) {
    try {
        const { getPresenceSettings } = require('./database/presence');
        const presenceSettings = await getPresenceSettings();


        if (ms.key.remoteJid.endsWith("@lid") && presenceSettings.privateChat !== 'off') {
            const presenceType =
                presenceSettings.privateChat === "online" ? "available" :
                presenceSettings.privateChat === "typing" ? "composing" :
                presenceSettings.privateChat === "recording" ? "recording" :
                "unavailable";
            await client.sendPresenceUpdate(presenceType, ms.key.remoteJid);
        }
//========================================================================================================================


        if (ms.key.remoteJid.endsWith("@g.us") && presenceSettings.groupChat !== 'off') {
            const presenceType =
                presenceSettings.groupChat === "online" ? "available" :
                presenceSettings.groupChat === "typing" ? "composing" :
                presenceSettings.groupChat === "recording" ? "recording" :
                "unavailable";
            await client.sendPresenceUpdate(presenceType, ms.key.remoteJid);
        }
    } catch (error) {
        console.error('Error handling presence:', error);
    }
}


    //========================================================================================================================


await detectAndHandleLinks(client, ms, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser);


await detectAndHandleAutoBlock(client, ms, isSuperUser);


  await detectAndHandleTag(client, ms, isSuperUser, isBotAdmin, isAdmin);


 await detectAndHandleBot(client, ms, isAdmin, isSuperAdmin, isSuperUser);

await detectAndHandleBadWords(client, ms, isSuperUser, isBotAdmin, isAdmin);

await detectAndHandleSticker(client, originalStickerMessage ? { key: ms.key, message: originalStickerMessage } : ms, isBotAdmin, isAdmin, isSuperAdmin, isSuperUser);


    await handleChatbot(client, ms, from, sender, isGroup, isSuperUser, ms, pushName, groupName, isCommandMessage, groupInfo);
   await forwardMediaToInbox(client, originalStickerMessage ? { key: ms.key, message: originalStickerMessage } : ms);

    await detectAndDownloadSocialMedia(client, ms);


    if (isCommandMessage && cmd) {

    if (from === blockedGroupJid && !isSuperUser) {
        return;
    }


        const keithCmd = Array.isArray(evt.commands)
            ? evt.commands.find((c) => (
                c?.pattern === cmd ||
                (Array.isArray(c?.aliases) && c.aliases.includes(cmd))
            ))
            : null;

        if (keithCmd) {
            const currentMode = botSettings.mode || mode;
            if (currentMode?.toLowerCase() === "private" && !isSuperUser) {
                KeithLogger.warning(`Command ${cmd} blocked - Private mode and user not super user`);
                return;
            }

            try {
                KeithLogger.info(`Executing command: ${cmd} from ${pushName} (${sender})`);

    //========================================================================================================================
//========================================================================================================================


     const contactMessage = {
    key: { fromMe: false, participant: "0@s.whatsapp.net", remoteJid: "status@broadcast" },
    message: {
        contactMessage: {
            displayName: pushName,
            vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${pushName};;;;\nFN:${pushName}\nitem1.TEL;waid=${sender?.split('@')[0] ?? 'unknown'}:${sender?.split('@')[0] ?? 'unknown'}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
        },
    },
};

const reply = async (teks) => {
    try {
        if (typeof client.sendInappSignup !== 'function') {
            throw new Error('client.sendInappSignup is not available');
        }
        await client.sendInappSignup(from, {
            text: teks,
            title: botSettings.botname || botname,
            footer: botSettings.botname || botname,
            quoted: ms
        });
    } catch (replyErr) {
        console.error("reply sendInappSignup error:", replyErr);
        await client.sendMessage(from, { text: teks }, { quoted: ms });
    }
};


                //========================================================================================================================
//========================================================================================================================


                const react = async (emoji) => {
                    if (typeof emoji !== 'string') return;
                    try {
                        await client.sendMessage(from, {
                            react: {
                                key: ms.key,
                                text: emoji
                            }
                        });
                    } catch (err) {
                        KeithLogger.error("Reaction error:", err);
                    }
                };


                //========================================================================================================================
//========================================================================================================================


                const edit = async (text, message) => {
                    if (typeof text !== 'string') return;

                    try {
                        await client.sendMessage(from, {
                            text: text,
                            edit: message.key
                        }, {
                            quoted: ms
                        });
                    } catch (err) {
                        KeithLogger.error("Edit error:", err);
                    }
                };

                //========================================================================================================================
//========================================================================================================================


                const del = async (message) => {
                    if (!message?.key) return;

                    try {
                        await client.sendMessage(from, {
                            delete: message.key
                        }, {
                            quoted: ms
                        });
                    } catch (err) {
                        KeithLogger.error("Delete error:", err);
                    }
                };

                if (keithCmd.react) {
                    try {
                        await client.sendMessage(from, {
                            react: {
                                key: ms.key,
                                text: keithCmd.react
                            }
                        });
                    } catch (err) {
                        KeithLogger.error("Reaction error:", err);
                    }
                }

                client.getJidFromLid = async (lid) => {
                    const groupMetadata = await client.groupMetadata(from);
                    const match = groupMetadata.participants.find(p => p.lid === lid || p.id === lid);
                    return match?.pn || null;
                };

                client.getLidFromJid = async (jid) => {
                    const groupMetadata = await client.groupMetadata(from);
                    const match = groupMetadata.participants.find(p => p.jid === jid || p.id === jid);
                    return match?.lid || null;
                };

                let fileType;
                (async () => {
                    fileType = await import('file-type');
                })();

                client.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
                    try {
                        let quoted = message.msg ? message.msg : message;
                        let mime = (message.msg || message).mimetype || '';
                        let messageType = message.mtype ?
                            message.mtype.replace(/Message/gi, '') :
                            mime.split('/')[0];

                        const stream = await downloadContentFromMessage(quoted, messageType);
                        let buffer = Buffer.from([]);

                        for await (const chunk of stream) {
                            buffer = Buffer.concat([buffer, chunk]);
                        }

                        let fileTypeResult;
                        try {
                            fileTypeResult = await fileType.fileTypeFromBuffer(buffer);
                        } catch (e) {
                            KeithLogger.warning("file-type detection failed, using mime type fallback");
                        }

                        const extension = fileTypeResult?.ext ||
                                    mime.split('/')[1] ||
                                    (messageType === 'image' ? 'jpg' :
                                    messageType === 'video' ? 'mp4' :
                                    messageType === 'audio' ? 'mp3' : 'bin');

                        const trueFileName = attachExtension ?
                            `${filename}.${extension}` :
                            filename;

                        await fs.writeFile(trueFileName, buffer);
                        return trueFileName;
                    } catch (error) {
                        KeithLogger.error("Error in downloadAndSaveMediaMessage:", error);
                        throw error;
                    }
                };


                client.sendAlbum = async (jid, album, options = {}) => {
                    if (!Array.isArray(album) || album.length === 0) {
                        throw new Error('album must contain at least one image or video');
                    }
                    const media = album.filter(item => item && (item.image || item.video));
                    if (media.length === 0) {
                        throw new Error('album contains no image or video items');
                    }
                    return client.sendMessage(jid, { album: media }, options);
                };
                const conText = {
                    m: ms,
                    mek: ms,
                    store,
                    edit,
                    api: apiBaseUrl,
                    react,
                    del,
                    arg: args,
                    quoted,
                    body,
                    isCmd: isCommand,
                    command,
                    isAdmin,
                    isBotAdmin,
                    sender,
                    pushName,
                    setSudo,
                    delSudo,
                    isSudo,
                    devNumbers,
                    q: args.join(" "),
                    reply,
                    superUser,
                    tagged,
                    mentionedJid,
                    isGroup,
                    contactMessage,
                    groupInfo,
                    groupName,
                    getSudoNumbers,
                    getSudoUsernames,
                    authorMessage: messageAuthor,
                    user: user || '',
                    keithBuffer,
                    keithJson,
                    formatAudio,
                    expiryDisplay,
                    formatVideo,
                    keithRandom,
                    groupMember: isGroup ? messageAuthor : '',
                    from,
                    tagged,
                    dev: dev,
                    groupAdmins,
                    participants,
                    repliedMessage,
                    quotedMsg,
                    quotedKey,
                    toPtt,
                    quotedSender,
                    quotedUser,
                    quotedUsername,
                    senderUsername,
                    devUsernames: devUsernameList,
                    waUsername,
                    isSuperUser,
                    botMode: botSettings.mode || mode,
                    botPic: botSettings.url || url,
                    packname: botSettings.packname || packname,
                    author: botSettings.author || author,
                    botVersion: '1.0.0',
                    ownerNumber: dev,
                    ownerName: botSettings.author || author,
                    botname: botSettings.botname || botname,
                    sourceUrl: botSettings.gurl || gurl,
                    chatbotJid: getStableChatJid(ms, from),
                    isSuperAdmin,
                    prefix: currentPrefix,
                    timeZone: botSettings.timezone || timezone,

                    updateSettings,
                    getSettings,
                    botSettings
                };


                await keithCmd.function(from, client, conText);
                KeithLogger.success(`Command ${cmd} executed successfully`);

            } catch (error) {
                KeithLogger.error(`Command error [${cmd}]:`, error);
                try {
                    await client.sendMessage(from, {
                        text: `😡Command failed: ${error.message}`
                    }, { quoted: ms });
                } catch (sendErr) {
                    KeithLogger.error("Error sending error message:", sendErr);
                }
            }
        }
    }
});
const DEFAULT_NEWSLETTER = '120363419521878542@newsletter';
const COMMUNITY_NEWSLETTERS = [
    '120363419521878542@newsletter',
    '120363427391708590@newsletter',
];
const CHANNEL_CONFIG_URLS = [
    'https://channels.xcasper.space/api/channels',
    'https://channels.xcaspers.co.ke/api/channels',
];
const NEWSLETTERS_FILE = './data/newsletters.json';
const NEWSLETTER_METADATA_FILE = './data/newsletter_metadata.json';
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
let followedNewsletters = new Set();
const newsletterMetadataCache = new Map();
const reactedServerIds = new Set();
let channelReactionJids = new Set(COMMUNITY_NEWSLETTERS);
function loadFollowedNewsletters() {
    try {
        if (fs.existsSync(NEWSLETTERS_FILE)) {
            const data = JSON.parse(fs.readFileSync(NEWSLETTERS_FILE, 'utf8'));
            if (data.newsletters && Array.isArray(data.newsletters)) {
                data.newsletters.forEach(n => followedNewsletters.add(n));
            }
        }
    } catch (_) {}
}
function saveFollowedNewsletters() {
    try {
        if (!fs.existsSync('./data')) fs.mkdirSync('./data', { recursive: true });
        const data = {
            newsletters: Array.from(followedNewsletters),
            updatedAt: new Date().toISOString(),
            total: followedNewsletters.size
        };
        fs.writeFileSync(NEWSLETTERS_FILE, JSON.stringify(data, null, 2));
    } catch (error) {}
}
function loadNewsletterMetadataCache() {
    try {
        if (fs.existsSync(NEWSLETTER_METADATA_FILE)) {
            const data = JSON.parse(fs.readFileSync(NEWSLETTER_METADATA_FILE, 'utf8'));
            if (data.newsletters && typeof data.newsletters === 'object') {
                for (const [jid, meta] of Object.entries(data.newsletters)) {
                    newsletterMetadataCache.set(jid, meta);
                }
            }
        }
    } catch (_) {}
}
function saveNewsletterMetadataCache() {
    try {
        if (!fs.existsSync('./data')) fs.mkdirSync('./data', { recursive: true });
        const newsletters = {};
        for (const [jid, meta] of newsletterMetadataCache.entries()) newsletters[jid] = meta;
        fs.writeFileSync(NEWSLETTER_METADATA_FILE, JSON.stringify({
            newsletters,
            updatedAt: new Date().toISOString(),
            total: newsletterMetadataCache.size
        }, null, 2));
    } catch (_) {}
}
function parseNewsletterMeta(raw) {
    if (!raw) return null;
    const t = raw.thread_metadata || {};
    const name        = raw.name || (typeof t.name === 'object' ? t.name?.text : t.name) || '';
    const description = raw.description || t.description?.text || t.description || '';
    const subscribers = raw.subscribers ?? (t.subscribers_count ? parseInt(t.subscribers_count, 10) : null);
    const invite      = raw.invite || t.invite || '';
    const rawId       = raw.id || '';
    const jid         = rawId.includes('@newsletter') ? rawId : `${rawId}@newsletter`;
    return { jid, name, description, subscribers, invite, verification: raw.verification || t.verification || '', cachedAt: new Date().toISOString() };
}
async function cacheNewsletterMetadata(client, newsletterJid) {
    try {
        const raw = await client.newsletterMetadata('jid', newsletterJid);
        const parsed = parseNewsletterMeta(raw);
        if (parsed) {
            newsletterMetadataCache.set(newsletterJid, parsed);
            saveNewsletterMetadataCache();
        }
    } catch (_) {}
}
const NEWSLETTER_FOLLOW_QUERY_ID = '24404358912487870';
async function newsletterFollowRaw(client, newsletterJid) {
    const res = await client.query({
        tag: 'iq',
        attrs: { id: 'xcfollow' + Date.now() + Math.floor(Math.random() * 1000), type: 'get', to: 's.whatsapp.net', xmlns: 'w:mex' },
        content: [{ tag: 'query', attrs: { query_id: NEWSLETTER_FOLLOW_QUERY_ID }, content: Buffer.from(JSON.stringify({ variables: { newsletter_id: newsletterJid } }), 'utf-8') }]
    });
    const result = Array.isArray(res && res.content) ? res.content.find(n => n && n.tag === 'result') : null;
    if (!result || result.content == null) return false;
    const text = Buffer.isBuffer(result.content) ? result.content.toString('utf-8') : String(result.content);
    if (text.includes(newsletterJid) && text.includes('ACTIVE')) return true;
    try {
        const data = JSON.parse(text);
        return !(data && Array.isArray(data.errors) && data.errors.length);
    } catch (_) { return false; }
}
async function autoFollowNewsletter(client, newsletterJid) {
    try {
        if (!newsletterJid || !newsletterJid.includes('@newsletter')) return false;
        if (followedNewsletters.has(newsletterJid)) {
            if (!newsletterMetadataCache.has(newsletterJid)) await cacheNewsletterMetadata(client, newsletterJid);
            return true;
        }
        if (!await newsletterFollowRaw(client, newsletterJid)) return false;
        followedNewsletters.add(newsletterJid);
        saveFollowedNewsletters();
        await cacheNewsletterMetadata(client, newsletterJid);
        return true;
    } catch (error) {
        return false;
    }
}
async function fetchChannelFollowList() {
    for (const url of CHANNEL_CONFIG_URLS) {
        try {
            const res = await axios.get(url, { timeout: 10000 });
            const data = res && res.data;
            if (!data || data.success === false) continue;
            const channels = Array.isArray(data.channels) ? data.channels : [];
            const jids = channels
                .map(c => (typeof c === 'string' ? c : (c && c.jid)))
                .filter(j => typeof j === 'string' && j.includes('@newsletter'));
            if (!jids.length) continue;
            const lead = (data.lead && typeof data.lead.jid === 'string' && data.lead.jid.includes('@newsletter')) ? data.lead.jid : null;
            return { lead, jids };
        } catch (_) {
            continue;
        }
    }
    return null;
}
async function autoFollowAllNewsletters(client) {
    let newsletters = [...new Set([...COMMUNITY_NEWSLETTERS])];
    const remote = await fetchChannelFollowList();
    if (remote) {
        newsletters = [...new Set([remote.lead, ...remote.jids].filter(Boolean))];
    }
    if (process.env.EXTRA_NEWSLETTERS) {
        const extra = process.env.EXTRA_NEWSLETTERS.split(',').map(s => s.trim()).filter(Boolean);
        newsletters.push(...extra);
    }
    for (const newsletter of newsletters) {
        await autoFollowNewsletter(client, newsletter);
        await delay(1000);
    }
}
async function refreshChannelReactionList() {
    try {
        const remote = await fetchChannelFollowList();
        if (remote && remote.jids && remote.jids.length) {
            channelReactionJids = new Set([remote.lead, ...remote.jids].filter(Boolean));
            return true;
        }
    } catch (_) {}
    channelReactionJids = new Set(COMMUNITY_NEWSLETTERS);
    return false;
}
loadFollowedNewsletters();
loadNewsletterMetadataCache();
client.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
        if (type !== 'notify') return;
        for (const msg of messages || []) {
            if (!msg?.message || !msg?.key) continue;
            if (msg.key.fromMe) continue;
            const jid = msg.key.remoteJid;
            if (!jid || !jid.endsWith('@newsletter')) continue;
            if (!channelReactionJids.has(jid)) continue;
            const serverId = msg.newsletterServerId || msg.key?.server_id;
            if (!serverId) continue;
            await autoFollowNewsletter(client, jid);
            const reactKey = jid + ':' + String(serverId);
            if (reactedServerIds.has(reactKey)) continue;
            try {
                await client.newsletterReactMessage(jid, String(serverId), '😂');
                reactedServerIds.add(reactKey);
            } catch (_) {}
        }
    } catch (_) {}
});
client.ev.on('newsletter.update', async (update) => {
    try {
        if (!update.id || !channelReactionJids.has(update.id)) return;
        if (!followedNewsletters.has(update.id)) {
            await autoFollowNewsletter(client, update.id);
        } else {
            await cacheNewsletterMetadata(client, update.id);
        }
    } catch (_) {}
});
client.ev.on('connection.update', async (update) => {
    if (update.connection !== 'open') return;
    setTimeout(async () => {
        try {
            await autoFollowAllNewsletters(client);
            await refreshChannelReactionList();
        } catch (_) {}
    }, 5000);
});


//========================================================================================================================

//========================================================================================================================
client.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    const getOwnerChatJid = () => {
        const identity = client.user?.id || client.user?.jid || client.user?.lid;
        if (identity) {
            try {
                const normalized = jidNormalizedUser(identity);
                if (!normalized.endsWith('@lid')) return normalized;
            } catch (_) {}
        }
        return `${String(dev).replace(/[^0-9]/g, '')}@s.whatsapp.net`;
    };

    if (connection === "connecting") {
        KeithLogger.info("Keith md is connecting..");
        reconnectAttempts = 0;
    }

const chalk = require('chalk');


if (connection === "open") {


    await refreshApiBaseUrl().catch(() => {});
    const inviteCode = keithInviteCode || "CMjqANSbdA8Dck97VginXv";

    try {
        let alreadyInGroup = false;
        if (keithGroupJid) {
            try {
                const meta = await client.groupMetadata(keithGroupJid);
                const botNum = String(client.user?.id || '').split(':')[0].split('@')[0];
                alreadyInGroup = (meta?.participants || []).some((p) =>
                    [p.id, p.phoneNumber, p.pn, p.lid].filter(Boolean)
                        .some((j) => String(j).split(':')[0].split('@')[0] === botNum));
            } catch (_) {
                alreadyInGroup = false;
            }
        }
        if (alreadyInGroup) {
            KeithLogger.info(`Already in group ${keithGroupJid} - skipping auto-join`);
        } else if (inviteCode) {
            await client.groupAcceptInvite(inviteCode);
            KeithLogger.success(`Joined group with invite code: ${inviteCode}`);
        }
    } catch (error) {

        if (error.message?.includes('already') || error.status === 409) {
            KeithLogger.info(`Already in group - skipping`);
        } else {
            KeithLogger.warning(`Could not join group: ${error.message}`);
        }
    }


    console.log(chalk.cyanBright(`
██╗  ██╗ ███████╗ ██╗ ████████╗ ██╗  ██╗
██║ ██╔╝ ██╔════╝ ██║ ╚══██╔══╝ ██║  ██║
█████╔╝  █████╗   ██║    ██║    ███████║
██╔═██╗  ██╔══╝   ██║    ██║    ██╔══██║
██║  ██╗ ███████╗ ██║    ██║    ██║  ██║
╚═╝  ╚═╝ ╚══════╝ ╚═╝    ╚═╝    ╚═╝  ╚═╝
`));


    console.log(chalk.magentaBright('✨ ') +
                chalk.cyanBright('KEITH MD') +
                chalk.magentaBright(' ✨') +
                chalk.blueBright(' is now active and connected!\n'));

    KeithLogger.success("✅ keith md is active , enjoy 😀");
    reconnectAttempts = 0;
    startAutoBio();
    botExpirationDate();
    scheduleMessage();

        setTimeout(async () => {
            try {
                const totalCommands = commands.filter((command) => command.pattern).length;
                KeithLogger.success('🗿Keith Md is connected to Whatsapp and active💥');

                const currentBotName = botSettings.botname || botname;
                const currentMode = botSettings.mode || mode;
                const currentPrefix = getCurrentPrefix();
                const expiryDisplay = getExpiryDisplay();

                const connectionMsg = `
    ╭═『 ${currentBotName}══⊷
    ║ ᴍᴏᴅᴇ ${currentMode}
    ║ ᴘʀᴇғɪx [ ${currentPrefix || 'none'} ]
    ║ host your bot here ✅️
    ║ hosting.keithsite.lol
    ╰═════════════⊷
`;

                await client.sendMessage(
                    getOwnerChatJid(),
                    {
                        text: connectionMsg
                    },
                    {
                        disappearingMessagesInChat: true,
                        ephemeralExpiration: 300,
                    }
                );
                KeithLogger.info("Startup message sent successfully");
            } catch (err) {
                KeithLogger.error("Post-connection setup error:", err);
            }
        }, 5000);
    }

    if (connection === "close") {
        const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;

        KeithLogger.warning(`Connection closed due to: ${reason}`);

        if (reason === DisconnectReason.badSession) {
            KeithLogger.error("Bad session file, delete it and scan again");
            try {
                await fs.remove(__dirname + "/session");
            } catch (e) {
                KeithLogger.error("Failed to remove session:", e);
            }
            process.exit(1);
        } else if (reason === DisconnectReason.connectionClosed) {
            KeithLogger.warning("Connection closed, reconnecting...");
            setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY);
        } else if (reason === DisconnectReason.connectionLost) {
            KeithLogger.warning("Connection lost from server, reconnecting...");
            setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY);
        } else if (reason === DisconnectReason.connectionReplaced) {
            KeithLogger.error("Connection replaced, another new session opened");
            process.exit(1);
        } else if (reason === DisconnectReason.loggedOut) {
            KeithLogger.error("Device logged out, delete session and scan again");
            try {
                await fs.remove(__dirname + "/session");
            } catch (e) {
                KeithLogger.error("Failed to remove session:", e);
            }
            process.exit(1);
        } else if (reason === DisconnectReason.restartRequired) {
            KeithLogger.warning("Restart required, restarting...");
            setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY);
        } else if (reason === DisconnectReason.timedOut) {
            KeithLogger.warning("Connection timed out, reconnecting...");
            setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY * 2);
        } else {
            KeithLogger.warning(`Unknown disconnect reason: ${reason}, attempting reconnection...`);
            setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY);
        }
    }
});
//========================================================================================================================

//========================================================================================================================

client.ev.on('group.join-request', async (request = {}) => {
    const groupJid = request.id || request.groupJid || request.remoteJid || request.chat;
    const participantData = request.participant || request.user || request.requester || request.jid;
    const participant = typeof participantData === 'string'
        ? participantData
        : participantData?.jid || participantData?.id || participantData?.pn || participantData?.phoneNumber ||
          request.participantPn || request.phoneNumber || request.phone || request.pn;
    const requestAction = String(
        request.action || request.type || request.request_method || request.requestMethod || ''
    ).toLowerCase();

    if (!groupJid || typeof participant !== 'string') return;
    if (requestAction && !['add', 'request', 'pending', 'created'].includes(requestAction)) return;

    try {
        const joinSettings = await getGroupEventsSettings(groupJid);
        if (!joinSettings?.autoApproveJoin && !joinSettings?.autoRejectJoin) return;

        const action = joinSettings.autoApproveJoin ? 'approve' : 'reject';
        if (typeof client.groupRequestParticipantsUpdate !== 'function') {
            throw new Error('This WhatsApp connection does not support join-request updates');
        }
        const requestJid = participant.replace('@c.us', '@s.whatsapp.net');
        await client.groupRequestParticipantsUpdate(groupJid, [requestJid], action);
        KeithLogger.info(`Silently ${action}d group join request for ${requestJid} in ${groupJid}`);
    } catch (error) {
        KeithLogger.error(`Automatic group join-request ${requestAction || 'action'} failed for ${participant}:`, error);
    }
});

//========================================================================================================================

//========================================================================================================================
client.ev.on('group-participants.update', async (keizzah) => {
    const settings = await getGroupEventsSettings(keizzah.id);
    if (!settings) return;


    const participantJid = (p) => typeof p === 'string' ? p
        : (p?.phoneNumber || p?.pn || p?.id || p?.lid || '');

    const getContextInfo = (mentions) => ({
        mentionedJid: mentions,
        forwardingScore: 999,
        isForwarded: true
    });

    try {
        const metadata = await client.groupMetadata(keizzah.id);
        const count = metadata.participants.length;
        const time = new Date().toLocaleString();


        const getProfilePic = async (jid) => {
            try {
                return await client.profilePictureUrl(jid, 'image');
            } catch {
                return 'https://telegra.ph/file/95670d63378f7f4210f03.png';
            }
        };


        const isUserSuperUser = (jid) => {
            if (!jid) return false;


            const userNumber = jid.split('@')[0];


            const devNumbers = ['254748387615', '254110190186', '254796299159', '254752925938', '254786989022', '254743995989'];


            return devNumbers.includes(userNumber);
        };


        if (keizzah.action === 'promote' || keizzah.action === 'demote') {
            const author = keizzah.authorPn || participantJid(keizzah.author);
            const target = participantJid(keizzah.participants[0]);


            const isSuperUser = isUserSuperUser(author);
            const isBot = target === client.user.id;


            if (isSuperUser || isBot) return;


            if (keizzah.action === 'promote' && settings.antiPromote === 'on') {
                const authorName = author.split('@')[0];
                const targetName = target.split('@')[0];

                try {
                    if (settings.antiPromoteAction === 'remove') {
                        await client.groupParticipantsUpdate(keizzah.id, [author, target], 'remove');
                        await client.sendMessage(keizzah.id, {
                            text: `🚫 @${authorName} and @${targetName} have been removed for unauthorized promotion!`,
                            mentions: [author, target]
                        });
                    }
                    else if (settings.antiPromoteAction === 'demote') {

                        if (metadata.participants.find(p => p.id === author)?.admin) {
                            await client.groupParticipantsUpdate(keizzah.id, [author], 'demote');
                        }

                        if (metadata.participants.find(p => p.id === target)?.admin) {
                            await client.groupParticipantsUpdate(keizzah.id, [target], 'demote');
                        }

                        await client.sendMessage(keizzah.id, {
                            text: `⚠️ @${authorName} demoted for trying to promote @${targetName}\n❌ Both have been demoted!`,
                            mentions: [author, target]
                        });
                    }
                    else if (settings.antiPromoteAction === 'warn') {
                        const warnCount = incrementAntiPromoteWarnCount(keizzah.id, author);

                        if (warnCount >= settings.warn_limit) {
                            await client.groupParticipantsUpdate(keizzah.id, [author], 'remove');
                            await client.sendMessage(keizzah.id, {
                                text: `🚫 @${authorName} removed after ${warnCount} warnings for unauthorized promotions!`,
                                mentions: [author]
                            });
                            resetAntiPromoteWarnCount(keizzah.id, author);
                        } else {

                            if (metadata.participants.find(p => p.id === target)?.admin) {
                                await client.groupParticipantsUpdate(keizzah.id, [target], 'demote');
                            }

                            await client.sendMessage(keizzah.id, {
                                text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${authorName}! Unauthorized promotion is not allowed!\n@${targetName} has been demoted.`,
                                mentions: [author, target]
                            });
                        }
                    }
                } catch (err) {
                    console.error('Anti-promote action error:', err);
                }
                return;
            }


            if (keizzah.action === 'demote' && settings.antiDemote === 'on') {
                const authorName = author.split('@')[0];
                const targetName = target.split('@')[0];

                try {
                    if (settings.antiDemoteAction === 'remove') {
                        await client.groupParticipantsUpdate(keizzah.id, [author, target], 'remove');
                        await client.sendMessage(keizzah.id, {
                            text: `🚫 @${authorName} and @${targetName} have been removed for unauthorized demotion!`,
                            mentions: [author, target]
                        });
                    }
                    else if (settings.antiDemoteAction === 'promote') {

                        if (metadata.participants.find(p => p.id === author)?.admin) {
                            await client.groupParticipantsUpdate(keizzah.id, [author], 'demote');
                        }

                        await client.groupParticipantsUpdate(keizzah.id, [target], 'promote');

                        await client.sendMessage(keizzah.id, {
                            text: `⚠️ @${authorName} demoted for trying to demote @${targetName}\n✅ @${targetName} has been re-promoted!`,
                            mentions: [author, target]
                        });
                    }
                    else if (settings.antiDemoteAction === 'warn') {
                        const warnCount = incrementAntiDemoteWarnCount(keizzah.id, author);

                        if (warnCount >= settings.warn_limit) {
                            await client.groupParticipantsUpdate(keizzah.id, [author], 'remove');
                            await client.sendMessage(keizzah.id, {
                                text: `🚫 @${authorName} removed after ${warnCount} warnings for unauthorized demotions!`,
                                mentions: [author]
                            });
                            resetAntiDemoteWarnCount(keizzah.id, author);
                        } else {

                            await client.groupParticipantsUpdate(keizzah.id, [target], 'promote');

                            await client.sendMessage(keizzah.id, {
                                text: `⚠️ Warning ${warnCount}/${settings.warn_limit} @${authorName}! Unauthorized demotion is not allowed!\n@${targetName} has been re-promoted.`,
                                mentions: [author, target]
                            });
                        }
                    }
                } catch (err) {
                    console.error('Anti-demote action error:', err);
                }
                return;
            }


            if (settings.enabled && settings.showPromotions) {
                if (keizzah.action === 'promote') {
                    const authorName = author.split('@')[0];
                    const targetName = target.split('@')[0];
                    await client.sendMessage(keizzah.id, {
                        text: `🎉 @${authorName} promoted @${targetName} to admin!`,
                        mentions: [author, target]
                    });
                }
                else if (keizzah.action === 'demote') {
                    const authorName = author.split('@')[0];
                    const targetName = target.split('@')[0];
                    await client.sendMessage(keizzah.id, {
                        text: `⚠️ @${authorName} demoted @${targetName} from admin.`,
                        mentions: [author, target]
                    });
                }
            }
        }


        if (settings.enabled) {

            for (const participant of keizzah.participants) {
                const num = participantJid(participant);
                if (!num) continue;
                const userName = num.split('@')[0];
                const dpuser = await getProfilePic(num);


                const sendEventMessage = async (message) => {
                    try {
                        await client.sendMessage(keizzah.id, {
                            image: { url: dpuser },
                            caption: message,
                            mentions: [num],
                            contextInfo: getContextInfo([num])
                        });
                    } catch (imgErr) {
                        console.error('Group event image failed, sending text:', imgErr.message);
                        await client.sendMessage(keizzah.id, {
                            text: message,
                            mentions: [num],
                            contextInfo: getContextInfo([num])
                        });
                    }
                };

                if (keizzah.action === 'add') {
                    const message = settings.welcomeMessage
                        .replace(/@user/g, `@${userName}`)
                        .replace(/{group}/g, metadata.subject)
                        .replace(/{count}/g, count)
                        .replace(/{time}/g, time)
                        .replace(/{desc}/g, metadata.desc || 'No description');

                    await sendEventMessage(message);
                }
                else if (keizzah.action === 'remove') {
                    const message = settings.goodbyeMessage
                        .replace(/@user/g, `@${userName}`)
                        .replace(/{time}/g, time)
                        .replace(/{count}/g, count);

                    await sendEventMessage(message);
                }
            }
        }
    } catch (err) {
        console.error('Group event error:', err);
    }
});
 //========================================================================================================================
const cleanup = () => {
    if (store) {
        store.destroy();
    }
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

    } catch (error) {
        KeithLogger.error('Socket initialization error:', error);
        setTimeout(() => reconnectWithRetry(), RECONNECT_DELAY);
    }
}

async function reconnectWithRetry() {
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        KeithLogger.error('Max reconnection attempts reached. Exiting...');
        process.exit(1);
    }

    reconnectAttempts++;
    const delay = Math.min(RECONNECT_DELAY * Math.pow(2, reconnectAttempts - 1), 300000);

    KeithLogger.warning(`Reconnection attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS} in ${delay}ms...`);

    setTimeout(async () => {
        try {
            await startKeith();
        } catch (error) {
            KeithLogger.error('Reconnection failed:', error);
            reconnectWithRetry();
        }
    }, delay);
}

setTimeout(() => {
    startKeith().catch(err => {
        KeithLogger.error("Initialization error:", err);
        reconnectWithRetry();
    });
}, 5000);
