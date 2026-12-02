import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import asar from '@electron/asar';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Resolve app.asar path across macOS, Windows (user & system installs), and Linux. */
function resolveDefaultAsarPath() {
  if (process.env.AGY_ASAR_PATH) return process.env.AGY_ASAR_PATH;

  if (process.platform === 'darwin') {
    return '/Applications/Antigravity.app/Contents/Resources/app.asar';
  }

  if (process.platform === 'win32') {
    const candidates = [
      path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Antigravity', 'resources', 'app.asar'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Antigravity', 'resources', 'app.asar'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Antigravity', 'resources', 'app.asar'),
    ];
    return candidates.find((p) => fs.existsSync(p)) || candidates[0];
  }

  return '/opt/google-antigravity/resources/app.asar';
}

const ASAR_PATH = resolveDefaultAsarPath();
const BACKUP_PATH = `${ASAR_PATH}.font-backup`;
const HOME_CSS_PATH = path.join(os.homedir(), '.antigravity-custom-font.css');
const REPO_CSS_PATH = path.join(__dirname, 'custom-font.css');

const START_MARKER = '/* AGY-CUSTOM-FONT-START */';
const END_MARKER = '/* AGY-CUSTOM-FONT-END */';

/** Strip existing font/cursor injection block from preload.js if present. */
function stripExistingPatch(content) {
  const startIdx = content.indexOf(START_MARKER);
  const endIdx = content.indexOf(END_MARKER);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = content.slice(0, startIdx).replace(/\n+$/, '');
    const after = content.slice(endIdx + END_MARKER.length).replace(/^\n+/, '');
    return after ? `${before}\n${after}` : `${before}\n`;
  }
  return content;
}

