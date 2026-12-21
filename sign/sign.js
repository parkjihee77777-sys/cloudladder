// 구름사다리 전자계약 — 화면 공용 코드
import * as pdfjs from './vendor/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;

export const API = window.SIGN_API;

export async function api(body) {
  if (!API) throw new Error('서버 주소가 아직 설정되지 않았어요.');
  let res;
  try {
    res = await fetch(API, { method: 'POST', body: JSON.stringify(body) });
  } catch (e) {
    throw new Error('서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.');
  }
  let data;
  try { data = await res.json(); } catch (e) { throw new Error('서버 응답을 읽지 못했어요.'); }
  if (!data.ok) throw new Error(data.error || '알 수 없는 오류가 났어요.');
  return data;
}

/* ---------- 바이트 / base64 ---------- */
export function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function bytesToB64(bytes) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(s);
}
export async function sha256Hex(bytes) {
  const d = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export function downloadBytes(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function kst(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
  const g = t => (p.find(x => x.type === t) || {}).value;
  return `${g('year')}-${g('month')}-${g('day')} ${g('hour')}:${g('minute')}:${g('second')} (KST)`;
}
export function fileSafe(s) { return String(s).replace(/[\\/:*?"<>|#%&{}$!'@+`=()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || '계약서'; }

/* ---------- PDF 보기 ---------- */
export async function renderPdf(container, bytes) {
  container.innerHTML = '';
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const width = Math.min(container.clientWidth || 760, 900);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const boxes = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: (width / base.width) * ratio });
    const c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height;
    c.style.width = '100%';
    c.className = 'pdf-page';
    c.setAttribute('aria-label', `${i}쪽`);
    const box = document.createElement('div');
    box.className = 'page-box';
    box.dataset.page = i - 1;
    box.appendChild(c);
    container.appendChild(box);
    boxes.push(box);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }
  return boxes;
}

// 쪽 위에 칸 표시
export function overlayField(box, f, cls) {
  const d = document.createElement('div');
  d.className = 'fbox ' + (cls || '');
  d.style.left = f.x * 100 + '%'; d.style.top = f.y * 100 + '%';
  d.style.width = f.w * 100 + '%'; d.style.height = f.h * 100 + '%';
  d.textContent = f.label || '';
  d.dataset.id = f.id;
  box.appendChild(d);
  return d;
}

/* ---------- 서명 패드 ---------- */
export class SignaturePad {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.empty = true;
    this.resize();
    let drawing = false, last = null;
    const pos = e => {
      const r = this.c.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (this.c.width / r.width), y: (e.clientY - r.top) * (this.c.height / r.height) };
    };
    canvas.addEventListener('pointerdown', e => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); this.dot(last); e.preventDefault(); });
    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const p = pos(e);
      const ctx = this.ctx;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p; this.empty = false; e.preventDefault();
    });
    const end = () => { drawing = false; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }
  resize() {
    const r = this.c.getBoundingClientRect();
    const w = Math.max(300, Math.round((r.width || 480) * 2));
    this.c.width = w; this.c.height = Math.round(w * 0.36);
    this.style();
  }
  style() {
    const ctx = this.ctx;
    ctx.lineWidth = Math.max(4, this.c.width / 160);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1b2a4a';
  }
  dot(p) {
    const ctx = this.ctx;
    ctx.beginPath(); ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    this.empty = false;
  }
  clear() { this.ctx.clearRect(0, 0, this.c.width, this.c.height); this.empty = true; this.style(); }
  async loadImage(src) {
    const img = await loadImg(src);
    this.clear();
    const s = Math.min(this.c.width * 0.9 / img.width, this.c.height * 0.9 / img.height);
    const w = img.width * s, h = img.height * s;
    this.ctx.drawImage(img, (this.c.width - w) / 2, (this.c.height - h) / 2, w, h);
    this.empty = false;
  }
  // 흰 배경은 투명하게, 여백은 잘라서 PNG로
  toPng() {
    if (this.empty) return '';
    const { width: W, height: H } = this.c;
    const data = this.ctx.getImageData(0, 0, W, H);
    const d = data.data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3] > 0 && d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) d[i + 3] = 0;
      if (d[i + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return '';
    const pad = 12;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    tmp.getContext('2d').putImageData(data, 0, 0);
    const out = document.createElement('canvas');
    const scale = Math.min(1, 700 / (x1 - x0 + 1));
    out.width = Math.round((x1 - x0 + 1) * scale); out.height = Math.round((y1 - y0 + 1) * scale);
    out.getContext('2d').drawImage(tmp, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  }
}
export function loadImg(src) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('이미지를 열지 못했어요.')); i.src = src; });
}
export function fileToDataUrl(file) {
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
}

