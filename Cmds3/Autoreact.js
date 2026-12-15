
const { keith } = require('../commandHandler');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const fs = require('fs-extra');
const path = require('path');
const os = require('os');

const BASE = 'https://chat.motiftech.io';
const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Mobile Safari/537.36';

const MIME_BY_EXT = {
  '.pdf': 'application/pdf', '.txt': 'text/plain', '.md': 'text/plain',
  '.csv': 'text/plain', '.json': 'text/plain', '.xml': 'text/plain',
  '.html': 'text/plain', '.htm': 'text/plain', '.js': 'text/plain',
  '.mjs': 'text/plain', '.cjs': 'text/plain', '.ts': 'text/plain',
  '.py': 'text/plain', '.java': 'text/plain', '.c': 'text/plain',
  '.cpp': 'text/plain', '.go': 'text/plain', '.rs': 'text/plain',
  '.rb': 'text/plain', '.php': 'text/plain', '.sh': 'text/plain',
  '.sql': 'text/plain', '.yaml': 'text/plain', '.yml': 'text/plain',
  '.toml': 'text/plain', '.ini': 'text/plain', '.log': 'text/plain',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wav': 'audio/wav',
  '.zip': 'application/zip',
};

function guessMime(filename) {
  const lower = String(filename).toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot >= 0) {
    const ext = lower.slice(dot);
    if (MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  }
  return 'application/octet-stream';
}

async function findActionHashes() {
  const res = await fetch(`${BASE}/chat`, { headers: { 'User-Agent': UA } });
  const html = await res.text();

  const chunks = [...new Set(
    (html.match(/\/_next\/static\/chunks\/[^"'\s]+\.js/g) || []).map(u => BASE + u)
  )];

  const priority = chunks.filter(u =>
    u.includes('2081') || u.includes('7510') || u.includes('app/layout')
  );
  const ordered = [...priority, ...chunks.filter(u => !priority.includes(u))];

  const hashes = [];
  const seen = new Set();

  for (const url of ordered) {
    try {
      const js = await (await fetch(url, { headers: { 'User-Agent': UA } })).text();
      const re = /createServerReference\s*\)?\s*\(\s*["']([a-f0-9]{40,44})["']/g;
      let m;
      while ((m = re.exec(js)) !== null) {
        if (!seen.has(m[1])) { seen.add(m[1]); hashes.push(m[1]); }
      }
    } catch {}
  }

  if (!hashes.length) throw new Error('No action hash found');
  return hashes;
}

function absoluteUrl(u) {
  const s = String(u || '');
  if (s.startsWith('http')) return s;
  if (s.startsWith('/')) return BASE + s;
  return `${BASE}/${s.replace(/^\/+/, '')}`;
}

async function uploadFile(buffer, filename) {
  // Bootstrap a conversation first — upload requires conversation_id
  const bootRes = await motifChat('\u200b', []);
  const convId = bootRes.conversationId;

  if (!convId) throw new Error('Failed to get conversation_id for upload');

  const mime = guessMime(filename);
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), filename);
  form.append('conversation_id', convId);

  const res = await fetch(`${BASE}/api/file/upload/direct`, {
    method: 'POST',
    headers: {
      Referer: `${BASE}/chat`,
      Origin: BASE,
      'User-Agent': UA
    },
    body: form
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Upload failed (${res.status}): ${txt.slice(0, 200)}`);
  }

  const data = await res.json();
  if (!data.file_id) throw new Error('No file_id in upload response');
  return { fileId: data.file_id, convId };
}

async function motifChat(text, fileIds = []) {
  const hashes = await findActionHashes();
  let lastError = null;
  let payload = null;

  for (const hash of hashes) {
    try {
      const initRes = await fetch(`${BASE}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=UTF-8',
          'next-action': hash,
          'User-Agent': UA,
          Referer: `${BASE}/chat`
        },
        body: JSON.stringify([{
          brainstormingMode: 'auto',
          conversationId: null,
          documentReference: '$undefined',
          fileIds: fileIds.length ? fileIds : '$undefined',
          language: 'en',
          projectId: null,
          query: text,
          reasoningEffort: 'small',
          templateId: null,
          timezone: 'Asia/Jakarta',
          uiLocale: 'en'
        }])
      });

      if (!initRes.ok) { lastError = `HTTP ${initRes.status}`; continue; }

      const initText = await initRes.text();
      let found = null;
      for (const line of initText.split('\n')) {
        const m = line.match(/^\d+:(\{.*\})$/);
        if (!m) continue;
        try {
          const obj = JSON.parse(m[1]);
          if (obj?.url && obj?.body) { found = obj; break; }
        } catch {}
      }

      if (found?.url && String(found.url).includes('/api/v1/enterprise/chat')) {
        found.url = absoluteUrl(found.url);
        payload = found;
        break;
      }
      lastError = 'Invalid payload shape';
    } catch (err) { lastError = err.message; }
  }

  if (!payload) throw new Error(`Init failed: ${lastError}`);

  const body = {};
  for (const [k, v] of Object.entries(payload.body)) {
    if (v !== '$undefined') body[k] = v;
  }
  if (fileIds.length) body.file_ids = fileIds;

  const streamRes = await fetch(payload.url, {
    method: 'POST',
    headers: {
      Accept: 'text/event-stream',
      'Content-Type': 'application/json',
      'User-Agent': UA,
      Origin: BASE,
      Referer: `${BASE}/chat`
    },
    body: JSON.stringify(body)
  });

  if (!streamRes.ok) {
    const errText = await streamRes.text().catch(() => '');
    throw new Error(`Stream HTTP ${streamRes.status}: ${errText.slice(0, 200)}`);
  }

  const reader = streamRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '', fullText = '', conversationId = null;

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
        if (d.type === 'shared.data.conversation_id') conversationId = d.data;
        if (d.type === 'chat.text') fullText += d.data;
      } catch {}
    }
  }

  return { text: fullText.trim(), conversationId };
}