/** Build the font + smooth-caret injector snippet (`--no-smooth-caret` keeps native cursor only). */
function buildSnippet(cssText, { smoothCaret = true } = {}) {
  const serializedCss = JSON.stringify(cssText);
  const caretBlock = smoothCaret
    ? `
  const CARET_CSS = \`
    .agy-caret-hidden {
      caret-color: transparent !important;
    }
    #agy-smooth-caret {
      display: block !important;
      visibility: visible !important;
      position: fixed;
      top: 0;
      left: 0;
      width: 2px;
      pointer-events: none;
      z-index: 2147483647;
      opacity: 0;
      will-change: transform, opacity;
      transition:
        transform 80ms cubic-bezier(0.22, 1, 0.36, 1),
        height 80ms ease,
        opacity 100ms ease;
    }
    #agy-smooth-caret-bar {
      display: block !important;
      width: 100%;
      height: 100%;
      border-radius: 1.5px;
      transform-origin: center center;
    }
    #agy-smooth-caret.blinking #agy-smooth-caret-bar {
      animation: agy-caret-expand 1.05s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }
    @keyframes agy-caret-expand {
      0%, 40% { transform: scaleY(1); opacity: 1; }
      52%, 86% { transform: scaleY(0.18); opacity: 0.35; }
      100% { transform: scaleY(1); opacity: 1; }
    }
  \`;`
    : '';

  const caretStyleInject = smoothCaret
    ? `
    let caretStyle = document.getElementById('agy-smooth-caret-style');
    if (!caretStyle) {
      caretStyle = document.createElement('style');
      caretStyle.id = 'agy-smooth-caret-style';
      caretStyle.textContent = CARET_CSS;
      target.appendChild(caretStyle);
    }`
    : '';

  if (!smoothCaret) {
    return `
${START_MARKER}
;(function(){
  const CSS_TEXT = ${serializedCss};

  function injectStyles() {
    const target = document.head || document.documentElement;
    if (!target) return;
    let fontEl = document.getElementById('agy-custom-font-style');
    if (!fontEl) {
      fontEl = document.createElement('style');
      fontEl.id = 'agy-custom-font-style';
      target.appendChild(fontEl);
    }
    if (fontEl.textContent !== CSS_TEXT) fontEl.textContent = CSS_TEXT;
  }

  function boot() {
    injectStyles();
    setTimeout(injectStyles, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
${END_MARKER}
`;
  }

  return `
${START_MARKER}
;(function(){
  const CSS_TEXT = ${serializedCss};${caretBlock}

  function injectStyles() {
    const target = document.head || document.documentElement;
    if (!target) return;
    let fontEl = document.getElementById('agy-custom-font-style');
    if (!fontEl) {
      fontEl = document.createElement('style');
      fontEl.id = 'agy-custom-font-style';
      target.appendChild(fontEl);
    }
    if (fontEl.textContent !== CSS_TEXT) fontEl.textContent = CSS_TEXT;
${caretStyleInject}
  }

  function installSmoothCaret() {
    let caretEl = null;
    let barEl = null;
    let isVisible = false;
    let activeEl = null;
    let cachedStyleKey = '';
    let cachedColor = '#a78bfa';
    let cachedLineH = 18;
    let blinkTimer = null;
    let retryTimer = null;
    let retryIdx = 0;
    let resizeObs = null;
    let mirror = null;
    let rafId = 0;
    let pendingTyping = false;
    const RETRY_DELAYS = [16, 48, 120, 250];

    function clearRetries() {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      retryIdx = 0;
    }

    function ensureCaretEl() {
      if (!caretEl || !caretEl.isConnected) {
        caretEl = document.createElement('div');
        caretEl.id = 'agy-smooth-caret';
        barEl = document.createElement('div');
        barEl.id = 'agy-smooth-caret-bar';
        caretEl.appendChild(barEl);
        (document.body || document.documentElement).appendChild(caretEl);
        isVisible = false;
      }
      return caretEl;
    }

    function hideCaret() {
      clearTimeout(blinkTimer);
      blinkTimer = null;
      if (activeEl) {
        activeEl.classList.remove('agy-caret-hidden');
      }
      if (caretEl) {
        caretEl.style.opacity = '0';
        caretEl.classList.remove('blinking');
      }
      isVisible = false;
    }

    function getDeepActiveElement() {
      let el = document.activeElement;
      while (el && el.shadowRoot && el.shadowRoot.activeElement) {
        el = el.shadowRoot.activeElement;
      }
      return el;
    }

    function isOpaqueColor(color) {
      if (!color || color === 'auto' || color === 'transparent') return false;
      const commaAlpha = color.match(/^rgba?\\([^)]+,\\s*([0-9.]+)\\)$/i);
      if (commaAlpha) return parseFloat(commaAlpha[1]) > 0.1;
      const slashAlpha = color.match(/\\/\\s*([0-9.]+)(%)?\\s*\\)$/);
      if (slashAlpha) {
        const val = parseFloat(slashAlpha[1]);
        return slashAlpha[2] ? val > 10 : val > 0.1;
      }
      return true;
    }

    function isDarkSurface() {
      const b = document.body;
      if (b && b.dataset && b.dataset.awMode) return b.dataset.awMode === 'dark';
      if (b && (b.classList.contains('dark') || b.classList.contains('dark-theme'))) return true;
      if (b && (b.classList.contains('light') || b.classList.contains('light-theme'))) return false;
      return Boolean(document.querySelector('#root .dark')) && !document.querySelector('#root .light');
    }

    function isReadableCaretColor(color) {
      if (!isOpaqueColor(color)) return false;
      const rgb = color.match(/^rgba?\\(\\s*([0-9.]+)[\\s,]+([0-9.]+)[\\s,]+([0-9.]+)/i);
      if (!rgb) return true;
      const lum = 0.299 * parseFloat(rgb[1]) + 0.587 * parseFloat(rgb[2]) + 0.114 * parseFloat(rgb[3]);
      return isDarkSurface() ? lum >= 45 : lum <= 215;
    }

    function isSaneRect(r, elRect) {
      if (!r || !Number.isFinite(r.left) || !Number.isFinite(r.top) || !Number.isFinite(r.height) || r.height < 6) {
        return false;
      }
      // Chromium can return (0, 0) for collapsed ranges inside empty blocks; reject bogus origin rects.
      if (Math.abs(r.left) < 1 && Math.abs(r.top) < 1 && (elRect.left > 20 || elRect.top > 20)) {
        return false;
      }
      return (
        r.left >= elRect.left - 8 &&
        r.left <= elRect.right + 16 &&
        r.top >= elRect.top - 8 &&
        r.top <= elRect.bottom + 8
      );
    }

    function syncMirrorStyles(el) {
      const themeId = (document.body && document.body.dataset && document.body.dataset.awTheme) || '';
      const modeId = (document.body && document.body.dataset && document.body.dataset.awMode) || '';
      const cleanClass = typeof el.className === 'string' ? el.className.replace(/\\bagy-caret-hidden\\b/g, '').trim() : '';
      const key = el.tagName + ':' + el.clientWidth + ':' + el.clientHeight + ':' + cleanClass + ':' + themeId + ':' + modeId;
      if (key === cachedStyleKey && mirror) return;
      cachedStyleKey = key;

      el.classList.remove('agy-caret-hidden');
      const cs = getComputedStyle(el);
      let color = cs.caretColor;
      if (!isReadableCaretColor(color)) {
        if (isReadableCaretColor(cs.color)) {
          color = cs.color;
        } else {
          const bodyColor = document.body ? getComputedStyle(document.body).color : '';
          color = isReadableCaretColor(bodyColor) ? bodyColor : (isDarkSurface() ? '#e2e8f0' : '#1e293b');
        }
      }
      cachedColor = color;
      cachedLineH = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35 || 18;

      if (!mirror) {
        mirror = document.createElement('div');
        mirror.style.position = 'fixed';
        mirror.style.visibility = 'hidden';
        mirror.style.pointerEvents = 'none';
        mirror.style.top = '-9999px';
        mirror.style.left = '-9999px';
        (document.body || document.documentElement).appendChild(mirror);
      }

      const props = [
        'boxSizing', 'width', 'overflowX', 'overflowY',
        'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
        'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
        'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
        'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent',
        'letterSpacing', 'wordSpacing', 'tabSize', 'whiteSpace', 'wordWrap', 'overflowWrap'
      ];
      for (const p of props) mirror.style[p] = cs[p];
      mirror.style.height = 'auto';
      if (el.tagName === 'INPUT') {
        mirror.style.whiteSpace = 'pre';
        mirror.style.overflowWrap = 'normal';
      }
    }

    function getInputCaretRect(el) {
      if (el.selectionStart !== el.selectionEnd) return null;
      syncMirrorStyles(el);

      const pos = typeof el.selectionEnd === 'number' ? el.selectionEnd : 0;
      const value = el.value || '';
      mirror.textContent = value.slice(0, pos);
      const marker = document.createElement('span');
      marker.textContent = value.slice(pos) || '.';
      mirror.appendChild(marker);

      const elRect = el.getBoundingClientRect();
      const markerTop = el.clientTop + marker.offsetTop - el.scrollTop;
      const markerLeft = el.clientLeft + marker.offsetLeft - el.scrollLeft;
      const h = Math.min(Math.max(marker.offsetHeight || cachedLineH, 14), cachedLineH * 1.25);
      const rect = {
        left: elRect.left + markerLeft,
        top: elRect.top + markerTop,
        height: h
      };
      return isSaneRect(rect, elRect) ? rect : null;
    }

    function getContentEditableCaretRect(el) {
      const root = el.getRootNode ? el.getRootNode() : document;
      const sel = (root && typeof root.getSelection === 'function') ? root.getSelection() : window.getSelection();
      if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
      if (sel.anchorNode && !el.contains(sel.anchorNode)) return null;

      syncMirrorStyles(el);
      const elRect = el.getBoundingClientRect();
      const range = sel.getRangeAt(0).cloneRange();
      range.collapse(true);

      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) {
        const candidate = { left: rects[i].left, top: rects[i].top, height: rects[i].height };
        if (isSaneRect(candidate, elRect)) return candidate;
      }

      const bRect = range.getBoundingClientRect();
      if (bRect) {
        const candidate = { left: bRect.left, top: bRect.top, height: bRect.height };
        if (isSaneRect(candidate, elRect)) return candidate;
      }

      // Measure empty blocks, text ends, or <br> placeholders read-only so Lexical/ProseMirror MutationObservers are never disturbed.
      const anchor = range.startContainer;
      if (anchor && anchor.nodeType === 1) {
        const hasNext = range.startOffset < anchor.childNodes.length;
        const child = hasNext ? anchor.childNodes[range.startOffset] : anchor.childNodes[range.startOffset - 1];
        if (child && child.nodeType === 1) {
          const cr = child.getBoundingClientRect();
          const useRight = !hasNext && child.tagName !== 'BR';
          const candidate = {
            left: useRight ? cr.right : cr.left,
            top: cr.top,
            height: cr.height >= 6 ? cr.height : cachedLineH
          };
          if (isSaneRect(candidate, elRect)) return candidate;
        } else if (child && child.nodeType === 3 && child.nodeValue && child.nodeValue.length > 0) {
          const tr = document.createRange();
          tr.selectNodeContents(child);
          const trRects = tr.getClientRects();
          const trRect = trRects.length > 0
            ? (hasNext ? trRects[0] : trRects[trRects.length - 1])
            : tr.getBoundingClientRect();
          const candidate = {
            left: hasNext ? trRect.left : trRect.right,
            top: trRect.top,
            height: trRect.height >= 6 ? trRect.height : cachedLineH
          };
          if (isSaneRect(candidate, elRect)) return candidate;
        }
      }

      const block = (anchor && (anchor.nodeType === 1 ? anchor : anchor.parentElement)) || el;
      const br = block.getBoundingClientRect();
      if (br && br.width > 0 && br.height > 0) {
        const bcs = getComputedStyle(block);
        const padL = parseFloat(bcs.paddingLeft) || 0;
        const padT = parseFloat(bcs.paddingTop) || 0;
        const lh = parseFloat(bcs.lineHeight) || parseFloat(bcs.fontSize) * 1.35 || cachedLineH;
        const candidate = {
          left: br.left + padL,
          top: br.top + padT,
          height: Math.min(Math.max(lh, 14), cachedLineH * 1.35)
        };
        if (isSaneRect(candidate, elRect)) return candidate;
      }

      return null;
    }

    function isEditable(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.tagName === 'TEXTAREA') return !el.readOnly && !el.disabled;
      if (el.tagName === 'INPUT') {
        const t = (el.type || 'text').toLowerCase();
        return ['text', 'search', 'url', 'email', 'password', 'tel'].includes(t) && !el.readOnly && !el.disabled;
      }
      return el.isContentEditable;
    }

    function attachResizeObserver(el) {
      if (typeof ResizeObserver !== 'function') return;
      if (!resizeObs) {
        resizeObs = new ResizeObserver(() => {
          if (activeEl && activeEl === getDeepActiveElement()) {
            scheduleUpdate(false);
          }
        });
      }
      resizeObs.disconnect();
      if (el) resizeObs.observe(el);
    }

    function scheduleRetry(el) {
      if (retryTimer || retryIdx >= RETRY_DELAYS.length) return;
      const delay = RETRY_DELAYS[retryIdx++];
      retryTimer = setTimeout(() => {
        retryTimer = null;
        if (getDeepActiveElement() === el) {
          scheduleUpdate(false);
        }
      }, delay);
    }

    function updateCaret(isTyping) {
      if (!document.getElementById('agy-smooth-caret-style')) injectStyles();
      if (typeof document.hasFocus === 'function' && !document.hasFocus()) {
        clearRetries();
        hideCaret();
        return;
      }

      const el = getDeepActiveElement();
      if (!isEditable(el)) {
        clearRetries();
        hideCaret();
        if (resizeObs) resizeObs.disconnect();
        activeEl = null;
        return;
      }

      if (activeEl !== el) {
        if (activeEl) activeEl.classList.remove('agy-caret-hidden');
        activeEl = el;
        cachedStyleKey = '';
        clearRetries();
        attachResizeObserver(el);
      }

      let rect = null;
      try {
        rect = el.isContentEditable ? getContentEditableCaretRect(el) : getInputCaretRect(el);
      } catch {
        rect = null;
      }

      if (!rect) {
        hideCaret();
        if (el.isContentEditable) scheduleRetry(el);
        return;
      }

      clearRetries();

      const c = ensureCaretEl();
      const x = Math.round(rect.left);
      const y = Math.round(rect.top);
      const h = Math.round(Math.min(Math.max(rect.height, cachedLineH * 0.75, 14), cachedLineH * 1.4));
      if (!isVisible) {
        c.style.transition = 'none';
        c.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
        c.style.height = h + 'px';
        void c.offsetWidth;
        c.style.transition = '';
        isVisible = true;
      } else {
        c.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
        c.style.height = h + 'px';
      }
      if (barEl) {
        barEl.style.backgroundColor = cachedColor;
        barEl.style.boxShadow = '0 0 6px ' + cachedColor;
      }
      c.style.opacity = '1';
      if (c.isConnected && h >= 12) {
        el.classList.add('agy-caret-hidden');
      } else {
        hideCaret();
        return;
      }

      if (isTyping) {
        c.classList.remove('blinking');
        clearTimeout(blinkTimer);
        blinkTimer = setTimeout(() => {
          blinkTimer = null;
          if (caretEl && activeEl === getDeepActiveElement()) {
            caretEl.classList.add('blinking');
          }
        }, 420);
      } else if (!blinkTimer) {
        c.classList.add('blinking');
      }
    }

    function scheduleUpdate(isTyping) {
      if (isTyping) pendingTyping = true;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const typing = pendingTyping;
        pendingTyping = false;
        updateCaret(typing);
      });
    }

    document.addEventListener('focusin', () => scheduleUpdate(false), true);
    document.addEventListener('focusout', () => setTimeout(() => {
      if (!isEditable(getDeepActiveElement())) {
        clearRetries();
        hideCaret();
      }
    }, 30), true);
    document.addEventListener('input', () => scheduleUpdate(true), true);
    document.addEventListener('compositionupdate', () => scheduleUpdate(true), true);
    document.addEventListener('compositionend', () => scheduleUpdate(true), true);
    document.addEventListener('paste', () => {
      setTimeout(() => {
        cachedStyleKey = '';
        scheduleUpdate(true);
      }, 30);
    }, true);
    document.addEventListener('keydown', () => scheduleUpdate(true), true);
    document.addEventListener('keyup', () => scheduleUpdate(true), true);
    document.addEventListener('mouseup', () => {
      if (isEditable(getDeepActiveElement())) scheduleUpdate(false);
    }, true);
    document.addEventListener('selectionchange', () => {
      if (isEditable(getDeepActiveElement())) scheduleUpdate(false);
    }, true);
    document.addEventListener('scroll', (e) => {
      const current = getDeepActiveElement();
      if (activeEl && isEditable(current) && (e.target === activeEl || (e.target && e.target.contains && e.target.contains(activeEl)))) {
        scheduleUpdate(false);
      }
    }, { capture: true, passive: true });
    window.addEventListener('resize', () => {
      cachedStyleKey = '';
      if (isEditable(getDeepActiveElement())) scheduleUpdate(false);
    }, { passive: true });
    window.addEventListener('focus', () => {
      if (isEditable(getDeepActiveElement())) scheduleUpdate(false);
    }, { passive: true });
    window.addEventListener('blur', () => {
      clearRetries();
      hideCaret();
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearRetries();
        hideCaret();
      } else if (isEditable(getDeepActiveElement())) {
        scheduleUpdate(false);
      }
    }, { passive: true });
  }

  function boot() {
    injectStyles();
    installSmoothCaret();
    setTimeout(injectStyles, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
${END_MARKER}
`;
}

