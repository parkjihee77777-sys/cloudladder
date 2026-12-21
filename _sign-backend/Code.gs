/**
 * 구름사다리 전자계약 — 서버 (Google Apps Script)
 *
 * 처음 한 번만:
 *   1) 아래 ADMIN_KEY_FOR_SETUP 에 관리 화면 비밀번호를 적고 저장
 *   2) 위 메뉴에서 함수 'setup' 을 골라 실행 → 권한 허용
 *   3) 비밀번호를 다시 '' 로 지우고 저장 (비밀번호는 스크립트 속성에 따로 보관돼요)
 *   4) 배포 → 새 배포 → 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자 → 배포
 *   5) 나온 웹 앱 URL(…/exec)을 알려 주세요
 *
 * 저장 위치: 내 구글 드라이브 '구름사다리 전자계약' 폴더 (원본·완료본 PDF, 서명 이미지, 기록 시트)
 */

const ADMIN_KEY_FOR_SETUP = '';
const SITE = 'https://cloudladder.co.kr/sign/';
const SENDER_NAME = '구름사다리';
const TZ = 'Asia/Seoul';

const HEAD = ['id', 'token', 'status', 'title', 'partyOrg', 'partyName', 'partyEmail',
  'companyName', 'companySigner', 'createdAt', 'originalFileId', 'originalHash', 'companySigFileId',
  'signerName', 'signerPosition', 'signedAt', 'signerUA', 'signerSigFileId',
  'finalFileId', 'finalHash', 'completedAt', 'codeHash', 'codeExp', 'codeTries', 'codeSentAt', 'note',
  'fields', 'partyValues'];

const PROPS = PropertiesService.getScriptProperties();

/* ---------- 처음 설정 ---------- */
function setup() {
  if (ADMIN_KEY_FOR_SETUP && ADMIN_KEY_FOR_SETUP.length >= 8) {
    PROPS.setProperty('ADMIN_KEY', ADMIN_KEY_FOR_SETUP);
  } else if (!PROPS.getProperty('ADMIN_KEY')) {
    throw new Error('ADMIN_KEY_FOR_SETUP 에 8자 이상 비밀번호를 적고 다시 실행하세요.');
  }
  let folderId = PROPS.getProperty('FOLDER_ID');
  if (!folderId) {
    folderId = DriveApp.createFolder('구름사다리 전자계약').getId();
    PROPS.setProperty('FOLDER_ID', folderId);
  }
  if (!PROPS.getProperty('SHEET_ID')) {
    const ss = SpreadsheetApp.create('구름사다리 전자계약 기록');
    const sh = ss.getSheets()[0];
    sh.setName('계약');
    sh.getRange(1, 1, 1000, HEAD.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
    DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(folderId));
    PROPS.setProperty('SHEET_ID', ss.getId());
  }
  if (!PROPS.getProperty('ADMIN_EMAIL')) {
    PROPS.setProperty('ADMIN_EMAIL', Session.getEffectiveUser().getEmail());
  }
  // 메일 권한도 여기서 한 번에 받아 둡니다.
  MailApp.getRemainingDailyQuota();
  Logger.log('설정 완료. 폴더: https://drive.google.com/drive/folders/' + folderId);
}

/* ---------- 요청 처리 ---------- */
function doGet() {
  return out({ ok: true, service: 'cloudladder-sign' });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const fn = ROUTES[req.action];
    if (!fn) throw new Error('알 수 없는 요청이에요.');
    return out(Object.assign({ ok: true }, fn(req) || {}));
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  }
}