async function handleMedia(quotedMsg, client) {
  const msgNode = quotedMsg.imageMessage || quotedMsg.documentMessage ||
                  quotedMsg.videoMessage || quotedMsg.audioMessage;
  const type = quotedMsg.imageMessage ? 'imageMessage'
             : quotedMsg.documentMessage ? 'documentMessage'
             : quotedMsg.videoMessage ? 'videoMessage'
             : quotedMsg.audioMessage ? 'audioMessage' : null;

  if (!type || !msgNode) return null;

  const buffer = await downloadMediaMessage(
    { message: { [type]: msgNode } },
    'buffer',
    {},
    { reuploadRequest: client.updateMediaMessage, logger: console }
  );

  const fileName = msgNode.fileName || `media-${Date.now()}.${quotedMsg.imageMessage ? 'jpg' : 'bin'}`;
  return { buffer, fileName };
}

keith({
  pattern: 'motif',
  category: 'Ai',
  description: 'Chat with Motif AI (supports image/file context)',
  filename: __filename
}, async (from, client, conText) => {
  const { q, quotedMsg, reply, mek } = conText;

  if (!q) return reply('📌 Usage: `.motif <text>`\nOr reply to an image/file with `.motif <question>`');

  try {
    let fileIds = [];

    // If user replied to media, upload it first
    if (quotedMsg && (quotedMsg.imageMessage || quotedMsg.documentMessage ||
                      quotedMsg.videoMessage || quotedMsg.audioMessage)) {
      await reply('📤 Uploading media...');
      const media = await handleMedia(quotedMsg, client);
      if (media) {
        const uploaded = await uploadFile(media.buffer, media.fileName);
        fileIds = [uploaded.fileId];
      }
    }

  //  await reply('💭 Thinking...');
    const result = await motifChat(q.trim(), fileIds);
    await client.sendMessage(from, { text: result.text || '❌ No response' }, { quoted: mek });

  } catch (err) {
    console.error('motif error:', err);
    await reply(`❌ ${err.message}`);
  }
});