async function run() {
  const args = process.argv.slice(2);
  const smoothCaret = !args.includes('--no-smooth-caret') && process.env.AGY_SMOOTH_CARET !== '0';
  const mode = args.find((a) => !a.startsWith('--')) || 'apply';

  if (!fs.existsSync(ASAR_PATH)) {
    console.error(`Could not find app.asar at: ${ASAR_PATH}`);
    console.error('Set AGY_ASAR_PATH to specify a custom location.');
    process.exit(1);
  }

  if (mode === 'revert') {
    if (!fs.existsSync(BACKUP_PATH)) {
      console.error(`Backup file not found: ${BACKUP_PATH}`);
      process.exit(1);
    }
    fs.copyFileSync(BACKUP_PATH, ASAR_PATH);
    console.log('Successfully restored app.asar from app.asar.font-backup.');
    return;
  }

  if (!fs.existsSync(HOME_CSS_PATH) && fs.existsSync(REPO_CSS_PATH)) {
    fs.copyFileSync(REPO_CSS_PATH, HOME_CSS_PATH);
    console.log(`Created default CSS config at: ${HOME_CSS_PATH}`);
  }

  const cssSource = fs.existsSync(HOME_CSS_PATH) ? HOME_CSS_PATH : REPO_CSS_PATH;
  if (!fs.existsSync(cssSource)) {
    console.error('CSS configuration file not found.');
    process.exit(1);
  }

  if (!fs.existsSync(BACKUP_PATH)) {
    fs.copyFileSync(ASAR_PATH, BACKUP_PATH);
    console.log(`Created backup at: ${BACKUP_PATH}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-asar-'));
  try {
    asar.extractAll(ASAR_PATH, tmpDir);
    const preloadPath = path.join(tmpDir, 'dist', 'preload.js');
    if (!fs.existsSync(preloadPath)) {
      throw new Error('dist/preload.js not found inside app.asar');
    }

    const cssText = fs.readFileSync(cssSource, 'utf8');
    const rawPreload = fs.readFileSync(preloadPath, 'utf8');
    const cleanedPreload = stripExistingPatch(rawPreload);
    const nextPreload = cleanedPreload + buildSnippet(cssText, { smoothCaret });

    fs.writeFileSync(preloadPath, nextPreload, 'utf8');

    const tmpAsar = `${ASAR_PATH}.tmp`;
    await asar.createPackage(tmpDir, tmpAsar);
    fs.renameSync(tmpAsar, ASAR_PATH);
    console.log(
      smoothCaret
        ? 'Successfully patched font & smooth cursor animation into Antigravity!'
        : 'Successfully patched JetBrains Mono font (native cursor preserved) into Antigravity!'
    );
  } catch (err) {
    if (err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) {
      console.error('Permission denied or file is locked. Close Antigravity completely (and run as Administrator on Windows if needed), then try again.');
    }
    throw err;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('Patch failed:', err);
  process.exit(1);
});