const ROUTES = {
  /* 상대방(서명자) */
  get: function (req) {
    const rec = mustFind(req.id);
    auth(req, rec);
    if (rec.status === 'canceled') throw new Error('취소된 계약이에요.');
    return { contract: publicView(rec, true) };
  },

  sendCode: function (req) {
    return withLock(function () {
      const rec = mustFind(req.id);
      authToken(req, rec);
      if (rec.status !== 'waiting') throw new Error('이미 서명이 끝난 계약이에요.');
      const now = Date.now();
      if (rec.codeSentAt && now - Number(rec.codeSentAt) < 60 * 1000) {
        throw new Error('인증코드는 1분 뒤에 다시 받을 수 있어요.');
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      update(rec, { codeHash: sha(rec.id + ':' + code), codeExp: String(now + 10 * 60 * 1000), codeTries: '0', codeSentAt: String(now) });
      MailApp.sendEmail({
        to: rec.partyEmail,
        name: SENDER_NAME,
        subject: '[구름사다리] 전자계약 인증코드 ' + code,
        htmlBody: mailBox('전자계약 인증코드',
          '<p>「' + esc(rec.title) + '」 서명 화면에 아래 인증코드를 넣어 주세요. 10분 동안 쓸 수 있어요.</p>' +
          '<p style="font-size:30px;font-weight:700;letter-spacing:6px;margin:18px 0">' + code + '</p>' +
          '<p style="color:#777">직접 요청하지 않았다면 이 메일은 무시해 주세요.</p>')
      });
      return { maskedEmail: mask(rec.partyEmail) };
    });
  },

  sign: function (req) {
    return withLock(function () {
      const rec = mustFind(req.id);
      authToken(req, rec);
      if (rec.status !== 'waiting') throw new Error('이미 서명이 끝난 계약이에요.');
      checkCode(rec, req.code);
      const name = clean(req.name, 40);
      if (!name) throw new Error('이름을 적어 주세요.');
      if (!req.agree) throw new Error('전자서명 동의가 필요해요.');
      const fields = parseJson(rec.fields, []);
      const vals = {};
      fields.filter(function (f) { return f.type === 'partyText'; }).forEach(function (f) {
        const v = clean((req.values || {})[f.id], 200);
        if (f.required && !v) throw new Error('\'' + f.label + '\' 칸을 채워 주세요.');
        vals[f.id] = v;
      });
      const sigBlob = pngBlob(req.signature, rec.id + '_상대방서명.png');
      const sigId = folder().createFile(sigBlob).getId();
      const signedAt = new Date().toISOString();
      update(rec, {
        status: 'signed', signerName: name, signerPosition: clean(req.position, 40),
        signedAt: signedAt, signerUA: clean(req.ua, 300), signerSigFileId: sigId,
        codeHash: '', codeExp: '', codeTries: '', codeSentAt: '', partyValues: JSON.stringify(vals)
      });
      return { contract: publicView(mustFind(rec.id), false) };
    });
  },

  finalize: function (req) {
    return withLock(function () {
      const rec = mustFind(req.id);
      auth(req, rec);
      if (rec.status === 'done') return { finalHash: rec.finalHash, already: true };
      if (rec.status !== 'signed') throw new Error('아직 서명 전이에요.');
      const bytes = Utilities.base64Decode(req.pdf || '');
      if (bytes.length < 100 || String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') {
        throw new Error('완료본 PDF가 올바르지 않아요.');
      }
      const name = safeName(rec.title) + '_서명완료_' + rec.id + '.pdf';
      const blob = Utilities.newBlob(bytes, 'application/pdf', name);
      const fileId = folder().createFile(blob).getId();
      const finalHash = hexHash(bytes);
      update(rec, { status: 'done', finalFileId: fileId, finalHash: finalHash, completedAt: new Date().toISOString() });
      sendDoneMail(mustFind(rec.id), blob);
      return { finalHash: finalHash };
    });
  },

  download: function (req) {
    const rec = mustFind(req.id);
    auth(req, rec);
    if (rec.status !== 'done') throw new Error('아직 완료본이 없어요.');
    const blob = DriveApp.getFileById(rec.finalFileId).getBlob();
    return { pdf: Utilities.base64Encode(blob.getBytes()), name: blob.getName(), finalHash: rec.finalHash };
  },

  /* 관리 */
  adminCheck: function (req) {
    adminAuth(req);
    return { adminEmail: PROPS.getProperty('ADMIN_EMAIL'), quota: MailApp.getRemainingDailyQuota(), seal: sigData(PROPS.getProperty('SEAL_FILE_ID')) };
  },

  // 회사 도장(기본 서명)을 드라이브에 보관 — 홈페이지 저장소에는 올리지 않아요
  adminSaveSeal: function (req) {
    adminAuth(req);
    const id = folder().createFile(pngBlob(req.seal, '회사도장.png')).getId();
    const old = PROPS.getProperty('SEAL_FILE_ID');
    PROPS.setProperty('SEAL_FILE_ID', id);
    if (old) { try { DriveApp.getFileById(old).setTrashed(true); } catch (e) {} }
    return {};
  },

  adminList: function (req) {
    adminAuth(req);
    return {
      items: readAll().reverse().map(function (r) {
        return {
          id: r.id, status: r.status, title: r.title, partyOrg: r.partyOrg, partyName: r.partyName,
          partyEmail: r.partyEmail, createdAt: r.createdAt, signedAt: r.signedAt, completedAt: r.completedAt,
          signerName: r.signerName, finalHash: r.finalHash, fields: parseJson(r.fields, []),
          link: SITE + '?id=' + r.id + '&t=' + r.token,
          finalUrl: r.finalFileId ? 'https://drive.google.com/file/d/' + r.finalFileId + '/view' : ''
        };
      })
    };
  },

  adminCreate: function (req) {
    adminAuth(req);
    return withLock(function () {
      const title = clean(req.title, 120);
      const partyEmail = clean(req.partyEmail, 120).toLowerCase();
      if (!title) throw new Error('계약서 이름을 적어 주세요.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partyEmail)) throw new Error('상대방 이메일을 확인해 주세요.');
      const bytes = Utilities.base64Decode(req.pdf || '');
      if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') throw new Error('PDF 파일만 올릴 수 있어요.');
      if (bytes.length > 20 * 1024 * 1024) throw new Error('PDF는 20MB 이하만 올릴 수 있어요.');
      const id = newId();
      const f = folder();
      const origId = f.createFile(Utilities.newBlob(bytes, 'application/pdf', safeName(title) + '_원본_' + id + '.pdf')).getId();
      const sigId = f.createFile(pngBlob(req.companySignature, id + '_회사서명.png')).getId();
      const rec = {
        id: id, token: randomToken(), status: 'waiting', title: title,
        partyOrg: clean(req.partyOrg, 80), partyName: clean(req.partyName, 40), partyEmail: partyEmail,
        companyName: clean(req.companyName, 80) || '주식회사 구름사다리',
        companySigner: clean(req.companySigner, 60) || '대표이사 박지희',
        createdAt: new Date().toISOString(), originalFileId: origId, originalHash: hexHash(bytes),
        companySigFileId: sigId, note: clean(req.note, 300), fields: JSON.stringify(cleanFields(req.fields))
      };
      const sh = sheet();
      sh.getRange(sh.getLastRow() + 1, 1, 1, HEAD.length).setNumberFormat('@')
        .setValues([HEAD.map(function (h) { return rec[h] == null ? '' : String(rec[h]); })]);
      const link = SITE + '?id=' + id + '&t=' + rec.token;
      let mailed = false;
      if (req.sendMail) { sendInvite(rec, link); mailed = true; }
      return { id: id, link: link, mailed: mailed };
    });
  },

  adminResend: function (req) {
    adminAuth(req);
    const rec = mustFind(req.id);
    if (rec.status !== 'waiting') throw new Error('서명 대기 중인 계약만 다시 보낼 수 있어요.');
    sendInvite(rec, SITE + '?id=' + rec.id + '&t=' + rec.token);
    return {};
  },

  adminCancel: function (req) {
    adminAuth(req);
    return withLock(function () {
      const rec = mustFind(req.id);
      if (rec.status === 'done') throw new Error('완료된 계약은 취소할 수 없어요.');
      update(rec, { status: 'canceled' });
      return {};
    });
  }
};

/* ---------- 메일 ---------- */
function sendInvite(rec, link) {
  MailApp.sendEmail({
    to: rec.partyEmail,
    name: SENDER_NAME,
    replyTo: PROPS.getProperty('ADMIN_EMAIL'),
    subject: '[구름사다리] 「' + rec.title + '」 서명을 부탁드립니다',
    htmlBody: mailBox('계약서 서명 요청',
      '<p>' + esc(rec.partyName || '') + (rec.partyName ? ' 님, ' : '') + '안녕하세요. ' + esc(rec.companyName) + '입니다.</p>' +
      '<p>「' + esc(rec.title) + '」 계약서를 보내드립니다. 아래 버튼을 눌러 내용을 확인하시고 서명해 주세요.</p>' +
      '<p style="margin:22px 0"><a href="' + link + '" style="background:#4A7A52;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">계약서 보고 서명하기</a></p>' +
      '<p style="color:#777;font-size:13px">서명할 때 이 메일 주소로 인증코드가 한 번 더 가요. 서명이 끝나면 양쪽 서명이 들어간 완료본 PDF를 메일로 보내드립니다.</p>')
  });
}

function sendDoneMail(rec, blob) {
  const body = mailBox('계약 체결 완료',
    '<p>「' + esc(rec.title) + '」 계약서에 양쪽 서명이 모두 끝났습니다. 완료본 PDF를 첨부합니다.</p>' +
    '<table style="font-size:14px;border-collapse:collapse">' +
    row('문서 번호', rec.id) + row('서명자', rec.signerName + (rec.signerPosition ? ' (' + rec.signerPosition + ')' : '')) +
    row('서명 시각', kst(rec.signedAt)) + row('완료본 SHA-256', '<span style="font-family:monospace;font-size:12px">' + rec.finalHash + '</span>') +
    '</table>' +
    '<p style="color:#777;font-size:13px">SHA-256은 파일의 지문 같은 값이에요. 파일이 한 글자라도 바뀌면 값이 달라집니다.</p>');
  const subject = '[구름사다리] 「' + rec.title + '」 계약 체결 완료';
  MailApp.sendEmail({ to: rec.partyEmail, name: SENDER_NAME, replyTo: PROPS.getProperty('ADMIN_EMAIL'), subject: subject, htmlBody: body, attachments: [blob] });
  MailApp.sendEmail({ to: PROPS.getProperty('ADMIN_EMAIL'), name: SENDER_NAME, subject: subject + ' (' + (rec.partyOrg || rec.partyName) + ')', htmlBody: body, attachments: [blob] });
}

function mailBox(title, inner) {
  return '<div style="font-family:Apple SD Gothic Neo,Malgun Gothic,sans-serif;max-width:560px;color:#3D3A33;line-height:1.7">' +
    '<div style="font-size:20px;font-weight:700;color:#4A7A52;margin-bottom:12px">' + title + '</div>' + inner +
    '<hr style="border:0;border-top:1px solid #ddd;margin:24px 0 10px"><div style="font-size:12px;color:#999">주식회사 구름사다리 · cloudladder.co.kr</div></div>';
}
function row(k, v) { return '<tr><td style="padding:4px 12px 4px 0;color:#777">' + k + '</td><td style="padding:4px 0">' + v + '</td></tr>'; }

/* ---------- 도우미 ---------- */
function out(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function sheet() { return SpreadsheetApp.openById(PROPS.getProperty('SHEET_ID')).getSheetByName('계약'); }
function folder() { return DriveApp.getFolderById(PROPS.getProperty('FOLDER_ID')); }

function readAll() {
  const sh = sheet();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const vals = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  return vals.map(function (v, i) {
    const o = { _row: i + 2 };
    HEAD.forEach(function (h, j) { o[h] = v[j] === '' || v[j] == null ? '' : String(v[j]); });
    return o;
  });
}
function mustFind(id) {
  if (!id) throw new Error('계약을 찾을 수 없어요.');
  const r = readAll().filter(function (x) { return x.id === String(id); })[0];
  if (!r) throw new Error('계약을 찾을 수 없어요.');
  return r;
}
function update(rec, patch) {
  const sh = sheet();
  Object.keys(patch).forEach(function (k) {
    const col = HEAD.indexOf(k);
    if (col < 0) return;
    sh.getRange(rec._row, col + 1).setNumberFormat('@').setValue(patch[k] == null ? '' : String(patch[k]));
    rec[k] = patch[k];
  });
}
function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function adminAuth(req) {
  const key = PROPS.getProperty('ADMIN_KEY');
  if (!key || !req.key || !same(String(req.key), key)) throw new Error('관리 비밀번호가 맞지 않아요.');
}
function authToken(req, rec) {
  if (!req.t || !same(String(req.t), rec.token)) throw new Error('링크가 올바르지 않아요.');
}
function auth(req, rec) {
  if (req.key) return adminAuth(req);
  authToken(req, rec);
}
function checkCode(rec, code) {
  if (!rec.codeHash) throw new Error('인증코드를 먼저 받아 주세요.');
  if (Date.now() > Number(rec.codeExp)) throw new Error('인증코드 시간이 지났어요. 다시 받아 주세요.');
  const tries = Number(rec.codeTries || 0);
  if (tries >= 5) throw new Error('인증코드를 5번 틀렸어요. 새로 받아 주세요.');
  if (!same(sha(rec.id + ':' + String(code || '').trim()), rec.codeHash)) {
    update(rec, { codeTries: String(tries + 1) });
    throw new Error('인증코드가 맞지 않아요.');
  }
}

function publicView(rec, withPdf) {
  const v = {
    id: rec.id, status: rec.status, title: rec.title, partyOrg: rec.partyOrg, partyName: rec.partyName,
    maskedEmail: mask(rec.partyEmail), companyName: rec.companyName, companySigner: rec.companySigner,
    createdAt: rec.createdAt, originalHash: rec.originalHash,
    companySignature: sigData(rec.companySigFileId),
    partyEmail: rec.partyEmail, fields: parseJson(rec.fields, [])
  };
  if (rec.status === 'signed' || rec.status === 'done') {
    v.signerName = rec.signerName; v.signerPosition = rec.signerPosition; v.signedAt = rec.signedAt;
    v.signerUA = rec.signerUA; v.signerSignature = sigData(rec.signerSigFileId);
    v.partyEmailMasked = mask(rec.partyEmail);
    v.partyValues = parseJson(rec.partyValues, {});
  }
  if (rec.status === 'done') { v.finalHash = rec.finalHash; v.completedAt = rec.completedAt; }
  if (withPdf && rec.status !== 'done') {
    v.pdf = Utilities.base64Encode(DriveApp.getFileById(rec.originalFileId).getBlob().getBytes());
  }
  return v;
}
function parseJson(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
// 계약서 위에 놓을 칸: 위치는 쪽 크기에 대한 비율(0~1)
function cleanFields(list) {
  if (!Array.isArray(list)) return [];
  const types = ['partySig', 'companySig', 'partyText', 'companyText', 'date'];
  return list.slice(0, 40).filter(function (f) { return f && types.indexOf(f.type) >= 0; }).map(function (f, i) {
    const n = function (v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0; };
    return {
      id: clean(f.id, 20) || ('f' + i), type: f.type, page: Math.max(0, Math.floor(Number(f.page) || 0)),
      x: n(f.x), y: n(f.y), w: n(f.w), h: n(f.h),
      label: clean(f.label, 30), value: clean(f.value, 200), required: !!f.required,
      cover: !!f.cover, align: f.align === 'center' ? 'center' : 'left', prefill: f.prefill === 'email' ? 'email' : ''
    };
  });
}
function sigData(fileId) {
  if (!fileId) return '';
  return 'data:image/png;base64,' + Utilities.base64Encode(DriveApp.getFileById(fileId).getBlob().getBytes());
}
function pngBlob(dataUrl, name) {
  const m = /^data:image\/png;base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('서명 이미지가 없어요.');
  const bytes = Utilities.base64Decode(m[1]);
  if (bytes.length > 800 * 1024) throw new Error('서명 이미지가 너무 커요.');
  return Utilities.newBlob(bytes, 'image/png', name);
}

function hexHash(bytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function sha(s) { return hexHash(Utilities.newBlob(s).getBytes()); }
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function randomToken() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }
function newId() {
  return Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
}
function clean(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function safeName(s) { return String(s).replace(/[\\\/:*?"<>|#%&{}$!'@+`=]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || '계약서'; }
function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function mask(email) {
  const p = String(email || '').split('@');
  if (p.length !== 2) return '';
  return p[0].slice(0, 2) + '***@' + p[1];
}
function kst(iso) { return iso ? Utilities.formatDate(new Date(iso), TZ, 'yyyy-MM-dd HH:mm:ss') + ' (KST)' : ''; }