/* ---------- 완료본 PDF 만들기 ---------- */
// 원본의 모든 쪽 아래에 문서 번호·쪽수와 양쪽 서명을 작게 넣고(간인 대신), 맨 뒤에 '전자서명 확인서'를 붙입니다.
export async function buildFinalPdf(originalBytes, c) {
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
  const doc = await PDFDocument.load(originalBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const coSig = await doc.embedPng(b64ToBytes(c.companySignature.split(',')[1]));
  const paSig = await doc.embedPng(b64ToBytes(c.signerSignature.split(',')[1]));
  const pages = doc.getPages();
  const n = pages.length + 1;
  await drawFields(doc, pages, c, coSig, paSig);
  pages.forEach((p, i) => {
    const { width } = p.getSize();
    const label = `CLOUDLADDER e-Contract  No. ${c.id}  ${i + 1}/${n}`;
    p.drawText(label, { x: 24, y: 12, size: 6.5, font, color: rgb(0.45, 0.45, 0.45) });
    const h = 18;
    let x = width - 24;
    for (const s of [paSig, coSig]) {
      const w = Math.min(60, s.width * (h / s.height));
      x -= w;
      p.drawImage(s, { x, y: 8, width: w, height: Math.min(h, s.height * (w / s.width)) });
      x -= 8;
    }
  });
  const certPng = await drawCertificate(c, n);
  const img = await doc.embedPng(certPng);
  const page = doc.addPage([595.28, 841.89]);
  page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  doc.setTitle(`${c.title} (서명 완료)`);
  doc.setProducer('cloudladder.co.kr e-Contract');
  doc.setModificationDate(new Date());
  return await doc.save();
}

// 계약서 위의 칸(서명·입력값·날짜) 그리기
export function fieldText(f, c) {
  if (f.type === 'date') return c.signedAt ? kstDate(c.signedAt) : '';
  if (f.type === 'companyText') return f.value || '';
  if (f.type === 'partyText') return (c.partyValues || {})[f.id] || '';
  return '';
}
export function kstDate(iso) {
  const p = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(iso));
  const g = t => (p.find(x => x.type === t) || {}).value;
  return `${g('year')}년 ${g('month')}월 ${g('day')}일`;
}
async function drawFields(doc, pages, c, coSig, paSig) {
  const { rgb } = window.PDFLib;
  for (const f of (c.fields || [])) {
    const p = pages[f.page];
    if (!p) continue;
    const { width: W, height: H } = p.getSize();
    const x = f.x * W, w = f.w * W, h = f.h * H, y = H - f.y * H - h;
    if (f.cover) p.drawRectangle({ x, y, width: w, height: h, color: rgb(1, 1, 1) });
    if (f.type === 'partySig' || f.type === 'companySig') {
      const s = f.type === 'partySig' ? paSig : coSig;
      const k = Math.min(w / s.width, h / s.height);
      p.drawImage(s, { x: x + (w - s.width * k) / 2, y: y + (h - s.height * k) / 2, width: s.width * k, height: s.height * k });
      continue;
    }
    const text = fieldText(f, c);
    if (!text) continue;
    const png = await textPng(text, w, h, f.align);
    const img = await doc.embedPng(png);
    p.drawImage(img, { x, y, width: w, height: h });
  }
}
// 한글 글자를 PDF에 넣으려고 칸 크기 그대로 그림으로 만듭니다(6배 해상도).
async function textPng(text, wPt, hPt, align) {
  try { await document.fonts.load('500 20px Pretendard'); } catch (e) {}
  const S = 6, W = Math.max(1, Math.round(wPt * S)), H = Math.max(1, Math.round(hPt * S));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const pad = 2 * S;
  let size = Math.min(10 * S, H * 0.62), lines;
  for (;;) {
    x.font = `500 ${size}px Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
    lines = wrap(x, text, 0, 0, W - pad * 2);
    const maxLines = Math.max(1, Math.floor((H - pad) / (size * 1.2)));
    if (lines.length <= maxLines || size <= 5 * S) { lines = lines.slice(0, maxLines); break; }
    size -= 0.5 * S;
  }
  x.fillStyle = '#1b2a4a'; x.textBaseline = 'middle';
  const lh = size * 1.2, top = (H - lh * lines.length) / 2 + lh / 2;
  lines.forEach((ln, i) => {
    const tw = x.measureText(ln).width;
    x.fillText(ln, align === 'center' ? (W - tw) / 2 : pad, top + i * lh);
  });
  return await new Promise(ok => cv.toBlob(b => b.arrayBuffer().then(a => ok(new Uint8Array(a))), 'image/png'));
}

async function drawCertificate(c, total) {
  try { await document.fonts.load('700 40px Pretendard'); await document.fonts.load('400 40px Pretendard'); } catch (e) {}
  const W = 1240, H = 1754; // A4, 150dpi
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const F = (w, s) => `${w} ${s}px Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#4A7A52'; x.fillRect(0, 0, W, 14);
  const L = 100;
  let y = 150;
  x.fillStyle = '#3D3A33'; x.font = F(700, 56); x.fillText('전자서명 확인서', L, y);
  y += 50; x.font = F(400, 24); x.fillStyle = '#777';
  x.fillText('이 쪽은 위 계약서가 아래 당사자들의 전자서명으로 체결되었음을 기록합니다.', L, y);

  y += 60;
  const kv = (k, v, mono) => {
    x.font = F(400, 22); x.fillStyle = '#888'; x.fillText(k, L, y);
    x.font = mono ? '22px monospace' : F(600, 24); x.fillStyle = '#3D3A33';
    wrap(x, v, L + 230, y, W - L * 2 - 230, 32).forEach((line, i) => x.fillText(line, L + 230, y + i * 32));
    y += 32 * Math.max(1, wrap(x, v, L + 230, y, W - L * 2 - 230, 32).length) + 14;
  };
  kv('계약서', c.title);
  kv('문서 번호', c.id);
  kv('전체 쪽수', `${total}쪽 (이 확인서 포함)`);
  kv('원본 SHA-256', c.originalHash, true);

  const box = (title, rows, sig) => {
    y += 18;
    const top = y, bh = 330;
    x.strokeStyle = '#3D3A33'; x.lineWidth = 3;
    roundRect(x, L, top, W - L * 2, bh, 22); x.stroke();
    x.font = F(700, 28); x.fillStyle = '#4A7A52'; x.fillText(title, L + 34, top + 56);
    let ry = top + 106;
    rows.forEach(([k, v]) => {
      x.font = F(400, 21); x.fillStyle = '#888'; x.fillText(k, L + 34, ry);
      x.font = F(600, 22); x.fillStyle = '#3D3A33';
      const lines = wrap(x, v, 0, 0, 520, 28).slice(0, 2);
      lines.forEach((ln, i) => x.fillText(ln, L + 190, ry + i * 28));
      ry += 30 + (lines.length - 1) * 28 + 10;
    });
    const sx = W - L - 34 - 300, sy = top + 70, sw = 300, sh = 200;
    x.setLineDash([8, 8]); x.lineWidth = 1.5; x.strokeStyle = '#bbb'; roundRect(x, sx, sy, sw, sh, 14); x.stroke(); x.setLineDash([]);
    const s = Math.min((sw - 30) / sig.width, (sh - 30) / sig.height);
    x.drawImage(sig, sx + (sw - sig.width * s) / 2, sy + (sh - sig.height * s) / 2, sig.width * s, sig.height * s);
    x.font = F(400, 18); x.fillStyle = '#999'; x.fillText('서명', sx + 12, sy + sh + 28);
    y = top + bh;
  };
  const coImg = await loadImg(c.companySignature);
  const paImg = await loadImg(c.signerSignature);
  box('보내는 쪽', [
    ['이름', c.companyName],
    ['서명자', c.companySigner],
    ['서명 시각', kst(c.createdAt)],
    ['서명 방법', '계약서를 만들 때 관리 화면에서 서명']
  ], coImg);
  box('받는 쪽', [
    ['이름', [c.partyOrg, c.signerName + (c.signerPosition ? ` (${c.signerPosition})` : '')].filter(Boolean).join(' · ')],
    ['본인 확인', `이메일 인증코드 (${c.partyEmailMasked || c.maskedEmail})`],
    ['서명 시각', kst(c.signedAt)],
    ['접속 기기', shortUA(c.signerUA)]
  ], paImg);

  y += 60;
  x.font = F(400, 21); x.fillStyle = '#555';
  const notes = [
    '· 두 당사자는 이 계약을 전자서명으로 체결하는 데 동의했습니다.',
    '· 모든 쪽 아래에 문서 번호와 양쪽 서명을 넣어 쪽이 바뀌지 않았음을 표시했습니다.',
    '· 서명 시각은 서버 기록 기준(한국 시간)이며, 원본 PDF와 기록은 보내는 쪽이 보관합니다.',
    '· 완료본의 SHA-256 값은 계약 체결 완료 메일에 적혀 있습니다.'
  ];
  notes.forEach(t => { wrap(x, t, 0, 0, W - L * 2, 30).forEach(ln => { x.fillText(ln, L, y); y += 34; }); });

  x.font = F(400, 18); x.fillStyle = '#aaa';
  x.fillText(`cloudladder.co.kr 전자계약 · No. ${c.id} · ${total}/${total}`, L, H - 70);
  return await new Promise(ok => cv.toBlob(b => b.arrayBuffer().then(a => ok(new Uint8Array(a))), 'image/png'));
}

function shortUA(ua) {
  ua = String(ua || '');
  const os = /Windows/.test(ua) ? 'Windows' : /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '기타';
  const br = /Whale\//.test(ua) ? 'Whale' : /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '기타';
  return `${br} · ${os}`;
}
function roundRect(x, l, t, w, h, r) {
  x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
  x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
}
function wrap(ctx, text, _x, _y, maxW) {
  text = String(text || '');
  const out = []; let line = '';
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch;
  }
  if (line) out.push(line);
  return out.length ? out : [''];
}
