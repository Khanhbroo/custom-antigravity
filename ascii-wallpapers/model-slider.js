/* Antigravity ChatGPT-style model intelligence slider. Zero dependencies, works in Electron isolated preload. */
;(() => {
  'use strict';
  try {
    if (typeof window === 'undefined' || window.self !== window.top) return;
    if (window.__agyModelSliderInstalled) return;
    window.__agyModelSliderInstalled = true;

    const TIER_ORDER = [
      { match: /^(light|minimal|low|fast)$/i, key: 'Light', desc: 'fastest' },
      { match: /^(medium|balanced|standard)$/i, key: 'Medium', desc: 'balanced' },
      { match: /^(high|thinking)$/i, key: 'High', desc: 'smarter' },
      { match: /^(extra[\s-]*high|x[\s-]*high|very[\s-]*high)$/i, key: 'Extra High', desc: 'much smarter' },
      { match: /^(ultra|max)$/i, key: 'Ultra', desc: 'smartest, consumes usage limits faster' }
    ];

    const DEFAULT_TIERS = [
      { key: 'Light', rawLabel: '', valuetext: 'Light — fastest' },
      { key: 'Medium', rawLabel: '', valuetext: 'Medium — balanced' },
      { key: 'High', rawLabel: '', valuetext: 'High — smarter' },
      { key: 'Extra High', rawLabel: '', valuetext: 'Extra High — much smarter' },
      { key: 'Ultra', rawLabel: '', valuetext: 'Ultra — smartest, consumes usage limits faster' }
    ];

    const MODEL_NAME_RE = /\b(gemini|claude|gpt|opus|sonnet|haiku|flash|pro|argon|o[134](?:\b|-)|deepseek|llama|qwen|orchestrator)\b/i;
    const TIER_SUFFIX_RE = /(?:\s*\((Extra[\s-]+High|Very[\s-]+High|X[\s-]*High|Light|Minimal|Low|Fast|Medium|Balanced|High|Thinking|Ultra|Max)\)|\s+(Extra[\s-]+High|Very[\s-]+High|X[\s-]*High|Light|Minimal|Low|Fast|Medium|Balanced|High|Thinking|Ultra|Max))$/i;

    // Cloned directly from Antigravity's own native model menu / composer button DOM (never hand-drawn).
    const nativeIcons = new Map();

    function extractNativeIconMarkup(el) {
      if (!el?.querySelectorAll) return '';
      const imgs = el.querySelectorAll('img');
      if (imgs.length) {
        const clone = imgs[0].cloneNode(true);
        clone.removeAttribute?.('class');
        clone.style && Object.assign(clone.style, { width: '14px', height: '14px', display: 'block', objectFit: 'contain' });
        return clone.outerHTML || '';
      }
      const svgs = [...el.querySelectorAll('svg')];
      // First SVG on the left of a model row/button is the model brand icon (skip trailing chevrons/info icons).
      for (const svg of svgs) {
        const w = Number(svg.getAttribute?.('width') || 0);
        const cls = String(svg.getAttribute?.('class') || '');
        if (/chevron|info|check|arrow/i.test(cls)) continue;
        if (svgs.length > 1 && svg === svgs[svgs.length - 1]) continue;
        if (w > 24) continue;
        const clone = svg.cloneNode(true);
        clone.setAttribute?.('width', '14');
        clone.setAttribute?.('height', '14');
        clone.removeAttribute?.('class');
        return clone.outerHTML || '';
      }
      return '';
    }

    function modelIconSvg(name) {
      const key = String(name || '').trim().toLowerCase();
      if (!key) return '';
      if (nativeIcons.has(key)) return nativeIcons.get(key);
      for (const [k, v] of nativeIcons) {
        if (key.includes(k) || k.includes(key)) return v;
      }
      return '';
    }

    function tierRank(name) {
      const s = String(name || '').trim();
      const idx = TIER_ORDER.findIndex(t => t.match.test(s));
      return idx >= 0 ? idx : 1;
    }

    function tierDesc(name) {
      const s = String(name || '').trim();
      const hit = TIER_ORDER.find(t => t.match.test(s));
      return hit ? `${s} — ${hit.desc}` : s;
    }

    function parseModelLabel(raw) {
      const clean = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!clean) return { baseName: '', tierLabel: '', rawLabel: '' };
      const m = clean.match(TIER_SUFFIX_RE);
      if (!m) return { baseName: clean, tierLabel: '', rawLabel: clean };
      const tierLabel = (m[1] || m[2] || '').replace(/\s+/g, ' ').trim();
      const baseName = clean.slice(0, m.index).trim();
      return { baseName: baseName || clean, tierLabel, rawLabel: clean };
    }

    function groupModelConfigs(labels) {
      const map = new Map();
      for (const raw of labels || []) {
        const text = typeof raw === 'string' ? raw : raw?.label;
        if (!text) continue;
        const parsed = parseModelLabel(text);
        if (!parsed.baseName) continue;
        let group = map.get(parsed.baseName);
        if (!group) {
          group = { baseName: parsed.baseName, variants: [] };
          map.set(parsed.baseName, group);
        }
        const key = parsed.tierLabel || 'Default';
        if (!group.variants.some(v => v.key.toLowerCase() === key.toLowerCase())) {
          group.variants.push({
            key,
            rawLabel: parsed.rawLabel,
            rank: parsed.tierLabel ? tierRank(parsed.tierLabel) : 1,
            valuetext: parsed.tierLabel ? tierDesc(parsed.tierLabel) : parsed.rawLabel
          });
        }
      }
      for (const g of map.values()) {
        g.variants.sort((a, b) => a.rank - b.rank || a.key.localeCompare(b.key));
      }
      return [...map.values()];
    }

    /* ======================= Shadow DOM Selector Widget ======================= */
    /* Uses plain div + attachShadow (never customElements.define, which is disallowed in Electron isolated preloads). */

    let applyingNative = false;

    function createModelSelector(callbacks) {
      const host = document.createElement('div');
      host.id = 'agy-model-slider-widget';
      const shadow = host.attachShadow({ mode: 'open' });
      shadow.innerHTML = `
      <style>
        :host {
          all: initial;
          --blue: #0371DD;
          --violet: #A278FB;
          --ultra-text: #7C3AED;
          --ink: #1A1D21;
          --ink-2: #757982;
          --ink-3: #B6B8BE;
          --track: #E1E1E4;
          --pill-bg: rgba(241, 242, 243, 0.92);
          --pill-bg-hover: rgba(232, 233, 235, 0.98);
          --pill-border: rgba(26, 29, 33, 0.08);
          --card: #FFFFFF;
          --popover-border: rgba(26, 29, 33, 0.08);
          --card-shadow: 0 0 0 0.5px rgba(26, 29, 33, 0.06), 0 2px 6px rgba(26, 29, 33, 0.08), 0 12px 32px rgba(26, 29, 33, 0.16);
          --row-hover: #F3F4F6;
          --hairline: #ECECEE;
          --knob-bg: #FFFFFF;
          --ultra-grad: linear-gradient(90deg, #2E61D4 0%, #A57BFD 65%, #8B73F3 100%);
          --ultra-warn-grad: linear-gradient(90deg, #7C3AED, #9333EA);
          --r-card: 16px;
          --r-row: 10px;
          --ease-out: cubic-bezier(0.32, 0.72, 0, 1);
          --ease-swap: cubic-bezier(0.2, 0, 0, 1);
          --spring: linear(0, 0.062 3.4%, 0.24 7.5%, 0.51 12.5%, 0.76 17.9%, 0.905 22.4%,
            0.997 27.2%, 1.038 32.4%, 1.05 37.4%, 1.044 42.7%, 1.028 49.2%,
            1.012 56.9%, 1.003 65.7%, 0.999 76%, 1);
          display: inline-block;
          position: relative;
          color-scheme: light;
          font-family: var(--slider-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif);
          -webkit-font-smoothing: antialiased;
          font-variant-numeric: tabular-nums;
          user-select: none;
          -webkit-user-select: none;
        }
        :host([data-theme-mode="dark"]) {
          color-scheme: dark;
          --ultra-text: #C4B5FD;
          --ink: #F3F4F6;
          --ink-2: #A1A6B2;
          --ink-3: #6C7280;
          --track: #2D323E;
          --pill-bg: rgba(34, 38, 48, 0.86);
          --pill-bg-hover: rgba(46, 51, 64, 0.95);
          --pill-border: rgba(255, 255, 255, 0.12);
          --card: #1C2029;
          --popover-border: rgba(255, 255, 255, 0.12);
          --card-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1), 0 4px 12px rgba(0, 0, 0, 0.35), 0 16px 36px rgba(0, 0, 0, 0.45);
          --row-hover: rgba(255, 255, 255, 0.07);
          --hairline: rgba(255, 255, 255, 0.09);
          --knob-bg: #F8F9FA;
          --ultra-warn-grad: linear-gradient(90deg, #A78BFA, #C084FC);
        }
        * { box-sizing: border-box; }
        button {
          font: inherit;
          border: 0;
          background: none;
          padding: 0;
          cursor: pointer;
          color: inherit;
          -webkit-tap-highlight-color: transparent;
        }
        button:disabled { opacity: 0.45; cursor: default; }
        svg { display: block; }
        .visually-hidden {
          position: absolute;
          width: 1px; height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }

        .pill {
          min-width: 0;
          max-width: 260px;
          height: 28px;
          border-radius: 8px;
          background: transparent;
          border: 1px solid transparent;
          display: inline-flex;
          align-items: center;
          justify-content: flex-start;
          position: relative;
          padding: 0 24px 0 8px;
          transition: background-color 140ms var(--ease-out), scale 140ms var(--ease-out);
        }
        .pill:hover, .pill[aria-expanded="true"] { background: var(--row-hover); }
        .pill:active { scale: 0.98; }
        .pill:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
        .pill .pill-icon { display: inline-flex; align-items: center; justify-content: center; margin-right: 6px; flex: none; }
        .pill .pill-icon:empty { display: none; }
        .pill .label {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--ink);
          letter-spacing: -0.01em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pill .tier {
          font-weight: 400;
          color: var(--ink-2);
          margin-left: 5px;
          display: inline-block;
          transition: color 220ms var(--ease-out);
        }
        .pill .tier:empty { display: none; }
        .pill .tier.is-ultra { color: var(--ultra-text); font-weight: 500; }
        .pill .chev {
          position: absolute;
          right: 10px;
          top: 50%;
          translate: 0 -50%;
          color: var(--ink-2);
          transition: rotate 200ms var(--ease-out);
        }
        .pill[aria-expanded="true"] .chev { rotate: 180deg; }

        .popover {
          position: absolute;
          bottom: calc(100% + 8px);
          left: 0;
          width: 256px;
          background: var(--card);
          border: 1px solid var(--popover-border);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: var(--r-card);
          box-shadow: var(--card-shadow);
          transform-origin: 20% calc(100% + 16px);
          overflow: hidden;
          z-index: 10;
          display: none;
          opacity: 0;
          scale: 0.96;
          translate: 0 4px;
          transition:
            opacity 150ms cubic-bezier(0.4, 0, 1, 1),
            scale 150ms cubic-bezier(0.4, 0, 1, 1),
            translate 150ms cubic-bezier(0.4, 0, 1, 1),
            height 260ms var(--ease-out);
        }
        .popover.is-open {
          opacity: 1;
          scale: 1;
          translate: 0 0;
          transition:
            opacity 220ms var(--ease-out),
            scale 220ms var(--ease-out),
            translate 220ms var(--ease-out),
            height 260ms var(--ease-out);
        }

        .view {
          width: 100%;
          transition: opacity 180ms var(--ease-swap), translate 180ms var(--ease-swap), filter 180ms var(--ease-swap);
        }
        .view.is-hidden {
          position: absolute;
          inset: 0 0 auto 0;
          opacity: 0;
          pointer-events: none;
          filter: blur(4px);
        }
        .view-menu.is-hidden { translate: -10px 0; }
        .view-advanced.is-hidden, .view-models.is-hidden { translate: 10px 0; }

        .view-menu { padding: 8px 8px 6px; }
        .row {
          width: 100%;
          height: 36px;
          border-radius: var(--r-row);
          display: flex;
          align-items: center;
          padding: 0 10px 0 12px;
          gap: 8px;
          text-align: left;
          transition: background-color 120ms var(--ease-out);
        }
        .row:hover:not(:disabled) { background: var(--row-hover); }
        .row:focus-visible, .adv-chip:focus-visible, .back-btn:focus-visible, .model-opt:focus-visible {
          outline: 2px solid var(--blue);
          outline-offset: 2px;
        }
        .row .k { font-size: 13.5px; font-weight: 600; color: var(--ink); letter-spacing: -0.01em; flex: 1; }
        .row .v { font-size: 13px; color: var(--ink-2); max-width: 145px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; }
        .row .v-icon { display: inline-flex; align-items: center; flex: none; }
        .row .v-icon:empty { display: none; }
        .row .v-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .row .c { color: var(--ink-3); flex: none; }
        .menu-stagger .row { animation: row-in 260ms var(--ease-out) backwards; }
        .menu-stagger .row:nth-child(2) { animation-delay: 30ms; }
        .menu-stagger .adv-chip-wrap { animation: row-in 260ms var(--ease-out) 60ms backwards; }
        @keyframes row-in {
          from { opacity: 0; translate: 0 5px; }
          to   { opacity: 1; translate: 0 0; }
        }
        .divider { height: 1px; background: var(--hairline); margin: 5px 3px; }
        .adv-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 32px;
          padding: 0 12px;
          border-radius: var(--r-row);
          font-size: 13.5px;
          color: var(--ink-2);
          transition: background-color 120ms var(--ease-out), color 120ms var(--ease-out);
        }
        .adv-chip:hover:not(:disabled) { background: var(--row-hover); color: var(--ink); }
        .adv-chip svg { translate: 0 1px; }

        .view-models { padding: 10px 8px 8px; }
        .models-hdr { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 6px; }
        .models-list { max-height: 210px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; scrollbar-width: none; -ms-overflow-style: none; }
        .models-list::-webkit-scrollbar { display: none; }
        .model-opt {
          width: 100%;
          min-height: 34px;
          border-radius: var(--r-row);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 6px 10px;
          font-size: 13px;
          color: var(--ink);
          text-align: left;
          transition: background-color 120ms var(--ease-out);
        }
        .model-opt:hover { background: var(--row-hover); }
        .model-opt[aria-selected="true"] { font-weight: 600; background: var(--row-hover); }
        .model-opt .opt-left { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
        .model-opt .opt-icon { width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; flex: none; }
        .model-opt .opt-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .model-opt .check { color: var(--blue); font-size: 12px; flex: none; }
        .model-opt .tiers-hint { font-size: 11px; color: var(--ink-2); font-weight: 400; }

        .view-advanced { padding: 13px 16px 15px; }
        .adv-header { position: relative; height: 22px; margin-bottom: 13px; }
        .hdr-layer {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          opacity: 0;
          translate: 0 3px;
          filter: blur(3px);
          pointer-events: none;
          transition: opacity 200ms var(--ease-swap), translate 200ms var(--ease-swap), filter 200ms var(--ease-swap);
        }
        .hdr-layer.is-active { opacity: 1; translate: 0 0; filter: blur(0); pointer-events: auto; }
        .hdr-adv { justify-content: space-between; }
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13.5px;
          color: var(--ink-2);
          border-radius: 7px;
          min-height: 30px;
          padding: 0 8px;
          margin-left: -8px;
          transition: color 140ms var(--ease-out), background-color 140ms var(--ease-out);
        }
        .back-btn:hover { color: var(--ink); background: var(--row-hover); }
        .back-btn .c { color: var(--ink-3); transition: translate 160ms var(--ease-out); }
        .back-btn:hover .c { translate: 2px 0; }
        .hdr-adv .bolt-badge { color: var(--blue); margin-right: 1px; }
        .hdr-labels { justify-content: space-between; }
        .hdr-labels span { font-size: 13.5px; color: var(--ink-2); }
        .hdr-warning { justify-content: center; }
        .hdr-warning span {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: -0.01em;
          background: var(--ultra-warn-grad);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .slider { position: relative; height: 38px; touch-action: none; cursor: grab; outline: none; }
        .slider.is-dragging { cursor: grabbing; }
        .slider:focus-visible::after {
          content: "";
          position: absolute;
          inset: -4px;
          border-radius: 999px;
          border: 2px solid var(--blue);
          pointer-events: none;
        }
        .track {
          position: absolute;
          left: 0; right: 0;
          top: 50%;
          translate: 0 -50%;
          height: 28px;
          border-radius: 999px;
          background: var(--track);
          overflow: hidden;
        }
        .ticks { position: absolute; inset: 0; pointer-events: none; }
        .tick {
          position: absolute;
          top: 50%;
          width: 5px;
          height: 5px;
          border-radius: 999px;
          background: var(--ink-3);
          translate: -50% -50%;
        }
        .fill {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          border-radius: 999px;
          background: var(--blue);
          overflow: hidden;
          width: 50%;
        }
        .fill::after {
          content: "";
          position: absolute;
          inset: 0;
          background: var(--ultra-grad);
          opacity: 0;
          transition: opacity 300ms var(--ease-out);
        }
        .slider.is-ultra .fill::after { opacity: 1; }
        .sparkles { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; }
        .confetti { position: absolute; left: -32px; top: -40px; pointer-events: none; z-index: 3; }
        .knob {
          position: absolute;
          top: 50%;
          width: 34px;
          height: 34px;
          border-radius: 999px;
          background: var(--knob-bg);
          translate: -50% -50%;
          left: 50%;
          box-shadow:
            0 0 0 0.5px rgba(26, 29, 33, 0.03),
            0 1px 2px rgba(26, 29, 33, 0.10),
            0 2px 6px rgba(26, 29, 33, 0.14);
          transition: scale 140ms var(--ease-out);
        }
        .knob::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 999px;
          box-shadow: 0 2px 3px rgba(26, 29, 33, 0.10), 0 4px 10px rgba(26, 29, 33, 0.14);
          opacity: 0;
          transition: opacity 140ms var(--ease-out);
        }
        .slider.is-snapping .fill { transition: width 380ms var(--spring); }
        .slider.is-snapping .knob { transition: left 380ms var(--spring), scale 140ms var(--ease-out); }
        .slider.is-dragging .knob { scale: 1.04; }
        .slider.is-dragging .knob::after { opacity: 1; }

        .tier-footer { display: flex; justify-content: space-between; margin-top: 8px; font-size: 11px; color: var(--ink-2); }
        .tier-footer .active-tier { font-weight: 600; color: var(--ink); }
        .slider.is-ultra + .tier-footer .active-tier { color: var(--ultra-text); }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
        }
      </style>

      <button class="pill" type="button" aria-haspopup="dialog" aria-expanded="false">
        <span class="pill-icon" aria-hidden="true"></span>
        <span class="label"><span class="model-name">Gemini</span><span class="tier">Medium</span></span>
        <svg class="chev" width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M2.5 4.25 6 7.75l3.5-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <div class="popover" role="dialog" aria-label="Model settings">
        <div class="view view-menu">
          <button class="row" type="button" data-row="model">
            <span class="k">Model</span><span class="v"><span class="v-icon" aria-hidden="true"></span><span class="v-text model-v">Gemini</span></span>
            <svg class="c" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M4.25 2.5 7.75 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="row" type="button" data-row="effort">
            <span class="k">Effort</span><span class="v effort-v">Medium</span>
            <svg class="c" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M4.25 2.5 7.75 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="divider" role="separator"></div>
          <div class="adv-chip-wrap">
            <button class="adv-chip" type="button">
              Advanced
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2.5 7.75 6 4.25l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="view view-models is-hidden">
          <div class="models-hdr">
            <button class="back-btn models-back" type="button">
              <svg class="c" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M7.75 2.5 4.25 6l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Model
            </button>
          </div>
          <div class="models-list" role="listbox" aria-label="Available models"></div>
        </div>

        <div class="view view-advanced is-hidden">
          <div class="adv-header">
            <div class="hdr-layer hdr-adv is-active">
              <button class="back-btn adv-back" type="button">
                Advanced
                <svg class="c" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M4.25 2.5 7.75 6l-3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
              <svg class="bolt-badge" width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M11.983 1.907a.75.75 0 0 0-1.292-.657l-8.5 9.5A.75.75 0 0 0 2.75 12h6.572l-1.305 6.093a.75.75 0 0 0 1.292.657l8.5-9.5A.75.75 0 0 0 17.25 8h-6.572l1.305-6.093Z"/>
              </svg>
            </div>
            <div class="hdr-layer hdr-labels">
              <span>Faster</span><span>Smarter</span>
            </div>
            <div class="hdr-layer hdr-warning">
              <span>Consumes usage limits faster</span>
            </div>
          </div>

          <div class="slider" role="slider" tabindex="0"
               aria-orientation="horizontal"
               aria-label="Model intelligence"
               aria-describedby="slider-desc"
               aria-valuemin="0" aria-valuemax="4">
            <span class="visually-hidden" id="slider-desc">Left for faster responses, right for smarter responses.</span>
            <div class="track">
              <div class="ticks"></div>
              <div class="fill">
                <canvas class="sparkles" aria-hidden="true"></canvas>
              </div>
            </div>
            <div class="knob"></div>
            <canvas class="confetti" aria-hidden="true"></canvas>
          </div>
          <div class="tier-footer">
            <span class="active-tier">Medium</span>
            <span class="tier-count"></span>
          </div>
        </div>
      </div>
      `;

      const $ = (s) => shadow.querySelector(s);
      const $pill = $('.pill');
      const $pillIcon = $('.pill-icon');
      const $tier = $('.tier');
      const $modelName = $('.model-name');
      const $modelVIcon = $('.v-icon');
      const $popover = $('.popover');
      const $menu = $('.view-menu');
      const $modelsView = $('.view-models');
      const $modelsList = $('.models-list');
      const $advanced = $('.view-advanced');
      const $modelRow = $('[data-row="model"]');
      const $effortRow = $('[data-row="effort"]');
      const $advChip = $('.adv-chip');
      const $backBtn = $('.adv-back');
      const $modelsBack = $('.models-back');
      const $hdrAdv = $('.hdr-adv');
      const $hdrLabels = $('.hdr-labels');
      const $hdrWarning = $('.hdr-warning');
      const $slider = $('.slider');
      const $track = $('.track');
      const $ticks = $('.ticks');
      const $fill = $('.fill');
      const $knob = $('.knob');
      const $canvas = $('.sparkles');
      const $confetti = $('.confetti');
      const $effortV = $('.effort-v');
      const $modelV = $('.model-v');
      const $activeTier = $('.active-tier');
      const $tierCount = $('.tier-count');

      let tiers = DEFAULT_TIERS.map(t => ({ ...t }));
      let models = [];
      let index = 1;
      let dragPos = null;
      let open = false;
      let view = 'menu';
      let dragging = false;
      let activePointer = null;
      let dragGeom = null;
      let hoveringSlider = false;
      let particles = [];
      let raf = 0;
      let sparkLast = 0;
      let sparkBox = null;
      let confettiParts = [];
      let confettiRaf = 0;
      let confettiLast = 0;
      let confettiBox = null;
      let lastBurst = 0;
      let burstFiredThisGesture = false;
      let snapSettleCb = null;
      let closeTimer = 0;
      let snapTimer = 0;
      let trackObserver = null;
      let activeAccent = '';
      const reducedMotion = typeof matchMedia === 'function'
        ? matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };

      const maxIndex = () => Math.max(0, tiers.length - 1);
      const clampIndex = (v) => Math.min(maxIndex(), Math.max(0, Number.isFinite(v) ? Math.round(v) : 0));
      const posOf = (i) => { const m = maxIndex(); return m > 0 ? i / m : 1; };

      function metrics() {
        const w = $track.clientWidth || 224;
        const K = 34;
        const min = K / 2;
        const max = w - K / 2;
        return { w, K, min, max, span: Math.max(0, max - min) };
      }

      function buildTicks() {
        $ticks.replaceChildren();
        for (let i = 0; i < tiers.length; i++) {
          const dot = document.createElement('div');
          dot.className = 'tick';
          $ticks.appendChild(dot);
        }
      }

      function positionKnob(pos) {
        const { min, span, K } = metrics();
        if (span <= 0) return;
        const cx = min + pos * span;
        $knob.style.left = cx + 'px';
        $fill.style.width = (cx + K / 2) + 'px';
      }

      function layoutSlider() {
        const { min, span } = metrics();
        if (span <= 0) return;
        const dots = $ticks.children;
        const m = maxIndex();
        for (let i = 0; i < dots.length; i++) {
          dots[i].style.left = (min + (m > 0 ? i / m : 1) * span) + 'px';
        }
        positionKnob(dragPos ?? posOf(index));
      }

      function stopSnap() {
        if ($slider.classList.contains('is-snapping')) {
          $knob.style.left = getComputedStyle($knob).left;
          $fill.style.width = getComputedStyle($fill).width;
          $slider.classList.remove('is-snapping');
        }
        snapSettleCb = null;
        clearTimeout(snapTimer);
      }

      function beginSnap() {
        const settle = snapSettleCb;
        snapSettleCb = null;
        if (reducedMotion.matches || dragging) return;
        $slider.classList.add('is-snapping');
        const clear = () => {
          $slider.classList.remove('is-snapping');
          $knob.removeEventListener('transitionend', onEnd);
          clearTimeout(snapTimer);
          settle?.();
        };
        const onEnd = (e) => { if (e.propertyName === 'left') clear(); };
        $knob.addEventListener('transitionend', onEnd);
        clearTimeout(snapTimer);
        snapTimer = setTimeout(clear, 460);
      }

      function swapText(el, text, animate) {
        el.textContent = text;
        if (!animate || reducedMotion.matches || !el.animate) return;
        el.getAnimations?.().forEach(a => a.cancel());
        el.animate(
          [{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 130, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
        );
      }

      function syncHeader() {
        const m = maxIndex();
        const isUltra = m > 0 && index === m;
        const showLabels = !isUltra && (hoveringSlider || dragging);
        const states = [
          [$hdrWarning, isUltra],
          [$hdrLabels, showLabels],
          [$hdrAdv, !isUltra && !showLabels]
        ];
        for (const [layer, active] of states) {
          layer.classList.toggle('is-active', active);
          layer.setAttribute('aria-hidden', String(!active));
          if (active) layer.removeAttribute('inert');
          else layer.setAttribute('inert', '');
        }
      }

      function renderState({ position = true, animateTier = true, snap = false } = {}) {
        const t = tiers[index] || { key: '', rawLabel: $modelName.textContent, valuetext: '' };
        const m = maxIndex();
        const isUltra = m > 0 && index === m;

        if (position) {
          if (snap) beginSnap();
          positionKnob(posOf(index));
        }
        $slider.classList.toggle('is-ultra', isUltra);
        $slider.setAttribute('aria-valuemin', '0');
        $slider.setAttribute('aria-valuemax', String(m));
        $slider.setAttribute('aria-valuenow', String(index));
        $slider.setAttribute('aria-valuetext', t.valuetext || t.key || $modelName.textContent);

        if ($tier.textContent !== t.key) swapText($tier, t.key, animateTier);
        $tier.classList.toggle('is-ultra', isUltra);
        $effortV.textContent = t.key || 'Standard';
        $activeTier.textContent = t.key || 'Standard';
        $tierCount.textContent = m > 0 ? `${index + 1} / ${m + 1}` : '';
        $effortRow.disabled = m === 0;
        $advChip.disabled = m === 0;
        syncHeader();
      }

      function emitChange() {
        const t = tiers[index] || {};
        const rawLabel = t.rawLabel || (t.key ? `${$modelName.textContent} ${t.key}` : $modelName.textContent);
        callbacks.onChange?.({ index, tier: t.key || '', model: $modelName.textContent, rawLabel });
      }

      function commit(i, { snap }) {
        i = clampIndex(i);
        const changed = i !== index;
        index = i;
        if (snap) beginSnap();
        renderState();
        if (changed) emitChange();
        const m = maxIndex();
        if (changed && m > 0 && i === m) {
          window.__agyAsciiReact?.({ pulse: 1, surge: 1 });
          if (!snap) fireConfetti();
        }
      }

      function dragTo(e) {
        if ($slider.classList.contains('is-snapping')) stopSnap();
        const { rect, w, K } = dragGeom ?? { rect: $track.getBoundingClientRect(), ...metrics() };
        if (!rect.width || w <= K) return;
        const frac = (e.clientX - rect.left) / rect.width;
        const pos = Math.min(1, Math.max(0, (frac * w - K / 2) / (w - K)));
        dragPos = pos;
        positionKnob(pos);
        const m = maxIndex();
        const nearest = m > 0 ? Math.round(pos * m) : 0;
        if (nearest !== index) {
          index = nearest;
          renderState({ position: false });
          if (m > 0) {
            if (nearest === m) window.__agyAsciiReact?.({ pulse: 0.95, surge: 1 });
            else window.__agyAsciiReact?.({ surge: 0.2 + 0.35 * pos });
          }
        }
      }

      function stopConfetti() {
        cancelAnimationFrame(confettiRaf);
        confettiRaf = 0;
        confettiParts = [];
        if (confettiBox) {
          const ctx = $confetti.getContext('2d');
          if (ctx) {
            ctx.setTransform(confettiBox.dpr, 0, 0, confettiBox.dpr, 0, 0);
            ctx.clearRect(0, 0, confettiBox.w, confettiBox.h);
          }
        }
      }

      function confettiTick(t) {
        const dt = Math.min(0.032, Math.max(0, (t - confettiLast) / 1000));
        confettiLast = t;
        const ctx = $confetti.getContext('2d');
        if (!confettiBox || !ctx) { confettiRaf = 0; return; }
        ctx.setTransform(confettiBox.dpr, 0, 0, confettiBox.dpr, 0, 0);
        ctx.clearRect(0, 0, confettiBox.w, confettiBox.h);

        confettiParts = confettiParts.filter((p) => {
          p.life += dt;
          if (p.life >= p.ttl) return false;
          const damp = Math.exp(-6 * dt);
          p.vx *= damp;
          p.vy = p.vy * damp - 20 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const k = p.life / p.ttl;
          ctx.globalAlpha = Math.pow(1 - k, 1.5);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
        ctx.globalAlpha = 1;

        if (confettiParts.length) confettiRaf = requestAnimationFrame(confettiTick);
        else { confettiRaf = 0; ctx.clearRect(0, 0, confettiBox.w, confettiBox.h); }
      }

      function fireConfetti() {
        if (reducedMotion.matches || !open || view !== 'advanced') return;
        const now = performance.now();
        if (now - lastBurst < 350) return;
        lastBurst = now;
        window.__agyAsciiReact?.({ pulse: 1, surge: 1 });

        const MX = 32, MY = 40;
        const sw = $slider.offsetWidth, sh = $slider.offsetHeight;
        if (!sw) return;
        const dpr = Math.min(2, devicePixelRatio || 1);
        const w = sw + MX * 2, h = sh + MY * 2;
        if (!confettiBox || confettiBox.w !== w || confettiBox.h !== h || confettiBox.dpr !== dpr) {
          $confetti.width = w * dpr;
          $confetti.height = h * dpr;
          $confetti.style.width = w + 'px';
          $confetti.style.height = h + 'px';
          confettiBox = { w, h, dpr };
        }

        const cx = (parseFloat(getComputedStyle($knob).left) || sw / 2) + MX;
        const cy = sh / 2 + MY;
        const COLORS = activeAccent
          ? [activeAccent, '#C9B0F0', '#BFA5F2', '#D4C3F7']
          : ['#C9B0F0', '#BFA5F2', '#D4C3F7', '#B79EF5'];
        const R = 17, N = 14;
        for (let i = 0; i < N; i++) {
          const ang = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const sp = 105 + Math.random() * 45;
          confettiParts.push({
            x: cx + Math.cos(ang) * R,
            y: cy + Math.sin(ang) * R,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - 25,
            size: 4.5 + Math.random() * 1,
            life: 0,
            ttl: 0.2 + Math.random() * 0.08,
            color: COLORS[i % COLORS.length]
          });
        }
        if (!confettiRaf) {
          confettiLast = now;
          confettiRaf = requestAnimationFrame(confettiTick);
        }
        if (!dragging && $knob.animate) {
          $knob.animate(
            [{ scale: '1' }, { scale: '1.05' }, { scale: '1' }],
            { duration: 180, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
          );
        }
      }

      function seedParticles(w, h) {
        const count = Math.max(6, Math.round(w / 24));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * w,
          y: 4 + Math.random() * (h - 8),
          r: 0.8 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          twinkle: 2.5 + Math.random() * 4.5,
          flow: 85 + Math.random() * 50
        }));
      }

      function sizeCanvas() {
        const dpr = Math.min(2, devicePixelRatio || 1);
        const w = $track.clientWidth;
        const h = $track.clientHeight;
        if (!w || !h) return;
        if (sparkBox && sparkBox.w === w && sparkBox.h === h && sparkBox.dpr === dpr) return;
        $canvas.width = w * dpr;
        $canvas.height = h * dpr;
        $canvas.style.width = w + 'px';
        $canvas.style.height = h + 'px';
        sparkBox = { w, h, dpr };
        seedParticles(w, h);
      }

      function drawSparkles(t, staticFrame = false) {
        if (!sparkBox) return;
        const ctx = $canvas.getContext('2d');
        if (!ctx) return;
        const { w, h, dpr } = sparkBox;
        const dt = staticFrame ? 0 : Math.min(0.032, Math.max(0, (t - sparkLast) / 1000));
        sparkLast = t;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#fff';
        const sec = t / 1000;
        for (const p of particles) {
          p.x -= p.flow * dt;
          if (p.x < -3) p.x += w + 6;
          const s = 0.5 + 0.5 * Math.sin(staticFrame ? p.phase * 3 : sec * p.twinkle + p.phase);
          ctx.globalAlpha = 0.06 + 0.74 * s * s;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      function startSparkles() {
        cancelAnimationFrame(raf);
        raf = 0;
        if (reducedMotion.matches) {
          drawSparkles(performance.now(), true);
          return;
        }
        sparkLast = performance.now();
        const loop = (t) => {
          if (t - sparkLast >= 32) drawSparkles(t);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      }

      function showView(nextView, { instant = false } = {}) {
        const map = { menu: $menu, models: $modelsView, advanced: $advanced };
        const views = Object.values(map);
        if (instant) {
          for (const v of views) v.style.transitionDuration = '0ms';
          requestAnimationFrame(() => { for (const v of views) v.style.transitionDuration = ''; });
        }
        for (const [k, el] of Object.entries(map)) {
          const active = k === nextView;
          el.classList.toggle('is-hidden', !active);
          if (active) el.removeAttribute('inert');
          else el.setAttribute('inert', '');
        }
      }

      function switchView(nextView) {
        if (view === nextView) return;
        view = nextView;
        $menu.classList.remove('menu-stagger');
        const incoming = nextView === 'menu' ? $menu : nextView === 'models' ? $modelsView : $advanced;
        showView(nextView);
        $popover.style.height = $popover.offsetHeight + 'px';
        requestAnimationFrame(() => {
          const h = incoming.offsetHeight;
          if (h > 0) $popover.style.height = h + 'px';
        });
        if (nextView === 'advanced') {
          layoutSlider();
          sizeCanvas();
          startSparkles();
          $slider.focus({ preventScroll: true });
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
          if (nextView === 'models') $modelsList.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
          else $advChip.focus({ preventScroll: true });
        }
        syncHeader();
      }

      const onDocPointerDown = (e) => {
        if (applyingNative) return;
        if (!e.composedPath().includes(host)) close();
      };

      const onMotionPrefChange = () => {
        if (open && view === 'advanced') startSparkles();
        if (reducedMotion.matches) stopConfetti();
      };

      function openPopover() {
        open = true;
        view = 'menu';
        $pill.setAttribute('aria-expanded', 'true');
        $popover.style.display = 'block';
        $popover.style.height = 'auto';
        showView('menu', { instant: true });
        $menu.classList.add('menu-stagger');
        const h = $menu.offsetHeight;
        if (h > 0) $popover.style.height = h + 'px';
        requestAnimationFrame(() => $popover.classList.add('is-open'));
        document.addEventListener('pointerdown', onDocPointerDown, true);
        layoutSlider();
        sizeCanvas();
        $advChip.focus({ preventScroll: true });
      }

      function close() {
        if (!open) return;
        open = false;
        $pill.setAttribute('aria-expanded', 'false');
        const active = shadow.activeElement;
        if (active && $popover.contains(active)) $pill.focus();
        $popover.classList.remove('is-open');
        $menu.classList.remove('menu-stagger');
        document.removeEventListener('pointerdown', onDocPointerDown, true);
        cancelAnimationFrame(raf);
        raf = 0;
        stopConfetti();
        const hide = () => {
          $popover.removeEventListener('transitionend', onEnd);
          clearTimeout(closeTimer);
          if (!open) $popover.style.display = 'none';
        };
        const onEnd = (e) => {
          if (e.target !== $popover || e.propertyName !== 'opacity') return;
          hide();
        };
        $popover.addEventListener('transitionend', onEnd);
        closeTimer = setTimeout(hide, 240);
      }

      function renderModelsList() {
        const activeBase = ($modelName.textContent || '').toLowerCase();
        $modelsList.replaceChildren(...models.map(g => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'model-opt';
          const selected = g.baseName.toLowerCase() === activeBase;
          btn.setAttribute('role', 'option');
          btn.setAttribute('aria-selected', String(selected));
          const left = document.createElement('span');
          left.className = 'opt-left';
          const ico = document.createElement('span');
          ico.className = 'opt-icon';
          ico.innerHTML = modelIconSvg(g.baseName);
          const nm = document.createElement('span');
          nm.className = 'opt-name';
          nm.textContent = g.baseName;
          left.append(ico, nm);
          const right = document.createElement('span');
          right.className = selected ? 'check' : 'tiers-hint';
          right.textContent = selected ? '✓' : (g.variants.length > 1 ? `${g.variants.length} levels` : '');
          btn.append(left, right);
          btn.addEventListener('click', () => {
            const preferredTier = tiers[index]?.key;
            const match = preferredTier
              ? g.variants.find(v => v.key.toLowerCase() === preferredTier.toLowerCase())
              : null;
            const picked = match || g.variants[Math.min(1, g.variants.length - 1)] || g.variants[0];
            if (picked) {
              syncActiveLabel(picked.rawLabel);
              emitChange();
              if (g.variants.length > 1) switchView('advanced');
              else close();
            }
          });
          return btn;
        }));
      }

      function syncActiveLabel(rawLabel) {
        const parsed = parseModelLabel(rawLabel);
        if (!parsed.baseName) return;
        const group = models.find(g => g.baseName.toLowerCase() === parsed.baseName.toLowerCase());
        const nextTiers = group && group.variants.length
          ? group.variants.map(v => ({ key: v.key === 'Default' ? '' : v.key, rawLabel: v.rawLabel, valuetext: v.valuetext }))
          : (parsed.tierLabel ? DEFAULT_TIERS.map(t => ({ ...t, rawLabel: `${parsed.baseName} ${t.key}` })) : [{ key: '', rawLabel: parsed.rawLabel, valuetext: parsed.rawLabel }]);

        tiers = nextTiers;
        let idx = 0;
        if (parsed.tierLabel) {
          const exact = nextTiers.findIndex(t => t.key.toLowerCase() === parsed.tierLabel.toLowerCase());
          if (exact >= 0) idx = exact;
          else idx = Math.min(nextTiers.length - 1, Math.max(0, tierRank(parsed.tierLabel)));
        }
        index = clampIndex(idx);
        $modelName.textContent = parsed.baseName;
        $modelV.textContent = parsed.baseName;
        $pillIcon.innerHTML = modelIconSvg(parsed.baseName);
        $modelVIcon.innerHTML = modelIconSvg(parsed.baseName);
        buildTicks();
        renderState({ animateTier: false });
        layoutSlider();
        renderModelsList();
      }

      function setCatalog(groups, activeRawLabel) {
        models = Array.isArray(groups) ? groups : [];
        if (activeRawLabel) syncActiveLabel(activeRawLabel);
        else renderModelsList();
      }

      const THEME_VARS = [
        '--blue', '--ink', '--ink-2', '--ink-3', '--track',
        '--pill-bg', '--pill-bg-hover', '--pill-border',
        '--card', '--popover-border', '--card-shadow',
        '--row-hover', '--hairline', '--knob-bg',
        '--ultra-text', '--ultra-grad', '--ultra-warn-grad'
      ];

      function setThemePalette(theme) {
        const isObj = theme && typeof theme === 'object';
        const light = isObj ? Boolean(theme.light) : theme !== 'dark';
        host.setAttribute('data-theme-mode', light ? 'light' : 'dark');
        if (isObj && theme.panel && theme.card && theme.fg && theme.muted && theme.border && theme.accent) {
          activeAccent = theme.accent;
          const vars = {
            '--blue': theme.accent,
            '--ink': theme.fg,
            '--ink-2': theme.muted,
            '--ink-3': `color-mix(in srgb, ${theme.muted} 58%, transparent)`,
            '--track': `color-mix(in srgb, ${theme.fg} ${light ? '10%' : '14%'}, ${theme.card})`,
            '--pill-bg': `color-mix(in srgb, ${theme.panel} ${light ? '80%' : '76%'}, transparent)`,
            '--pill-bg-hover': `color-mix(in srgb, ${theme.fg} ${light ? '8%' : '11%'}, ${theme.card})`,
            '--pill-border': `color-mix(in srgb, ${theme.border} 65%, transparent)`,
            '--card': `color-mix(in srgb, ${theme.panel} 94%, transparent)`,
            '--popover-border': `color-mix(in srgb, ${theme.border} 55%, transparent)`,
            '--card-shadow': light
              ? '0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.10), 0 12px 32px rgba(0, 0, 0, 0.14)'
              : '0 4px 14px rgba(0, 0, 0, 0.4), 0 16px 36px rgba(0, 0, 0, 0.5)',
            '--row-hover': `color-mix(in srgb, ${theme.fg} ${light ? '7%' : '9%'}, transparent)`,
            '--hairline': `color-mix(in srgb, ${theme.border} 48%, transparent)`,
            '--knob-bg': light ? '#ffffff' : `color-mix(in srgb, #ffffff 90%, ${theme.fg})`,
            '--ultra-text': light
              ? `color-mix(in srgb, ${theme.accent} 35%, #7C3AED)`
              : `color-mix(in srgb, ${theme.accent} 40%, #C4B5FD)`,
            '--ultra-grad': `linear-gradient(90deg, ${theme.accent} 0%, color-mix(in srgb, ${theme.accent} 35%, #A57BFD) 58%, #8B73F3 100%)`,
            '--ultra-warn-grad': light
              ? `linear-gradient(90deg, ${theme.accent}, #7C3AED)`
              : `linear-gradient(90deg, ${theme.accent}, #C084FC)`
          };
          for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
        } else {
          activeAccent = '';
          for (const k of THEME_VARS) host.style.removeProperty(k);
        }
      }

      function setThemeMode(mode) {
        setThemePalette(mode);
      }

      function setFontFamily(fontFamily) {
        if (fontFamily) host.style.setProperty('--slider-font', fontFamily);
        else host.style.removeProperty('--slider-font');
      }

      function destroy() {
        trackObserver?.disconnect();
        reducedMotion.removeEventListener?.('change', onMotionPrefChange);
        document.removeEventListener('pointerdown', onDocPointerDown, true);
        cancelAnimationFrame(raf);
        raf = 0;
        stopConfetti();
        clearTimeout(closeTimer);
        clearTimeout(snapTimer);
        host.remove();
      }

      $pill.addEventListener('click', () => {
        if (open) close();
        else {
          callbacks.onBeforeOpen?.();
          openPopover();
        }
      });
      $modelRow.addEventListener('click', () => {
        if (models.length > 0) switchView('models');
        else callbacks.onOpenNative?.();
      });
      $effortRow.addEventListener('click', () => switchView('advanced'));
      $advChip.addEventListener('click', () => switchView('advanced'));
      $backBtn.addEventListener('click', () => switchView('menu'));
      $modelsBack.addEventListener('click', () => switchView('menu'));

      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          close();
          $pill.focus();
        }
      });

      $slider.addEventListener('pointerenter', () => { hoveringSlider = true; syncHeader(); });
      $slider.addEventListener('pointerleave', () => { hoveringSlider = false; syncHeader(); });

      let dragStartIndex = 1;
      $slider.addEventListener('pointerdown', (e) => {
        if (activePointer !== null || maxIndex() === 0) return;
        activePointer = e.pointerId;
        e.preventDefault();
        $slider.focus({ preventScroll: true });
        try { $slider.setPointerCapture(e.pointerId); } catch {}
        dragging = true;
        dragStartIndex = index;
        burstFiredThisGesture = false;
        dragGeom = { rect: $track.getBoundingClientRect(), ...metrics() };
        $slider.classList.add('is-dragging');
        stopSnap();
        dragTo(e);
      });
      $slider.addEventListener('pointermove', (e) => {
        if (dragging && e.pointerId === activePointer) dragTo(e);
      });
      const release = (e) => {
        if (!dragging || e.pointerId !== activePointer) return;
        dragging = false;
        activePointer = null;
        dragGeom = null;
        $slider.classList.remove('is-dragging');
        const m = maxIndex();
        const pos = dragPos ?? posOf(index);
        dragPos = null;
        const target = m > 0 ? Math.round(pos * m) : 0;
        const celebrate = m > 0 && target === m && !burstFiredThisGesture;
        if (celebrate) burstFiredThisGesture = true;
        const farFromStop = m > 0 && Math.abs(pos * m - target) * (metrics().span / m) > 2;
        if (celebrate && farFromStop) {
          snapSettleCb = () => { if (index === maxIndex()) fireConfetti(); };
        }
        const changedFromStart = target !== dragStartIndex;
        commit(target, { snap: true });
        if (changedFromStart && target === index) emitChange();
        if (celebrate && !farFromStop) fireConfetti();
      };
      $slider.addEventListener('pointerup', release);
      $slider.addEventListener('pointercancel', release);

      $slider.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (step !== undefined) {
          e.preventDefault();
          commit(index + step, { snap: false });
        } else if (e.key === 'Home') { e.preventDefault(); commit(0, { snap: false }); }
        else if (e.key === 'End') { e.preventDefault(); commit(maxIndex(), { snap: false }); }
      });

      $menu.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const items = [...$menu.querySelectorAll('button:not(:disabled)')];
        const i = items.indexOf(shadow.activeElement);
        const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
        next?.focus();
      });

      $pillIcon.innerHTML = modelIconSvg($modelName.textContent);
      $modelVIcon.innerHTML = modelIconSvg($modelName.textContent);
      buildTicks();
      renderState({ animateTier: false });
      reducedMotion.addEventListener?.('change', onMotionPrefChange);
      if (typeof ResizeObserver !== 'undefined') {
        trackObserver = new ResizeObserver(() => {
          layoutSlider();
          sizeCanvas();
          if (dragging) dragGeom = { rect: $track.getBoundingClientRect(), ...metrics() };
          if (open && view === 'advanced') startSparkles();
        });
        trackObserver.observe($track);
      }

      function refreshIcons() {
        $pillIcon.innerHTML = modelIconSvg($modelName.textContent);
        $modelVIcon.innerHTML = modelIconSvg($modelName.textContent);
        renderModelsList();
      }

      return { host, shadow, setCatalog, syncActiveLabel, refreshIcons, setThemeMode, setThemePalette, setFontFamily, close, destroy };
    }



    /* ======================= Antigravity Composer Bridge ======================= */

    let enabled = true;
    let themeLight = true;
    let currentTheme = null;
    let currentQuota = null;
    let nativeBtn = null;
    let overlay = null;
    let widget = null;
    let bridgeStyle = null;
    let knownConfigs = [];
    let syncRaf = 0;
    let settleTimer1 = 0;
    let settleTimer2 = 0;
    let mutTimer = 0;
    let mutObserver = null;
    let btnObserver = null;
    let resizeObserver = null;
    let lastNativeText = '';
    let lastPosKey = '';
    let alive = true;

    function ensureBridgeStyle() {
      if (bridgeStyle?.isConnected) return;
      bridgeStyle = document.createElement('style');
      bridgeStyle.id = 'agy-model-slider-style';
      bridgeStyle.textContent = `
        [data-aw-native-model-btn]{opacity:0!important;pointer-events:none!important}
        html[data-aw-silent-menu] [role="menu"],
        html[data-aw-silent-menu] [role="listbox"],
        html[data-aw-silent-menu] [data-radix-menu-content],
        html[data-aw-silent-menu] [data-radix-popper-content-wrapper],
        html[data-aw-silent-menu] [data-floating-ui-portal]{opacity:0!important;transition:none!important;animation:none!important}
      `;
      document.head?.append(bridgeStyle);
    }

    function releaseNativeBtn() {
      btnObserver?.disconnect();
      btnObserver = null;
      lastPosKey = '';
      if (nativeBtn) {
        nativeBtn.removeAttribute('data-aw-native-model-btn');
        nativeBtn = null;
      }
    }

    function getTextSegments(el) {
      if (!el) return [];
      const out = [];
      const walk = (node) => {
        if (!node) return;
        if (node.nodeType === 3) {
          const s = String(node.nodeValue || '').replace(/\s+/g, ' ').trim();
          if (s) out.push(s);
          return;
        }
        if (node.nodeType === 1) {
          const tag = String(node.tagName || '').toUpperCase();
          if (tag === 'SVG' || tag === 'STYLE' || tag === 'SCRIPT') return;
        }
        const kids = node.childNodes;
        if (kids && kids.length) {
          for (let i = 0; i < kids.length; i++) walk(kids[i]);
        }
      };
      if (el.childNodes && el.childNodes.length) walk(el);
      if (!out.length) {
        const raw = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        if (raw) out.push(raw);
      }
      return out;
    }

    function getSpacedText(el) {
      return getTextSegments(el).join(' ').replace(/\s+/g, ' ').trim();
    }

    function looksLikeModelButton(el) {
      if (!el || el.closest?.('#agy-ascii-controls, #agy-model-slider-host')) return false;
      const text = getSpacedText(el);
      if (!text || text.length > 64) return false;
      const hitKnown = knownConfigs.some(c => {
        const p = parseModelLabel(c?.label);
        return p.baseName && text.toLowerCase().includes(p.baseName.toLowerCase());
      });
      if (!hitKnown && !MODEL_NAME_RE.test(text)) return false;
      const r = el.getBoundingClientRect();
      return r.width >= 24 && r.height >= 14 && r.height <= 48;
    }

    function findNativeModelButton() {
      if (nativeBtn?.isConnected && looksLikeModelButton(nativeBtn)) return nativeBtn;
      const containers = [
        ...document.querySelectorAll('.surface-composer-card'),
        ...document.querySelectorAll('.surface-composer')
      ];
      for (const root of containers) {
        for (const btn of root.querySelectorAll('button, [role="button"]')) {
          if (looksLikeModelButton(btn)) return btn;
        }
      }
      return null;
    }

    function ensureOverlay() {
      if (overlay?.isConnected && widget?.host?.isConnected) return;
      overlay = document.createElement('div');
      overlay.id = 'agy-model-slider-host';
      Object.assign(overlay.style, {
        position: 'fixed',
        left: '0',
        top: '0',
        zIndex: '2147482990',
        pointerEvents: 'auto',
        display: 'none'
      });
      widget = createModelSelector({
        onBeforeOpen: () => { if (!knownConfigs.length || nativeIcons.size === 0) probeNativeMenu(); },
        onOpenNative: () => { widget.close(); openNativeMenuVisible(); },
        onChange: (detail) => { if (detail?.rawLabel) applyNativeSelection(detail.rawLabel); }
      });
      widget.setThemePalette(currentTheme || { light: themeLight });
      try {
        const ff = getComputedStyle(document.body).fontFamily;
        if (ff) widget.setFontFamily(ff);
      } catch {}
      if (knownConfigs.length) widget.setCatalog(groupModelConfigs(knownConfigs), lastNativeText);
      overlay.append(widget.host);
      document.body?.append(overlay);
    }




    let pendingRawLabel = null;
    let suppressSyncUntil = 0;

    function isNativeMenuExpanded(btn) {
      return btn?.getAttribute?.('aria-expanded') === 'true' || btn?.getAttribute?.('data-state') === 'open';
    }

    function openNativeTrigger(btn, beforeBodyChildren, onReady) {
      try {
        btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, isPrimary: true, pointerType: 'mouse' }));
      } catch {}
      setTimeout(() => {
        const opened = isNativeMenuExpanded(btn) || findOpenMenuItems(beforeBodyChildren).length > 0;
        if (!opened) {
          try {
            btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
            btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, button: 0, isPrimary: true, pointerType: 'mouse' }));
            btn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }));
          } catch {}
          btn.click?.();
        }
        setTimeout(onReady, 25);
      }, 25);
    }

    function activateMenuItem(el) {
      try {
        el.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, pointerType: 'mouse' }));
        el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
        el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, isPrimary: true, pointerType: 'mouse' }));
        el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
        el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, button: 0, isPrimary: true, pointerType: 'mouse' }));
        el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }));
      } catch {}
      el.click?.();
    }

    function openNativeMenuVisible() {
      if (!nativeBtn?.isConnected) return;
      nativeBtn.removeAttribute('data-aw-native-model-btn');
      const before = new Set(document.body?.children || []);
      openNativeTrigger(nativeBtn, before, () => {
        setTimeout(() => {
          if (enabled && nativeBtn?.isConnected) nativeBtn.setAttribute('data-aw-native-model-btn', '');
        }, 60);
      });
    }

    function findOpenMenuItems(beforeBodyChildren) {
      const roots = new Set();
      if (beforeBodyChildren && document.body) {
        for (const ch of document.body.children) {
          if (!beforeBodyChildren.has(ch) && !ch.closest?.('#agy-ascii-controls, #agy-model-slider-host')) {
            roots.add(ch);
          }
        }
      }
      const menus = document.querySelectorAll('[role="menu"], [role="listbox"], [data-radix-menu-content], [data-radix-popper-content-wrapper], [data-floating-ui-portal], [data-state="open"]');
      for (const m of menus) {
        if (m.closest?.('#agy-ascii-controls, #agy-model-slider-host')) continue;
        if (m === nativeBtn) continue;
        roots.add(m);
      }
      const seen = new Set();
      const items = [];
      for (const m of roots) {
        const candidates = m.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="option"], [data-radix-collection-item], button, [tabindex]');
        for (const el of candidates) {
          if (seen.has(el) || el === nativeBtn) continue;
          if (el.closest?.('#agy-ascii-controls, #agy-model-slider-host')) continue;
          seen.add(el);
          const segments = getTextSegments(el);
          const txt = segments.join(' ').replace(/\s+/g, ' ').trim();
          if (txt && txt.length < 140) items.push({ el, text: txt, segments });
        }
      }
      return items;
    }

    function closeNativeMenus() {
      try {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
      } catch {}
    }

    function countTierMentions(normText) {
      const matches = String(normText || '').match(/\b(?:extra\s+high|very\s+high|x\s*high|light|minimal|low|fast|medium|balanced|standard|high|ultra|max(?:imum)?)\b/gi);
      return matches ? new Set(matches.map(m => m.replace(/\s+/g, ' ').toLowerCase())).size : 0;
    }

    function matchTierOnlyItem(items, tierLabel, excludeEl) {
      if (!tierLabel) return null;
      const norm = (s) => String(s || '').replace(/[()–—\-·•✓✔:]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      const tierLow = norm(tierLabel);
      let aliases = [tierLow];
      let fallbackAliases = [];
      if (['light', 'low', 'minimal', 'fast', 'min'].includes(tierLow)) {
        aliases = ['light', 'low', 'minimal', 'fast', 'min'];
      } else if (['medium', 'med', 'balanced', 'standard'].includes(tierLow)) {
        aliases = ['medium', 'med', 'balanced', 'standard'];
      } else if (['high', 'thinking'].includes(tierLow)) {
        aliases = ['high', 'thinking'];
      } else if (['extra high', 'xhigh', 'x high', 'very high'].includes(tierLow)) {
        aliases = ['extra high', 'xhigh', 'x high', 'very high'];
        fallbackAliases = ['max', 'maximum', 'ultra'];
      } else if (['ultra', 'max', 'maximum'].includes(tierLow)) {
        aliases = ['ultra', 'max', 'maximum'];
        fallbackAliases = ['extra high', 'xhigh', 'x high', 'very high'];
      }
      const pool = items.filter(x =>
        x.el !== excludeEl &&
        !x.el?.contains?.(excludeEl) &&
        x.el?.getAttribute?.('aria-haspopup') !== 'menu'
      );
      const baseMenu = excludeEl?.closest?.('[role="menu"], [data-radix-menu-content]');
      const submenuPool = baseMenu
        ? pool.filter(x => {
            const m = x.el?.closest?.('[role="menu"], [data-radix-menu-content]');
            return m && m !== baseMenu;
          })
        : [];
      const searchIn = (list, targetAliases) => {
        if (!list.length || !targetAliases.length) return null;
        const segsOf = (x) => (Array.isArray(x.segments) && x.segments.length ? x.segments : [x.text]).map(norm).filter(Boolean);
        return list.find(x => targetAliases.includes(norm(x.text)))
          || list.find(x => {
            const segs = segsOf(x);
            return segs.length > 0 && targetAliases.includes(segs[0]);
          })
          || list.find(x => {
            const segs = segsOf(x);
            return !MODEL_NAME_RE.test(norm(x.text)) && segs.some(s => targetAliases.includes(s));
          })
          || list.find(x => {
            const t = norm(x.text);
            return !MODEL_NAME_RE.test(t) && targetAliases.some(a => t.startsWith(a + ' '));
          })
          || list.find(x => {
            const t = norm(x.text);
            return !MODEL_NAME_RE.test(t) && countTierMentions(t) <= 1 && targetAliases.some(a => new RegExp(`\\b${a.replace(/\s+/g, '\\s+')}\\b`, 'i').test(t));
          })
          || null;
      };
      return (submenuPool.length && searchIn(submenuPool, aliases))
        || searchIn(pool, aliases)
        || (submenuPool.length && searchIn(submenuPool, fallbackAliases))
        || searchIn(pool, fallbackAliases)
        || null;
    }

    function matchBaseModelItem(items, baseName) {
      if (!baseName) return null;
      const norm = (s) => String(s || '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      const baseLow = norm(baseName);
      return items.find(x => norm(x.text) === baseLow)
        || items.find(x => norm(x.text).startsWith(baseLow + ' '))
        || items
          .filter(x => norm(x.text).includes(baseLow))
          .sort((a, b) => a.text.length - b.text.length)[0]
        || null;
    }

    function matchMenuItem(items, targetRawLabel) {
      const norm = (s) => String(s || '').replace(/[()]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      const wanted = parseModelLabel(targetRawLabel);
      const wantedRaw = targetRawLabel.toLowerCase();
      const wantedNorm = norm(targetRawLabel);
      const baseLow = norm(wanted.baseName);
      const tierLow = norm(wanted.tierLabel);

      const singleTierItems = items.filter(x => countTierMentions(norm(x.text)) <= 1);
      return singleTierItems.find(x => x.text.toLowerCase() === wantedRaw)
        || singleTierItems.find(x => norm(x.text) === wantedNorm)
        || singleTierItems.find(x => norm(x.text).startsWith(wantedNorm + ' ') || norm(x.text).startsWith(wantedNorm))
        || singleTierItems.find(x => {
          const p = parseModelLabel(x.text);
          return norm(p.baseName) === baseLow && norm(p.tierLabel) === tierLow;
        })
        || singleTierItems
          .filter(x => {
            const t = norm(x.text);
            return baseLow && t.includes(baseLow) && (!tierLow || t.includes(tierLow));
          })
          .sort((a, b) => a.text.length - b.text.length)[0]
        || null;
    }

    function captureIconsFromMenuItems(items) {
      let updated = false;
      for (const item of items || []) {
        if (!MODEL_NAME_RE.test(item.text)) continue;
        const iconHtml = extractNativeIconMarkup(item.el);
        if (!iconHtml) continue;
        // Strip trailing badges like "Medium New", "High New", etc. to get the base model name
        const cleaned = item.text.replace(/\b(New|Beta|Default|Light|Minimal|Low|Fast|Medium|Balanced|High|Thinking|Extra\s+High|XHigh|Very\s+High|Ultra|Max)\b/gi, '').replace(/\s+/g, ' ').trim();
        const key = (parseModelLabel(cleaned).baseName || cleaned).toLowerCase();
        if (key && nativeIcons.get(key) !== iconHtml) {
          nativeIcons.set(key, iconHtml);
          updated = true;
        }
      }
      if (updated) widget?.refreshIcons?.();
    }

    function probeNativeMenu() {
      if (applyingNative || !nativeBtn?.isConnected) return;
      applyingNative = true;
      const before = new Set(document.body?.children || []);
      document.documentElement.setAttribute('data-aw-silent-menu', '1');
      openNativeTrigger(nativeBtn, before, () => {
        try {
          const allItems = findOpenMenuItems(before);
          captureIconsFromMenuItems(allItems);
          const items = allItems.filter(x => MODEL_NAME_RE.test(x.text));
          if (!knownConfigs.length && items.length) {
            knownConfigs = items.map(x => ({ label: x.text }));
            widget?.setCatalog(groupModelConfigs(knownConfigs), lastNativeText);
          }
          closeNativeMenus();
        } finally {
          setTimeout(() => {
            document.documentElement.removeAttribute('data-aw-silent-menu');
            applyingNative = false;
          }, 40);
        }
      });
    }

    function openSubmenuTrigger(el) {
      try {
        const r = el.getBoundingClientRect?.() || { left: 10, top: 10, width: 100, height: 24 };
        const cx = Math.round(r.left + r.width / 2);
        const cy = Math.round(r.top + r.height / 2);
        el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', clientX: cx, clientY: cy }));
        el.dispatchEvent(new PointerEvent('pointerenter', { bubbles: false, pointerType: 'mouse', clientX: cx, clientY: cy }));
        el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: cx, clientY: cy }));
        el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: cx, clientY: cy }));
        el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false, clientX: cx, clientY: cy }));
        el.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: cx, clientY: cy }));
        el.focus?.({ preventScroll: true });
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, bubbles: true, cancelable: true }));
      } catch {}
    }

    function applyNativeSelection(targetRawLabel) {
      if (!nativeBtn?.isConnected) return;
      if (applyingNative) {
        pendingRawLabel = targetRawLabel;
        return;
      }
      pendingRawLabel = null;
      applyingNative = true;
      suppressSyncUntil = performance.now() + 900;
      const wanted = parseModelLabel(targetRawLabel);
      const before = new Set(document.body?.children || []);
      document.documentElement.setAttribute('data-aw-silent-menu', '1');

      const finish = (didPick) => {
        setTimeout(() => {
          document.documentElement.removeAttribute('data-aw-silent-menu');
          applyingNative = false;
          if (pendingRawLabel && pendingRawLabel !== targetRawLabel) {
            const next = pendingRawLabel;
            pendingRawLabel = null;
            setTimeout(() => applyNativeSelection(next), 90);
            return;
          }
          pendingRawLabel = null;
          if (didPick) {
            setTimeout(() => {
              suppressSyncUntil = 0;
              scheduleSync();
            }, 160);
          } else {
            suppressSyncUntil = 0;
            scheduleSync();
          }
        }, 50);
      };

      const waitForSubmenuTier = (baseEl) => {
        const isSubTrigger = baseEl.getAttribute?.('aria-haspopup') === 'menu'
          || baseEl.getAttribute?.('aria-expanded') !== null
          || Boolean(baseEl.querySelector?.('svg path[d*="9 18"], svg polyline[points*="9 18"]'));
        let tierAttempts = 0;
        const step = () => {
          tierAttempts++;
          const items = findOpenMenuItems(before);
          const tierMatch = matchTierOnlyItem(items, wanted.tierLabel, baseEl);
          if (tierMatch) {
            activateMenuItem(tierMatch.el);
            finish(true);
            return;
          }
          if (tierAttempts === 3 || tierAttempts === 7) {
            // Re-nudge hover/ArrowRight in case Radix needed a second pointermove
            openSubmenuTrigger(baseEl);
          }
          if (tierAttempts < 14) {
            setTimeout(step, 35);
          } else if (isSubTrigger) {
            // Never click a submenu trigger row as fallback: clicking it selects Medium and closes!
            closeNativeMenus();
            finish(false);
          } else {
            // Fallback: only if this model genuinely has no effort submenu, click the base row
            activateMenuItem(baseEl);
            finish(true);
          }
        };
        setTimeout(step, 40);
      };

      openNativeTrigger(nativeBtn, before, () => {
        let attempts = 0;
        const pick = () => {
          attempts++;
          const items = findOpenMenuItems(before);
          if (items.length > 0) {
            captureIconsFromMenuItems(items);
            if (wanted.tierLabel) {
              // 1. Check if a non-submenu flat item matches exact "Model (Tier)" (not a submenu trigger row!)
              const nonSubItems = items.filter(x => x.el.getAttribute?.('aria-haspopup') !== 'menu' && x.el.getAttribute?.('aria-expanded') === null);
              const direct = matchMenuItem(nonSubItems, targetRawLabel);
              if (direct && !direct.el.querySelector?.('svg path[d*="9 18"], svg polyline[points*="9 18"]')) {
                // Only click directly if no base-model submenu trigger exists for this model
                const subTrigger = items.find(x => (x.el.getAttribute?.('aria-haspopup') === 'menu' || x.el.getAttribute?.('aria-expanded') !== null) && matchBaseModelItem([x], wanted.baseName));
                if (!subTrigger) {
                  activateMenuItem(direct.el);
                  finish(true);
                  return;
                }
              }
              // 2. Hover + ArrowRight on the base model row to open its "Thinking effort" submenu (do NOT click it, clicking selects Medium & closes!)
              const baseMatch = matchBaseModelItem(items, wanted.baseName);
              if (baseMatch) {
                openSubmenuTrigger(baseMatch.el);
                waitForSubmenuTier(baseMatch.el);
                return;
              }
            } else {
              const direct = matchMenuItem(items, targetRawLabel) || matchBaseModelItem(items, wanted.baseName);
              if (direct) {
                activateMenuItem(direct.el);
                finish(true);
                return;
              }
            }
          }
          if (attempts < 6) {
            setTimeout(pick, 35);
          } else {
            closeNativeMenus();
            finish(false);
          }
        };
        pick();
      });
    }

    function sync() {
      if (!alive) return;
      if (!enabled) {
        releaseNativeBtn();
        if (overlay) overlay.style.display = 'none';
        return;
      }
      ensureBridgeStyle();
      ensureOverlay();
      if (!overlay || !widget) return;

      const btn = findNativeModelButton();
      if (!btn) {
        releaseNativeBtn();
        overlay.style.display = 'none';
        return;
      }
      if (nativeBtn !== btn) {
        releaseNativeBtn();
        nativeBtn = btn;
        nativeBtn.setAttribute('data-aw-native-model-btn', '');
        try {
          const ff = getComputedStyle(nativeBtn).fontFamily || getComputedStyle(document.body).fontFamily;
          if (ff) {
            widget.setFontFamily(ff);
          }
        } catch {}
        resizeObserver?.disconnect();
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver((entries) => {
            const layoutShifted = entries?.some(e => e.target !== nativeBtn && e.target !== card);
            if (layoutShifted) scheduleSettleSync();
            else scheduleSync();
          });
          resizeObserver.observe(nativeBtn);
          const card = nativeBtn.closest?.('.surface-composer-card') || nativeBtn.closest?.('.surface-composer');
          if (card) resizeObserver.observe(card);
          const sheetEl = nativeBtn.closest?.('.agy-sheet') || document.querySelector('.agy-sheet');
          if (sheetEl) resizeObserver.observe(sheetEl);
          const insetEl = nativeBtn.closest?.('.agy-inset-shell') || document.querySelector('.agy-inset-shell');
          if (insetEl) {
            resizeObserver.observe(insetEl);
            for (const ch of insetEl.children || []) resizeObserver.observe(ch);
          }
        }
        btnObserver?.disconnect();
        if (typeof MutationObserver !== 'undefined') {
          btnObserver = new MutationObserver(() => scheduleSync());
          btnObserver.observe(nativeBtn, { childList: true, subtree: true, characterData: true });
        }
      }

      const r = nativeBtn.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) {
        overlay.style.display = 'none';
        lastPosKey = '';
        return;
      }
      const left = Math.round(r.left);
      const top = Math.max(0, Math.round(r.top + (r.height - 28) / 2));
      const posKey = `${left},${top}`;
      if (posKey !== lastPosKey) {
        lastPosKey = posKey;
        overlay.style.display = 'block';
        overlay.style.left = left + 'px';
        overlay.style.top = top + 'px';
      } else if (overlay.style.display !== 'block') {
        overlay.style.display = 'block';
      }

      const txt = getSpacedText(nativeBtn);
      if (txt && txt !== lastNativeText && performance.now() >= suppressSyncUntil) {
        lastNativeText = txt;
        const btnIcon = extractNativeIconMarkup(nativeBtn);
        const baseKey = parseModelLabel(txt).baseName.toLowerCase();
        if (btnIcon && baseKey && nativeIcons.get(baseKey) !== btnIcon) nativeIcons.set(baseKey, btnIcon);
        widget.syncActiveLabel(txt);
      }
    }

    function scheduleSettleSync() {
      scheduleSync();
      clearTimeout(settleTimer1);
      clearTimeout(settleTimer2);
      settleTimer1 = setTimeout(() => { settleTimer1 = 0; scheduleSync(); }, 160);
      settleTimer2 = setTimeout(() => { settleTimer2 = 0; scheduleSync(); }, 340);
    }

    function scheduleSync() {
      if (syncRaf || !alive) return;
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0;
        sync();
      });
    }

    function setConfigs(configs) {
      if (!Array.isArray(configs) || !configs.length) return;
      knownConfigs = configs;
      if (widget) widget.setCatalog(groupModelConfigs(configs), lastNativeText || nativeBtn?.textContent || '');
      scheduleSync();
    }

    function setTheme(theme) {
      currentTheme = theme && typeof theme === 'object' ? { ...theme } : null;
      themeLight = theme ? Boolean(theme.light) : true;
      widget?.setThemePalette?.(currentTheme || { light: themeLight });
    }

    function setQuota(payload) {
      currentQuota = payload && typeof payload === 'object' ? payload : null;
      scheduleSync();
    }

    function setEnabled(val) {
      enabled = Boolean(val);
      if (!enabled) {
        widget?.close();
      }
      sync();
    }

    const onLayoutTransition = (e) => {
      if (!/^(width|margin-left|margin-right|transform|flex-basis|grid-template-columns)$/.test(e.propertyName || '')) return;
      const t = e.target;
      if (!t || t.nodeType !== 1) return;
      if (t.matches?.('[aria-label="Sidebar"], nav.bg-sidebar, [data-side-panel-body], .agy-sheet, .agy-inset-shell') || t.parentNode?.classList?.contains?.('agy-inset-shell')) {
        scheduleSettleSync();
      }
    };

    const onHeaderClick = (e) => {
      if (e.target?.closest?.('.agy-shell > .shrink-0, [data-aw-topbar]')) scheduleSettleSync();
    };

    function dispose() {
      alive = false;
      cancelAnimationFrame(syncRaf);
      syncRaf = 0;
      clearTimeout(settleTimer1);
      settleTimer1 = 0;
      clearTimeout(settleTimer2);
      settleTimer2 = 0;
      clearTimeout(mutTimer);
      mutTimer = 0;
      mutObserver?.disconnect();
      btnObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleSettleSync);
      document.removeEventListener('transitionend', onLayoutTransition, true);
      document.removeEventListener('click', onHeaderClick, true);
      releaseNativeBtn();
      document.documentElement?.removeAttribute?.('data-aw-silent-menu');
      widget?.destroy();
      overlay?.remove();
      bridgeStyle?.remove();
      window.__agyModelSliderInstalled = false;
    }

    function init() {
      if (!document.body) return;
      if (window.__agyActiveTheme) setTheme(window.__agyActiveTheme);
      else if (document.body.dataset?.awMode) themeLight = document.body.dataset.awMode === 'light';
      if (window.__agyActiveQuota) currentQuota = window.__agyActiveQuota;
      mutObserver = new MutationObserver(() => {
        if (nativeBtn?.isConnected) return;
        if (!mutTimer) mutTimer = setTimeout(() => { mutTimer = 0; scheduleSync(); }, 180);
      });
      mutObserver.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
      window.addEventListener('resize', scheduleSettleSync);
      document.addEventListener('transitionend', onLayoutTransition, true);
      document.addEventListener('click', onHeaderClick, true);
      scheduleSync();
    }

    window.__agyModelSlider = {
      parseModelLabel,
      groupModelConfigs,
      setConfigs,
      setTheme,
      setQuota,
      setEnabled,
      sync,
      dispose
    };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
      else init();
    }
  } catch {}
})();

// ===== Antigravity Extras (merged from the Extras pack) =====
// Clean start screen, settings panel (Alt+Shift+S), chat width/fade, conversation dial, acrylic glass,
// audio-reactive EQ bridge and the adaptive wallpaper frame budget.
;(() => {
  'use strict';
  try {
    if (window.__agyCleanStartInstalled) return;
    window.__agyCleanStartInstalled = true;

    // Adaptive wallpaper frame budget. Heavy scenes evaluate every character cell each frame, so cap how much
    // of a CPU core the wallpaper may use, and slow it down when Antigravity is in the background.
    (() => {
      let cost = 6;
      window.__agyFrameCost = (ms) => { if (ms >= 0 && ms < 1000) cost += (ms - cost) * 0.12; };
      window.__agyFrameGap = (busy) => {
        const mode = window.__agyPerfProfile || 'balanced';
        if (mode === 'quality') {
          return (busy > 0.01 || document.hasFocus()) ? 33 : 66;
        }
        if (mode === 'lite') {
          const gap = Math.max(66, cost * 4);
          if (busy > 0.01 || document.hasFocus()) return Math.min(gap, 250);
          return 250;
        }
        // Balanced: steady 30fps while focused; slows only when a frame gets expensive (<=1/3 core) or unfocused (<=10fps).
        const gap = Math.max(33, cost * 3);
        if (busy > 0.01 || document.hasFocus()) return Math.min(gap, 250);
        return Math.min(Math.max(gap, 100, cost * 14), 250);
      };
    })();

    const HIDE_ATTR = 'data-agy-clean-hide';
    const STORAGE_KEY = 'agyCleanStart.enabled.v1';
    const cleanIpc = typeof electron_1 !== 'undefined' ? electron_1.ipcRenderer : null;
    let enabled = true;
    let cleanDirty = false;
    let cleanHadLocal = false;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === '0' || saved === '1') {
        cleanHadLocal = true;
        enabled = saved !== '0';
      }
    } catch {}
    function persistCleanStart(val) {
      const raw = val ? '1' : '0';
      try { localStorage.setItem(STORAGE_KEY, raw); } catch {}
      try { cleanIpc?.invoke?.('ascii-wallpapers:extras-save', { [STORAGE_KEY]: raw })?.catch?.(() => {}); } catch {}
    }

    const style = document.createElement('style');
    style.id = 'agy-clean-start-style';
    style.textContent = `
      [${HIDE_ATTR}="1"] { display: none !important; }
      [data-agy-logo-hide="1"] { visibility: hidden !important; }
      body[data-agy-clean-start="1"] .agy-sheet [class*="pt-[30vh]"] .surface-composer {
        padding-top: 0 !important;
      }
    `;

    const IGNORE_SEL = '[role="menu"],[role="listbox"],[role="dialog"],[role="alertdialog"],[data-radix-popper-content-wrapper],[data-floating-ui-portal],[data-aw-topbar]';
    const SUGGESTION_RE = /build\s+me\s+a\s+web\s+app|add\s+a\s+gemini\s+feature|bring\s+over\s+my\s+setup/i;
    const PROJECT_BAR_RE = /this\s+computer|no\s+project|select\s+project|open\s+folder|no\s+workspace/i;

    function isIgnored(el) {
      if (!el || el.nodeType !== 1) return true;
      if (el.id === 'aw-host' || el.id === 'agy-model-slider-host') return true;
      if (el.matches?.(IGNORE_SEL) || el.closest?.(IGNORE_SEL)) return true;
      return false;
    }

    function isStartScreen(sheet, composer) {
      if (!sheet || !composer) return false;
      if (sheet.querySelector('[class*="pt-[30vh]"]')) return true;
      if (sheet.querySelector('.agy-user-bubble')) return false;
      for (const btn of sheet.querySelectorAll('button,[role="button"]')) {
        if (composer.contains(btn) || isIgnored(btn)) continue;
        if (SUGGESTION_RE.test((btn.textContent || '').trim())) return true;
      }
      const card = composer.querySelector('.surface-composer-card');
      if (card) {
        let inner = card;
        while (inner && inner !== composer && inner.parentElement) {
          for (const sib of inner.parentElement.children) {
            if (sib === inner) break;
            if (PROJECT_BAR_RE.test((sib.textContent || '').trim())) return true;
          }
          inner = inner.parentElement;
        }
      }
      return false;
    }

    function collectElementsToHide() {
      const toHide = new Set();
      const sheet = document.querySelector('.agy-sheet');
      const composer = sheet ? sheet.querySelector('.surface-composer') : null;
      window.__agyIsEmptyChat = !!(sheet && composer && isStartScreen(sheet, composer));
      if (!enabled || !window.__agyIsEmptyChat) return toHide;

      // 1. Hide "This Computer / No Project" strip above .surface-composer-card inside .surface-composer
      const card = composer.querySelector('.surface-composer-card');
      if (card) {
        let inner = card;
        while (inner && inner !== composer && inner.parentElement) {
          const parent = inner.parentElement;
          for (const sib of parent.children) {
            if (sib === inner) break;
            if (isIgnored(sib)) continue;
            if (sib.querySelector?.('textarea,[contenteditable="true"],img,input[type="file"]')) continue;
            const txt = (sib.textContent || '').trim();
            if (PROJECT_BAR_RE.test(txt) || (sib.querySelector?.('button,[role="button"]') && txt.length < 120)) {
              toHide.add(sib);
            }
          }
          inner = parent;
        }
      }

      // 2. Hide recommendation buttons (without touching flex-1 layout containers or the Antigravity logo)
      const suggestionButtons = new Set();
      const suggestionParents = new Set();
      for (const btn of sheet.querySelectorAll('button,[role="button"]')) {
        if (composer.contains(btn) || isIgnored(btn)) continue;
        const txt = (btn.textContent || '').trim();
        if (SUGGESTION_RE.test(txt)) {
          suggestionButtons.add(btn);
          if (btn.parentElement) suggestionParents.add(btn.parentElement);
        }
      }
      for (const parent of suggestionParents) {
        let allButtonsOrRows = true;
        for (const child of parent.children) {
          if (child.contains(composer) || isIgnored(child)) {
            allButtonsOrRows = false;
            continue;
          }
          if (child.matches?.('button,[role="button"]') || child.querySelector?.('button,[role="button"]')) {
            suggestionButtons.add(child);
          } else if ((child.textContent || '').trim()) {
            allButtonsOrRows = false;
          }
        }
        const flexGrow = (() => { try { return getComputedStyle(parent).flexGrow; } catch { return '1'; } })();
        if (allButtonsOrRows && flexGrow === '0' && !parent.contains(composer)) {
          toHide.add(parent);
        }
      }
      for (const btn of suggestionButtons) {
        toHide.add(btn);
      }

      // 3. Hide greeting text (leaf text elements only — keeps Antigravity logo and flex-1 layout intact)
      const rootScope = sheet.querySelector('[class*="pt-[30vh]"]') || sheet;
      for (const el of rootScope.querySelectorAll('h1,h2,h3,h4,p,span,div')) {
        if (composer.contains(el) || el.contains(composer) || isIgnored(el)) continue;
        if (toHide.has(el)) continue;
        let insideHidden = false;
        for (const h of toHide) {
          if (h.contains(el)) { insideHidden = true; break; }
        }
        if (insideHidden) continue;
        if (el.querySelector?.('svg,img,canvas,video,button,[role="button"],input,textarea')) continue;
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 180) continue;
        let hasTextChild = false;
        for (const child of el.children) {
          if ((child.textContent || '').trim()) { hasTextChild = true; break; }
        }
        if (hasTextChild) continue;
        const flexGrow = (() => { try { return getComputedStyle(el).flexGrow; } catch { return '0'; } })();
        if (flexGrow !== '0') continue;
        toHide.add(el);
      }

      return toHide;
    }

    // The large Antigravity mark on the new-chat screen: an icon outside the composer and outside any button.
    function collectLogo() {
      const found = new Set();
      if (!window.__agyHideLogo || !window.__agyIsEmptyChat) return found;
      const sheet = document.querySelector('.agy-sheet');
      const composer = sheet ? sheet.querySelector('.surface-composer') : null;
      if (!sheet || !composer) return found;
      const scope = sheet.querySelector('[class*="pt-[30vh]"]') || sheet;
      for (const el of scope.querySelectorAll('svg,img')) {
        if (composer.contains(el) || isIgnored(el) || el.closest('button,[role="button"],a')) continue;
        if (el.parentElement?.closest('svg')) continue;
        const r = el.getBoundingClientRect();
        if (r.width >= 32 && r.height >= 32) found.add(el);
      }
      return found;
    }

    let rafId = 0;
    let syncTimer = 0;
    let sliderSyncTimer = 0;
    const hiddenEls = new Set();
    const hiddenLogos = new Set();
    function sync() {
      rafId = 0;
      if (!document.body) return;
      if (!style.isConnected) (document.head || document.documentElement)?.appendChild(style);
      if (enabled) document.body.dataset.agyCleanStart = '1';
      else delete document.body.dataset.agyCleanStart;

      const toHide = collectElementsToHide();
      let changed = false;
      for (const prev of hiddenEls) {
        if (!prev.isConnected || !toHide.has(prev)) {
          if (prev.isConnected) prev.removeAttribute(HIDE_ATTR);
          hiddenEls.delete(prev);
          changed = true;
        }
      }
      for (const el of toHide) {
        if (el.getAttribute(HIDE_ATTR) !== '1') {
          el.setAttribute(HIDE_ATTR, '1');
          changed = true;
        }
        hiddenEls.add(el);
      }
      const logos = collectLogo();
      for (const prev of hiddenLogos) {
        if (!prev.isConnected || !logos.has(prev)) {
          if (prev.isConnected) prev.removeAttribute('data-agy-logo-hide');
          hiddenLogos.delete(prev);
        }
      }
      for (const el of logos) {
        if (el.getAttribute('data-agy-logo-hide') !== '1') el.setAttribute('data-agy-logo-hide', '1');
        hiddenLogos.add(el);
      }
      if (changed) {
        try { window.__agyModelSlider?.sync?.(); } catch {}
        clearTimeout(sliderSyncTimer);
        sliderSyncTimer = setTimeout(() => {
          try { window.__agyModelSlider?.sync?.(); } catch {}
        }, 60);
      }
    }

    function scheduleSync() {
      if (syncTimer || rafId) return;
      if (!enabled && !window.__agyHideLogo && hiddenEls.size === 0 && hiddenLogos.size === 0 && !window.__agyIsEmptyChat) return;
      syncTimer = setTimeout(() => {
        syncTimer = 0;
        if (!rafId) rafId = requestAnimationFrame(sync);
      }, 160);
    }

    function init() {
      if (!document.body) return;
      sync();
      const obs = new MutationObserver(scheduleSync);
      obs.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
      window.addEventListener('keydown', (e) => {
        if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyC') {
          enabled = !enabled;
          cleanDirty = true;
          persistCleanStart(enabled);
          sync();
        }
      }, true);
    }

    window.__agyCleanStart = {
      setEnabled(v) {
        enabled = !!v;
        cleanDirty = true;
        persistCleanStart(enabled);
        sync();
      },
      isEnabled() { return enabled; },
      hydrate(raw) {
        if (cleanDirty) return;
        if (raw === '0' || raw === '1') {
          enabled = raw !== '0';
          try { localStorage.setItem(STORAGE_KEY, raw); } catch {}
          sync();
        } else if (cleanHadLocal) {
          persistCleanStart(enabled);
        }
      },
      sync
    };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
      else init();
    }

    // --- Audio-Reactive Bridge + Acrylic Glass + Hover Conversation Drawer + Settings ---
    const ipc = typeof electron_1 !== 'undefined' ? electron_1.ipcRenderer : null;
    const winNativeAPI = typeof electronNativeAPI !== 'undefined' ? electronNativeAPI : window.electronNative;
    const AUDIO_THEMES = new Set(['leafpulse', 'equalizer']);
    let audioActive = false;
    let acrylicActive = false;

    const POWER_KEY = 'agyPowerTools.v1';
    const CLEAN_KEY = 'agyCleanStart.enabled.v1';
    const WELCOME_KEY = 'agyWelcomeSeen.v3';
    const powerDefaults = {
      chatWidth: 'normal', // 'normal' | 'wide' | 'full'
      bgMask: 'chat',      // 'off' | 'chat' | 'always'
      perfProfile: 'balanced', // 'quality' | 'balanced' | 'lite'
      fontScale: 100,      // 90..125
      eqGain: 100,         // 50..250 (%)
      eqHoldSec: 10,       // 0..30 (seconds)
      hoverDrawer: true,
      dialSort: 'recent',  // 'recent' | 'oldest' | 'az'
      hideLogo: false,
      acrylicColor: '#8cd96c'
    };
    let powerPrefs = { ...powerDefaults };
    let powerDirty = false, powerHadLocal = false;
    let welcomeSeen = false, welcomeDirty = false, welcomeHadLocal = false;
    try {
      const savedP = JSON.parse(localStorage.getItem(POWER_KEY) || 'null');
      if (savedP && typeof savedP === 'object') {
        powerHadLocal = true;
        powerPrefs = { ...powerDefaults, ...savedP };
      }
    } catch {}
    try {
      if (localStorage.getItem(WELCOME_KEY) === '1') {
        welcomeHadLocal = true;
        welcomeSeen = true;
      }
    } catch {}
    function persistExtra(patch) {
      try { ipc?.invoke?.('ascii-wallpapers:extras-save', patch)?.catch?.(() => {}); } catch {}
    }
    function savePowerPrefs(markDirty = true) {
      if (markDirty) powerDirty = true;
      const raw = JSON.stringify(powerPrefs);
      try { localStorage.setItem(POWER_KEY, raw); } catch {}
      persistExtra({ [POWER_KEY]: raw });
    }
    function saveWelcomeSeen() {
      welcomeDirty = true;
      welcomeSeen = true;
      try { localStorage.setItem(WELCOME_KEY, '1'); } catch {}
      persistExtra({ [WELCOME_KEY]: '1' });
    }
    const extrasLoaded = (async () => {
      if (!ipc?.invoke) return;
      try {
        const data = await ipc.invoke('ascii-wallpapers:get');
        if (!data || typeof data !== 'object') return;
        const migrate = {};
        if (!powerDirty) {
          if (typeof data[POWER_KEY] === 'string') {
            try {
              const savedP = JSON.parse(data[POWER_KEY]);
              if (savedP && typeof savedP === 'object' && !Array.isArray(savedP)) {
                powerPrefs = { ...powerDefaults, ...savedP };
                try { localStorage.setItem(POWER_KEY, JSON.stringify(powerPrefs)); } catch {}
              }
            } catch {}
          } else if (powerHadLocal) {
            migrate[POWER_KEY] = JSON.stringify(powerPrefs);
          }
        }
        window.__agyCleanStart?.hydrate?.(data[CLEAN_KEY]);
        if (!welcomeDirty) {
          if (data[WELCOME_KEY] === '1' || data[WELCOME_KEY] === '0') {
            welcomeSeen = data[WELCOME_KEY] === '1';
            try { localStorage.setItem(WELCOME_KEY, data[WELCOME_KEY]); } catch {}
          } else if (welcomeHadLocal) {
            migrate[WELCOME_KEY] = '1';
          }
        }
        if (Object.keys(migrate).length) persistExtra(migrate);
        if (document.body) {
          applyPowerPrefs();
          renderPowerMenuValues();
          if (drawerOpen) rdRender(false);
        }
      } catch {}
    })();

    function parseHexRgb(hex) {
      const m = String(hex || '#8cd96c').trim().match(/^#?([0-9a-f]{6})$/i);
      const n = m ? parseInt(m[1], 16) : 0x8cd96c;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function mixHex(hexA, hexB, ratio) {
      const a = parseHexRgb(hexA), b = parseHexRgb(hexB);
      const c = (i) => Math.max(0, Math.min(255, Math.round(a[i] * (1 - ratio) + b[i] * ratio))).toString(16).padStart(2, '0');
      return '#' + c(0) + c(1) + c(2);
    }

    const extrasStyle = document.createElement('style');
    extrasStyle.id = 'agy-custom-extras-style';
    extrasStyle.textContent = `
      html body[data-aw-theme="acrylic"] #agy-ascii-scene {
        display: none !important;
      }
      html[data-aw-theme="acrylic"],
      html body[data-aw-theme="acrylic"],
      html body[data-aw-theme="acrylic"] #root,
      html body[data-aw-theme="acrylic"] [data-aw-shell-wrap],
      html body[data-aw-theme="acrylic"] .agy-inset-shell,
      html body[data-aw-theme="acrylic"] .agy-sheet,
      html body[data-aw-theme="acrylic"] [data-main-content-body] {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      html body[data-aw-theme="acrylic"] .agy-shell.agy-shell {
        background: color-mix(in srgb, var(--agy-acr-dark, #0c1210) 18%, transparent) !important;
        background-color: color-mix(in srgb, var(--agy-acr-dark, #0c1210) 18%, transparent) !important;
        transition: background-color 140ms ease !important;
      }
      html body[data-aw-theme="acrylic"][data-agy-unfocused="1"] .agy-shell.agy-shell {
        background: color-mix(in srgb, var(--agy-acr-panel, #111815) 94%, #050608) !important;
        background-color: color-mix(in srgb, var(--agy-acr-panel, #111815) 94%, #050608) !important;
      }
      html body[data-aw-theme="acrylic"] [data-aw-topbar] {
        background-color: color-mix(in srgb, var(--agy-acr-dark, #0c1210) 32%, transparent) !important;
      }
      html body[data-aw-theme="acrylic"] .surface-composer {
        background: color-mix(in srgb, var(--agy-acr-panel, #111815) 54%, transparent) !important;
        border: 1px solid color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 42%, transparent) !important;
        box-shadow: 0 10px 32px rgba(0,0,0,0.28), 0 0 0 1px color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 24%, transparent) !important;
        backdrop-filter: blur(22px) saturate(140%) !important;
        -webkit-backdrop-filter: blur(22px) saturate(140%) !important;
      }
      html body[data-aw-theme="acrylic"] .surface-composer-card {
        background: color-mix(in srgb, var(--agy-acr-card, #18221e) 62%, transparent) !important;
      }
      html body[data-aw-theme="acrylic"] .agy-sidebar-row.bg-sidebar-secondary,
      html body[data-aw-theme="acrylic"] .agy-sidebar-row[data-active="true"] {
        background-color: color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 22%, var(--agy-acr-panel, #111815)) !important;
        border-color: color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 40%, transparent) !important;
      }
      html body[data-aw-theme="acrylic"] .agy-inset-shell > div:first-child > div:first-child,
      html body[data-aw-theme="acrylic"] [aria-label="Sidebar"],
      html body[data-aw-theme="acrylic"] nav.bg-sidebar {
        background-color: color-mix(in srgb, var(--agy-acr-dark, #0c1210) 36%, transparent) !important;
        border-right-color: color-mix(in srgb, var(--agy-acr-border, #42594e) 40%, rgba(255,255,255,0.08)) !important;
      }
      html body[data-aw-theme="acrylic"] .surface-opaque,
      html body[data-aw-theme="acrylic"] .border-menu-border,
      html body[data-aw-theme="acrylic"] [role="menu"],
      html body[data-aw-theme="acrylic"] [data-radix-menu-content] {
        background-color: color-mix(in srgb, var(--agy-acr-panel, #111815) 88%, transparent) !important;
        border-color: color-mix(in srgb, var(--agy-acr-border, #42594e) 50%, transparent) !important;
      }
      html body[data-aw-theme="acrylic"] [data-aw-new-chat]:hover {
        background-color: color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 22%, var(--agy-acr-card, #18221e)) !important;
        border-color: color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 48%, var(--agy-acr-border, #42594e)) !important;
      }
      html body[data-aw-theme="acrylic"] ::selection {
        background: color-mix(in srgb, var(--agy-acr-accent, #8cd96c) 35%, transparent) !important;
      }
      body[data-agy-silent-sidebar="1"] [aria-label="Sidebar"],
      body[data-agy-silent-sidebar="1"] nav.bg-sidebar {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: none !important;
      }
      /* Chat Width */
      html body[data-agy-width="wide"] .agy-shell.agy-shell,
      html body[data-aw-theme][data-agy-width="wide"] .agy-shell.agy-shell {
        --max-conversation-width: min(82rem, 80vw) !important;
      }
      html body[data-agy-width="full"] .agy-shell.agy-shell,
      html body[data-aw-theme][data-agy-width="full"] .agy-shell.agy-shell {
        --max-conversation-width: 94vw !important;
      }
      /* Chat Font Size (scales BOTH AI responses and user prompts, excludes composer) */
      html body[data-agy-font-scale] .agy-sheet :is(p, li, td, th, blockquote):not(.surface-composer, .surface-composer *),
      html body[data-agy-font-scale] .agy-sheet .agy-user-bubble,
      html body[data-agy-font-scale] .agy-sheet .agy-user-bubble * {
        font-size: calc(14px * var(--agy-font-scale, 1)) !important;
        line-height: 1.62 !important;
      }
      html body[data-agy-font-scale] .agy-sheet :is(pre, pre code, code):not(.surface-composer, .surface-composer *) {
        font-size: calc(13px * var(--agy-font-scale, 1)) !important;
      }
      html body[data-agy-font-scale] .agy-sheet h1:not(.surface-composer *) {
        font-size: calc(22px * var(--agy-font-scale, 1)) !important;
      }
      html body[data-agy-font-scale] .agy-sheet h2:not(.surface-composer *) {
        font-size: calc(18px * var(--agy-font-scale, 1)) !important;
      }
      html body[data-agy-font-scale] .agy-sheet h3:not(.surface-composer *) {
        font-size: calc(16px * var(--agy-font-scale, 1)) !important;
      }
      /* Performance profile: Lite disables GPU backdrop-filter blurs and sheet text-shadow */
      html body[data-agy-perf="lite"] [data-aw-topbar],
      html body[data-agy-perf="lite"] .agy-inset-shell > div:first-child > div:first-child,
      html body[data-agy-perf="lite"] [aria-label="Sidebar"],
      html body[data-agy-perf="lite"] nav.bg-sidebar,
      html body[data-agy-perf="lite"] .agy-shell > .shrink-0,
      html body[data-agy-perf="lite"] .surface-composer,
      html body[data-agy-perf="lite"] .surface-opaque,
      html body[data-agy-perf="lite"] .border-menu-border,
      html body[data-agy-perf="lite"] [role="menu"],
      html body[data-agy-perf="lite"] [data-radix-menu-content] {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      html body[data-agy-perf="lite"] .agy-sheet {
        text-shadow: none !important;
      }
    `;

    // Clean unfocused state for Acrylic Glass (replaces Windows 11's harsh gray DWM fallback with your dark Acrylic Theme Color)
    let windowIsFocused = true;
    function updateUnfocusedAcrylicBg() {
      if (!document.body) return;
      if (acrylicActive && !windowIsFocused) document.body.dataset.agyUnfocused = '1';
      else delete document.body.dataset.agyUnfocused;
    }

    if (ipc && typeof ipc.on === 'function') {
      ipc.on('agy-window:focus-state', (_ev, focused) => {
        windowIsFocused = !!focused;
        updateUnfocusedAcrylicBg();
      });
      ipc.on('agy-audio:bands', (_ev, bands, level) => {
        window.__agyAudioBands = bands;
        window.__agyAudioLevel = level || 0;
        const now = Date.now();
        window.__agyAudioAt = now;
        if ((level || 0) > 0.004) {
          window.__agyAudioLastHeardAt = now;
        }
      });
    }

    let lastAcrylicKey = '';
    function applyAcrylicPalette(lightweight) {
      const accent = /^#[0-9a-f]{6}$/i.test(powerPrefs.acrylicColor || '') ? powerPrefs.acrylicColor : '#8cd96c';
      const isAcrylic = document.body?.dataset?.awTheme === 'acrylic';
      const nextKey = accent + '|' + (isAcrylic ? '1' : '0') + '|' + (lightweight ? '1' : '0');
      if (nextKey === lastAcrylicKey) return;
      lastAcrylicKey = nextKey;
      const dark = mixHex('#0a0c0e', accent, 0.08);
      const panel = mixHex('#0f1215', accent, 0.11);
      const card = mixHex('#161a1f', accent, 0.14);
      const border = mixHex('#2c333b', accent, 0.34);
      const muted = mixHex('#9ca6b2', accent, 0.22);
      const root = document.documentElement;
      root.style.setProperty('--agy-acr-accent', accent);
      root.style.setProperty('--agy-acr-dark', dark);
      root.style.setProperty('--agy-acr-panel', panel);
      root.style.setProperty('--agy-acr-card', card);
      root.style.setProperty('--agy-acr-border', border);
      root.style.setProperty('--agy-acr-muted', muted);

      if (document.body?.dataset?.awTheme === 'acrylic') {
        const awHost = [...(document.body?.children || [])].find((el) => el.style && el.style.getPropertyValue('--aw-panel'));
        if (awHost) {
          awHost.style.setProperty('--aw-accent', accent);
          awHost.style.setProperty('--aw-panel', panel);
          awHost.style.setProperty('--aw-card', card);
          awHost.style.setProperty('--aw-border', border);
          awHost.style.setProperty('--aw-muted', muted);
        }
        if (window.__agyActiveTheme && typeof window.__agyActiveTheme === 'object') {
          window.__agyActiveTheme.accent = accent;
          window.__agyActiveTheme.panel = panel;
          window.__agyActiveTheme.card = card;
          window.__agyActiveTheme.border = border;
          window.__agyActiveTheme.muted = muted;
          if (!lightweight) {
            try { window.__agyModelSlider?.setTheme?.(window.__agyActiveTheme); } catch {}
          }
        }
        if (!lightweight) {
          syncDrawerTheme();
          syncPowerMenuTheme();
        } else if (powerHost) {
          powerHost.style.setProperty('--aw-accent', accent);
          powerHost.style.setProperty('--aw-border', border);
        }
      }
    }

    function applyPowerPrefs() {
      if (!document.body) return;
      if (window.__agyHideLogo !== !!powerPrefs.hideLogo) { window.__agyHideLogo = !!powerPrefs.hideLogo; try { window.__agyCleanStart?.sync?.(); } catch {} }
      const head = document.head || document.documentElement;
      if (head && head.lastElementChild !== extrasStyle) head.appendChild(extrasStyle);

      window.__agyBgMask = powerPrefs.bgMask || 'chat';
      const perf = (powerPrefs.perfProfile === 'quality' || powerPrefs.perfProfile === 'lite') ? powerPrefs.perfProfile : 'balanced';
      const perfChanged = window.__agyPerfProfile !== perf;
      window.__agyPerfProfile = perf;
      document.body.dataset.agyPerf = perf;
      if (perfChanged) { try { window.__agyApplyPerfProfile?.(); } catch {} }
      window.__agyEqGain = Math.max(0.5, Math.min(2.5, (powerPrefs.eqGain || 100) / 100));
      window.__agyEqHoldMs = Math.max(0, Math.min(30, Number(powerPrefs.eqHoldSec ?? 10))) * 1000;
      applyAcrylicPalette(false);

      const shell = document.querySelector('.agy-shell');
      const w = powerPrefs.chatWidth || 'normal';
      if (w !== 'normal') document.body.dataset.agyWidth = w;
      else delete document.body.dataset.agyWidth;
      if (shell) {
        if (w === 'wide') shell.style.setProperty('--max-conversation-width', 'min(82rem, 80vw)', 'important');
        else if (w === 'full') shell.style.setProperty('--max-conversation-width', '94vw', 'important');
        else shell.style.removeProperty('--max-conversation-width');
      }

      if (powerPrefs.fontScale && powerPrefs.fontScale !== 100) {
        document.body.dataset.agyFontScale = String(powerPrefs.fontScale);
        document.documentElement.style.setProperty('--agy-font-scale', String(powerPrefs.fontScale / 100));
      } else {
        delete document.body.dataset.agyFontScale;
        document.documentElement.style.removeProperty('--agy-font-scale');
      }
      if (!powerPrefs.hoverDrawer && drawerOpen) closeDrawer(true);
    }

    function syncThemeExtras() {
      if (!document.body) return;
      const head = document.head || document.documentElement;
      if (head && head.lastElementChild !== extrasStyle) head.appendChild(extrasStyle);

      const themeId = document.body.dataset.awTheme || '';
      const wantAudio = AUDIO_THEMES.has(themeId);
      if (wantAudio !== audioActive) {
        audioActive = wantAudio;
        if (!wantAudio) {
          window.__agyAudioBands = null;
          window.__agyAudioLevel = 0;
        }
        try { ipc?.invoke?.('agy-audio:subscribe', wantAudio)?.catch?.(() => {}); } catch {}
      }

      const wantAcrylic = themeId === 'acrylic';
      if (wantAcrylic) {
        document.documentElement.style.setProperty('background', 'transparent', 'important');
        document.documentElement.style.setProperty('background-color', 'transparent', 'important');
        document.body.style.setProperty('background', 'transparent', 'important');
        document.body.style.setProperty('background-color', 'transparent', 'important');
        try { winNativeAPI?.setTitleBarOverlay?.({ color: '#00000000', symbolColor: '#f5faf7' })?.catch?.(() => {}); } catch {}
      } else if (acrylicActive) {
        document.documentElement.style.removeProperty('background');
        document.documentElement.style.removeProperty('background-color');
        document.body.style.removeProperty('background');
        document.body.style.removeProperty('background-color');
      }

      if (wantAcrylic !== acrylicActive) {
        acrylicActive = wantAcrylic;
        try { ipc?.invoke?.('agy-window:acrylic', wantAcrylic)?.catch?.(() => {}); } catch {}
      }
      updateUnfocusedAcrylicBg();
      applyPowerPrefs();
      syncPowerMenuTheme();
    }

    // Minimal Left-Edge Hover Conversation Drawer (only active when main sidebar is hidden)
    let drawerHost = null, drawerShadow = null, drawerList = null, drawerOpen = false, hideTimer = 0;
    let cachedDomConvs = [];

    let sidebarVisCache = false, sidebarVisAt = 0;
    function isMainSidebarVisible() {
      const now = performance.now();
      if (now - sidebarVisAt < 250) return sidebarVisCache;
      sidebarVisAt = now;
      const sb = document.querySelector('[aria-label="Sidebar"], nav.bg-sidebar');
      if (!sb) { sidebarVisCache = false; return false; }
      const r = sb.getBoundingClientRect();
      sidebarVisCache = r.width >= 60 && r.height >= 100 && getComputedStyle(sb).display !== 'none' && getComputedStyle(sb).visibility !== 'hidden';
      return sidebarVisCache;
    }

    function readDomConversations() {
      const rows = [...document.querySelectorAll('.agy-sidebar-row, [data-testid="conversation-row-history"]')];
      if (!rows.length) return [];
      const out = [];
      for (const row of rows) {
        const titleEl = row.querySelector('span, div') || row;
        const txt = (titleEl.textContent || row.textContent || '').split('\n').map((s) => s.trim()).find(Boolean) || '';
        if (!txt) continue;
        const active = row.classList.contains('bg-sidebar-secondary') || row.getAttribute('data-active') === 'true' || row.getAttribute('aria-current') === 'page';
        out.push({ title: txt, active, el: row });
      }
      if (out.length) cachedDomConvs = out.map((x) => ({ title: x.title, active: x.active }));
      return out;
    }

    function findSidebarToggleButton() {
      const top = document.querySelector('.agy-shell > .shrink-0') || document.body;
      const btns = [...top.querySelectorAll('button, [role="button"]')];
      for (const btn of btns) {
        const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.getAttribute('title') || '') + ' ' + (btn.getAttribute('data-testid') || '')).toLowerCase();
        if (label.includes('sidebar') || label.includes('seitenleiste') || label.includes('navigation') || label.includes('drawer') || label.includes('history') || label.includes('panel')) {
          return btn;
        }
      }
      // Fallback: leftmost icon button in the top bar (right next to the Antigravity logo)
      const candidates = btns
        .map((btn) => ({ btn, r: btn.getBoundingClientRect() }))
        .filter(({ r }) => r.width >= 16 && r.width <= 44 && r.height >= 16 && r.height <= 44 && r.top < 100 && r.left >= 24 && r.left < 140)
        .sort((a, b) => a.r.left - b.r.left);
      return candidates[0]?.btn || null;
    }

    function triggerClick(el) {
      if (!el) return;
      const target = el.querySelector?.('a, button, [role="button"]') || el;
      const opts = { bubbles: true, cancelable: true, view: window, button: 0, buttons: 1 };
      try { target.dispatchEvent(new PointerEvent('pointerdown', opts)); } catch {}
      try { target.dispatchEvent(new MouseEvent('mousedown', opts)); } catch {}
      try { target.dispatchEvent(new PointerEvent('pointerup', opts)); } catch {}
      try { target.dispatchEvent(new MouseEvent('mouseup', opts)); } catch {}
      try { target.click(); } catch {}
      if (target !== el) {
        try { el.click(); } catch {}
      }
    }

    function matchConversation(rows, title) {
      const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const target = norm(title);
      if (!target) return null;
      return (
        rows.find((c) => norm(c.title) === target) ||
        rows.find((c) => norm(c.title).startsWith(target.slice(0, 24)) || target.startsWith(norm(c.title).slice(0, 24))) ||
        rows.find((c) => norm(c.title).includes(target.slice(0, 18)) || target.includes(norm(c.title).slice(0, 18))) ||
        null
      );
    }

    async function openConversationByTitle(title) {
      closeDrawer(true);

      // 1. Direct click if row is already mounted in DOM
      const direct = matchConversation(readDomConversations(), title);
      if (direct && direct.el && direct.el.isConnected) {
        triggerClick(direct.el);
        return;
      }

      // 2. Briefly toggle sidebar invisibly, wait for rows to mount, click matching row, then close sidebar
      const toggleBtn = findSidebarToggleButton();
      const sendCtrlB = () => {
        const ev = new KeyboardEvent('keydown', { key: 'b', code: 'KeyB', ctrlKey: true, bubbles: true, cancelable: true });
        (document.activeElement || document.body).dispatchEvent(ev);
        window.dispatchEvent(ev);
      };

      document.body.dataset.agySilentSidebar = '1';
      let openedViaBtn = false;
      try {
        if (toggleBtn) {
          toggleBtn.click();
          openedViaBtn = true;
        } else {
          sendCtrlB();
        }

        let rows = [];
        const deadline = Date.now() + 450;
        while (Date.now() < deadline) {
          await new Promise((r) => setTimeout(r, 30));
          rows = readDomConversations();
          if (rows.length) break;
        }

        // If toggleBtn didn't open it, try Ctrl+B as fallback
        if (!rows.length && openedViaBtn) {
          sendCtrlB();
          const deadline2 = Date.now() + 300;
          while (Date.now() < deadline2) {
            await new Promise((r) => setTimeout(r, 30));
            rows = readDomConversations();
            if (rows.length) break;
          }
        }

        const hit = matchConversation(rows, title);
        if (hit && hit.el && hit.el.isConnected) {
          triggerClick(hit.el);
          await new Promise((r) => setTimeout(r, 60));
        }
      } finally {
        if (isMainSidebarVisible()) {
          if (toggleBtn) { try { toggleBtn.click(); } catch {} }
          else sendCtrlB();
        }
        setTimeout(() => { delete document.body.dataset.agySilentSidebar; }, 90);
      }
    }

    // ---- Minimalist floating conversation switcher: slides smoothly from the left edge ----
    const RD = { items: [], view: [], hot: -1, rect: { left: 10, top: 80, right: 278, bottom: 420 }, closing: false, closeAnimTimer: 0 };

    function ensureDrawer() {
      if (drawerHost && drawerHost.isConnected) return;
      drawerHost = document.createElement('div');
      drawerHost.id = 'agy-mini-conv-host';
      Object.assign(drawerHost.style, { position: 'fixed', left: '0', top: '0', zIndex: '2147482985', pointerEvents: 'none' });
      drawerShadow = drawerHost.attachShadow({ mode: 'open' });
      const spring = 'cubic-bezier(0.16, 1, 0.3, 1)';
      const glide = 'cubic-bezier(0.22, 1, 0.36, 1)';
      const out = 'cubic-bezier(0.4, 0, 1, 1)';
      const fg = (p) => 'color-mix(in srgb,var(--aw-fg,#eef2f6) ' + p + '%,transparent)';
      const acc = (p) => 'color-mix(in srgb,var(--aw-accent,#7cf2b4) ' + p + '%,transparent)';
      const bdr = (p) => 'color-mix(in srgb,var(--aw-border,#3a4659) ' + p + '%,transparent)';
      const css = [
        ':host{all:initial;font-family:var(--aw-font,system-ui,-apple-system,sans-serif)}',
        '*{box-sizing:border-box}',
        'button{all:unset;cursor:pointer;font:inherit;color:inherit}',
        '.wrap{position:fixed;left:10px;width:268px;max-height:min(460px,calc(100vh - 64px));display:flex;flex-direction:column;',
        '  border-radius:16px;padding:8px;color:var(--aw-fg,#eef2f6);-webkit-user-select:none;user-select:none;',
        '  background:color-mix(in srgb,var(--aw-panel,#12151a) 84%,transparent);',
        '  backdrop-filter:blur(22px) saturate(145%);-webkit-backdrop-filter:blur(22px) saturate(145%);',
        '  border:1px solid ' + bdr(52) + ';',
        '  box-shadow:inset 0 1px 0 ' + fg(9) + ',0 18px 48px rgba(0,0,0,.38),0 2px 8px rgba(0,0,0,.18);',
        '  pointer-events:none;opacity:0;visibility:hidden;transform-origin:0 50%;',
        '  transform:translate3d(-14px,0,0) scale(.965);',
        '  transition:opacity 180ms ' + out + ',transform 180ms ' + out + ',visibility 0s linear 180ms;',
        '  will-change:transform,opacity}',
        '.wrap.open{opacity:1;visibility:visible;pointer-events:auto;transform:translate3d(0,0,0) scale(1);',
        '  transition:opacity 240ms ' + spring + ',transform 300ms ' + spring + ',visibility 0s linear 0s}',
        '.wrap.lite{backdrop-filter:none;-webkit-backdrop-filter:none;background:color-mix(in srgb,var(--aw-panel,#12151a) 96%,transparent)}',
        // Minimal header
        '.head{display:flex;align-items:center;gap:6px;padding:2px 4px 6px 8px;flex:none}',
        '.title{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:' + fg(48) + '}',
        '.sp{flex:1}',
        '.icon-btn{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;color:' + fg(58) + ';',
        '  transition:background 140ms ease,color 140ms ease,transform 160ms ' + spring + '}',
        '.icon-btn:hover{background:' + fg(9) + ';color:var(--aw-fg,#eef2f6)}',
        '.icon-btn:active{transform:scale(.92)}',
        '.icon-btn.new svg{transition:transform 260ms ' + spring + '}',
        '.icon-btn.new:hover{color:var(--aw-accent,#7cf2b4);background:' + acc(12) + '}',
        '.icon-btn.new:hover svg{transform:rotate(90deg)}',
        '.icon-btn:focus-visible{outline:2px solid var(--aw-accent,#7cf2b4);outline-offset:1px}',
        '.icon-btn svg{width:13px;height:13px;display:block}',
        // Scrollable list with soft edge mask & gliding highlight pill
        '.viewport{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;padding:2px 0}',
        '.viewport::-webkit-scrollbar{width:0;height:0}',
        '.viewport.mask-t{-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 18px,#000 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 18px,#000 100%)}',
        '.viewport.mask-b{-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 calc(100% - 18px),transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 calc(100% - 18px),transparent 100%)}',
        '.viewport.mask-t.mask-b{-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%);mask-image:linear-gradient(to bottom,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%)}',
        '.list-wrap{position:relative;display:flex;flex-direction:column}',
        '.hl{position:absolute;left:0;right:0;top:0;height:34px;border-radius:9px;pointer-events:none;',
        '  background:' + fg(8) + ';box-shadow:inset 0 0 0 1px ' + fg(6) + ';',
        '  opacity:0;transform:translate3d(0,0,0);',
        '  transition:transform 210ms ' + glide + ',opacity 140ms ease}',
        '.hl.on{opacity:1}',
        '.it{position:relative;z-index:1;display:flex;align-items:center;gap:9px;height:34px;padding:0 10px;border-radius:9px;',
        '  text-align:left;width:100%;color:' + fg(74) + ';',
        '  transition:color 150ms ease,transform 160ms ' + spring + '}',
        '.it:active{transform:scale(.985)}',
        '.it.hot,.it:focus-visible{color:var(--aw-fg,#eef2f6);outline:none}',
        '.it.active{color:var(--aw-fg,#eef2f6)}',
        '.wrap.open .it.stagger{animation:mcIn 280ms ' + spring + ' backwards;animation-delay:var(--d,0ms)}',
        '@keyframes mcIn{from{opacity:0;transform:translate3d(-7px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}',
        '.dot{width:5px;height:5px;border-radius:50%;flex:none;background:transparent;',
        '  transition:background 180ms ease,box-shadow 180ms ease,transform 220ms ' + spring + '}',
        '.it.active .dot{background:var(--aw-accent,#7cf2b4);box-shadow:0 0 0 3px ' + acc(18) + '}',
        '.it.hot .dot{transform:scale(1.2)}',
        '.it.hot:not(.active) .dot{background:' + fg(32) + '}',
        '.tt{flex:1;min-width:0;font-size:12.5px;line-height:1.25;font-weight:450;letter-spacing:-.006em;',
        '  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.it.active .tt{font-weight:560}',
        '.empty{padding:18px 10px;text-align:center;font-size:12px;color:' + fg(42) + '}',
        // Whisper-quiet footer
        '.foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 4px 2px;margin-top:4px;',
        '  border-top:1px solid ' + fg(7) + ';flex:none}',
        '.sorts{position:relative;display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;background:' + fg(4) + '}',
        '.srt-pill{position:absolute;top:2px;bottom:2px;left:2px;border-radius:6px;pointer-events:none;',
        '  background:' + fg(11) + ';box-shadow:inset 0 1px 0 ' + fg(8) + ',0 1px 2px rgba(0,0,0,.18);',
        '  transition:transform 260ms ' + spring + ',width 260ms ' + spring + ',opacity 140ms ease}',
        '.srt{position:relative;z-index:1;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:500;line-height:1.2;',
        '  color:' + fg(48) + ';transition:color 150ms ease}',
        '.srt:hover{color:' + fg(82) + '}',
        '.srt.on{color:var(--aw-fg,#eef2f6)}',
        '.cnt{font-size:11px;font-weight:500;color:' + fg(38) + ';font-variant-numeric:tabular-nums;padding-right:4px}',
        '@media (prefers-reduced-motion:reduce){.wrap,.hl,.it,.srt-pill,.icon-btn,.dot{transition:none!important;animation:none!important}}'
      ].join(' ');
      const plus = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>';
      const gear = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.2"/><path d="M13.1 9.9a1.1 1.1 0 0 0 .2 1.2l.04.04a1.3 1.3 0 1 1-1.84 1.84l-.04-.04a1.1 1.1 0 0 0-1.2-.2 1.1 1.1 0 0 0-.66 1V14a1.3 1.3 0 1 1-2.6 0v-.06a1.1 1.1 0 0 0-.72-1 1.1 1.1 0 0 0-1.2.2l-.04.04a1.3 1.3 0 1 1-1.84-1.84l.04-.04a1.1 1.1 0 0 0 .2-1.2 1.1 1.1 0 0 0-1-.66H2a1.3 1.3 0 1 1 0-2.6h.06a1.1 1.1 0 0 0 1-.72 1.1 1.1 0 0 0-.2-1.2l-.04-.04a1.3 1.3 0 1 1 1.84-1.84l.04.04a1.1 1.1 0 0 0 1.2.2h.05a1.1 1.1 0 0 0 .66-1V2a1.3 1.3 0 1 1 2.6 0v.06a1.1 1.1 0 0 0 .66 1 1.1 1.1 0 0 0 1.2-.2l.04-.04a1.3 1.3 0 1 1 1.84 1.84l-.04.04a1.1 1.1 0 0 0-.2 1.2v.05a1.1 1.1 0 0 0 1 .66H14a1.3 1.3 0 1 1 0 2.6h-.06a1.1 1.1 0 0 0-1 .66Z"/></svg>';
      drawerShadow.innerHTML = '<style>' + css + '</style>' +
        '<div class="wrap" part="wrap" role="menu" aria-label="Conversations">' +
        '<div class="head"><span class="title">Chats</span><span class="sp"></span>' +
        '<button type="button" class="icon-btn new" title="New conversation" aria-label="New conversation">' + plus + '</button>' +
        '<button type="button" class="icon-btn set" title="Settings (Alt+Shift+S)" aria-label="Conversation settings">' + gear + '</button></div>' +
        '<div class="viewport"><div class="list-wrap"><div class="hl" aria-hidden="true"></div><div class="labels"></div></div></div>' +
        '<div class="foot"><div class="sorts" role="group" aria-label="Sort conversations"><div class="srt-pill" aria-hidden="true"></div>' +
        '<button type="button" class="srt" data-s="recent">Recent</button><button type="button" class="srt" data-s="oldest">Oldest</button><button type="button" class="srt" data-s="az">A\u2013Z</button></div>' +
        '<span class="cnt"></span></div>' +
        '</div>';
      const wrap = drawerShadow.querySelector('.wrap');
      const vp = drawerShadow.querySelector('.viewport');
      drawerList = drawerShadow.querySelector('.labels');
      wrap.addEventListener('pointerenter', () => rdCancelClose());
      wrap.addEventListener('pointerleave', () => { rdSetHot(-1); scheduleCloseDrawer(); });
      vp.addEventListener('scroll', () => rdUpdateMasks(), { passive: true });
      drawerShadow.querySelector('.new').addEventListener('click', (e) => { e.stopPropagation(); rdNewChat(); });
      drawerShadow.querySelector('.set').addEventListener('click', (e) => { e.stopPropagation(); closeDrawer(true); togglePowerMenu(true, 'conversations'); });
      for (const b of drawerShadow.querySelectorAll('.srt')) {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          if (powerPrefs.dialSort === b.dataset.s) return;
          powerPrefs.dialSort = b.dataset.s;
          savePowerPrefs();
          rdRender(false);
        });
      }
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawerOpen) closeDrawer(false); }, true);
      document.body.appendChild(drawerHost);
    }

    function rdUpdateMasks() {
      const vp = drawerShadow?.querySelector('.viewport');
      if (!vp) return;
      vp.classList.toggle('mask-t', vp.scrollTop > 4);
      vp.classList.toggle('mask-b', vp.scrollTop + vp.clientHeight < vp.scrollHeight - 4);
    }

    function rdMoveSortPill() {
      const sorts = drawerShadow?.querySelector('.sorts');
      const pill = drawerShadow?.querySelector('.srt-pill');
      const active = sorts?.querySelector('.srt.on');
      if (!sorts || !pill || !active) return;
      const w = active.offsetWidth, x = active.offsetLeft;
      if (w > 0) {
        pill.style.opacity = '1';
        pill.style.width = w + 'px';
        pill.style.transform = 'translate3d(' + (x - 2) + 'px,0,0)';
      } else {
        pill.style.opacity = '0';
      }
    }

    function rdNewChat() {
      closeDrawer(true);
      const btn = findNewChatButton();
      if (btn) { btn.click(); return; }
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', code: 'KeyN', ctrlKey: true, shiftKey: true, bubbles: true }));
    }

    function rdLayout(mouseY) {
      const wrap = drawerShadow.querySelector('.wrap');
      const vh = window.innerHeight || 720;
      const maxH = Math.min(460, Math.max(200, vh - 64));
      const estH = Math.min(maxH, Math.max(132, 92 + (RD.items.length || 4) * 34));
      const targetY = typeof mouseY === 'number' ? mouseY : vh / 2;
      const top = Math.max(46, Math.min(vh - estH - 14, Math.round(targetY - estH / 2)));
      wrap.style.top = top + 'px';
      wrap.style.maxHeight = maxH + 'px';
      wrap.classList.toggle('lite', window.__agyPerfProfile === 'lite');
      RD.rect = { left: 10, top, right: 278, bottom: top + estH };
    }

    // Recent keeps Antigravity's own order (newest first) unless timestamps are known.
    function rdSorted(list) {
      const byRecent = list.every((c) => typeof c.ts === 'number') ? [...list].sort((a, b) => b.ts - a.ts) : [...list];
      const mode = powerPrefs.dialSort;
      if (mode === 'oldest') return byRecent.reverse();
      if (mode === 'az') return [...list].sort((a, b) => (a.title || '').localeCompare(b.title || '', undefined, { numeric: true, sensitivity: 'base' }));
      return byRecent;
    }

    function rdRender(animate = true) {
      const labels = drawerShadow.querySelector('.labels');
      const vp = drawerShadow.querySelector('.viewport');
      const keepScroll = animate ? 0 : vp.scrollTop;
      labels.textContent = '';
      RD.view = rdSorted(RD.items);
      RD.hot = -1;
      const hl = drawerShadow.querySelector('.hl');
      hl?.classList.remove('on');
      if (!RD.view.length) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = 'No conversations yet';
        labels.appendChild(empty);
      } else {
        RD.view.forEach((c, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'it' + (c.active ? ' active' : '') + (animate && i < 10 ? ' stagger' : '');
          btn.dataset.i = String(i);
          if (animate && i < 10) btn.style.setProperty('--d', (i * 18) + 'ms');
          btn.setAttribute('role', 'menuitem');
          const dot = document.createElement('span'); dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true');
          const tt = document.createElement('span'); tt.className = 'tt'; tt.textContent = c.title || 'Untitled';
          btn.append(dot, tt);
          btn.addEventListener('pointerenter', () => { rdCancelClose(); rdSetHot(i); });
          btn.addEventListener('focus', () => rdSetHot(i));
          btn.addEventListener('click', (e) => { e.stopPropagation(); openConversationByTitle(c.title); });
          labels.appendChild(btn);
        });
      }
      const foot = drawerShadow.querySelector('.foot');
      foot.querySelector('.cnt').textContent = RD.view.length ? String(RD.view.length) : '';
      foot.querySelector('.sorts').style.display = RD.view.length > 1 ? '' : 'none';
      for (const b of foot.querySelectorAll('.srt')) b.classList.toggle('on', b.dataset.s === (powerPrefs.dialSort || 'recent'));
      requestAnimationFrame(() => {
        if (keepScroll) vp.scrollTop = keepScroll;
        else if (animate) {
          const activeEl = labels.querySelector('.it.active');
          if (activeEl && activeEl.offsetTop > vp.clientHeight - 60) {
            vp.scrollTop = Math.max(0, activeEl.offsetTop - Math.round(vp.clientHeight / 2) + 17);
          }
        }
        rdUpdateMasks();
        rdMoveSortPill();
        const r = drawerShadow?.querySelector('.wrap')?.getBoundingClientRect?.();
        if (r && r.width > 0) RD.rect = r;
      });
    }

    function rdSetHot(idx) {
      if (!drawerShadow || idx === RD.hot) return;
      RD.hot = idx;
      const hl = drawerShadow.querySelector('.hl');
      for (const el of drawerShadow.querySelectorAll('.it')) {
        const on = Number(el.dataset.i) === idx;
        el.classList.toggle('hot', on);
        if (on && hl) {
          hl.style.transform = 'translate3d(0,' + el.offsetTop + 'px,0)';
          hl.style.height = el.offsetHeight + 'px';
          hl.classList.add('on');
        }
      }
      if (idx < 0 && hl) hl.classList.remove('on');
    }

    function findNewChatButton() {
      for (const btn of document.querySelectorAll('button, [role="button"]')) {
        const label = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.getAttribute('title') || '') + ' ' + (btn.textContent || '')).toLowerCase();
        if (label.includes('new conversation') || label.includes('new chat') || label.includes('neuer chat')) return btn;
      }
      return null;
    }

    function syncDrawerTheme() {
      if (!drawerHost) return;
      const t = window.__agyActiveTheme;
      if (t && typeof t === 'object') {
        if (t.panel) drawerHost.style.setProperty('--aw-panel', t.panel);
        if (t.card) drawerHost.style.setProperty('--aw-card', t.card);
        if (t.fg) drawerHost.style.setProperty('--aw-fg', t.fg);
        if (t.muted) drawerHost.style.setProperty('--aw-muted', t.muted);
        if (t.border) drawerHost.style.setProperty('--aw-border', t.border);
        if (t.accent) drawerHost.style.setProperty('--aw-accent', t.accent);
      } else {
        // Fallback: find the ascii-wallpapers shadow host directly by its inline --aw-panel property
        const awHost = [...(document.body?.children || [])].find((el) => el.style && el.style.getPropertyValue('--aw-panel'));
        if (awHost) {
          for (const v of ['--aw-panel', '--aw-card', '--aw-fg', '--aw-muted', '--aw-border', '--aw-accent', '--aw-font']) {
            const val = awHost.style.getPropertyValue(v);
            if (val) drawerHost.style.setProperty(v, val);
          }
        }
      }
      try {
        const ff = getComputedStyle(document.querySelector('.agy-shell') || document.body).fontFamily;
        if (ff) drawerHost.style.setProperty('--aw-font', ff);
      } catch {}
    }

    async function renderDrawerList() {
      ensureDrawer();
      syncDrawerTheme();
      const domItems = readDomConversations();
      let items = domItems.length ? domItems : cachedDomConvs;
      if (!items.length && ipc && typeof ipc.invoke === 'function') {
        try {
          const disk = await ipc.invoke('agy-conv:list');
          if (Array.isArray(disk) && disk.length) items = disk;
        } catch {}
      }
      RD.items = items.slice(0, 48).map((c) => ({ title: c.title, active: !!c.active, ts: c.ts }));
      if (drawerOpen) rdRender(true);
    }

    function openDrawer(mouseY) {
      if (!powerPrefs.hoverDrawer || isMainSidebarVisible()) return;
      rdCancelClose();
      clearTimeout(RD.closeAnimTimer); RD.closeAnimTimer = 0;
      ensureDrawer();
      syncDrawerTheme();
      const domItems = readDomConversations();
      const seed = domItems.length ? domItems : cachedDomConvs;
      RD.items = seed.slice(0, 48).map((c) => ({ title: c.title, active: !!c.active, ts: c.ts }));
      rdLayout(mouseY);

      const wrap = drawerShadow.querySelector('.wrap');
      drawerOpen = true;
      rdRender(true);
      wrap.classList.remove('open');
      void wrap.offsetWidth;
      wrap.classList.add('open');
      if (!seed.length) renderDrawerList();
    }

    function closeDrawer(immediate) {
      rdCancelClose();
      if (!drawerShadow) return;
      const doClose = () => {
        drawerOpen = false;
        rdSetHot(-1);
        drawerShadow?.querySelector('.wrap')?.classList.remove('open');
      };
      if (immediate) doClose();
      else { RD.closing = true; hideTimer = setTimeout(doClose, 220); }
    }

    function rdCancelClose() { clearTimeout(hideTimer); RD.closing = false; }

    function scheduleCloseDrawer() {
      if (!drawerOpen || RD.closing) return;
      RD.closing = true;
      hideTimer = setTimeout(() => { RD.closing = false; closeDrawer(true); }, 220);
    }

    function isPointerNearRadial(x, y) {
      const r = drawerShadow?.querySelector('.wrap')?.getBoundingClientRect?.() || RD.rect;
      if (!r) return false;
      return x >= r.left - 18 && x <= r.right + 22 && y >= r.top - 16 && y <= r.bottom + 16;
    }

    // --- Settings: one window for every mod setting, styled after Antigravity's own Settings (Alt+Shift+S) ---
    let powerHost = null, powerShadow = null, powerOpen = false, setPage = 'wallpaper', setQuery = '';

    function syncPowerMenuTheme() {
      if (!powerHost) return;
      const t = window.__agyActiveTheme;
      if (t && typeof t === 'object') {
        for (const k of ['panel', 'card', 'fg', 'muted', 'border', 'accent']) if (t[k]) powerHost.style.setProperty('--aw-' + k, t[k]);
      }
      try {
        const ff = getComputedStyle(document.querySelector('.agy-shell') || document.body).fontFamily;
        if (ff) powerHost.style.setProperty('--aw-font', ff);
      } catch {}
    }

    const ACRYLIC_SWATCHES = [['#8cd96c', 'Green'], ['#ff4d6d', 'Red'], ['#4dc4ff', 'Blue'], ['#a78bfa', 'Violet'], ['#f5b841', 'Gold'], ['#e2e8f0', 'White']];
    // Keys: w.* wallpaper module preferences, p.* Extras preferences, c.* clean start.
    const SET_PAGES = [
      { id: 'wallpaper', title: 'Wallpaper', desc: 'How the animated background looks and moves.', groups: [
        { title: 'Scene', rows: [
          { k: 'w.intensity', t: 'Intensity', d: 'How strongly the scene shows behind Antigravity.', type: 'range', min: 15, max: 100, step: 1, fmt: (v) => v + '%' },
          { k: 'w.glyphs', t: 'Characters', d: 'The characters the scene is drawn with.', type: 'seg', opts: [['ascii', 'ASCII'], ['braille', 'Braille'], ['blocks', 'Blocks'], ['katakana', 'Katakana']] },
          { k: 'w.scale', t: 'Grid density', d: 'Smaller or larger characters.', type: 'seg', opts: [['fine', 'Fine'], ['normal', 'Normal'], ['chunky', 'Chunky']] }
        ] },
        { title: 'Motion', rows: [
          { k: 'w.paused', t: 'Pause animation', d: 'Freeze the scene on its current frame.', type: 'switch' },
          { k: 'w.reactive', t: 'React to agents', d: 'Speed up while agents run, and ripple when one finishes.', type: 'switch' }
        ] },
        { title: 'Performance', rows: [
          { k: 'p.perfProfile', t: 'Performance profile', d: 'Quality keeps a steady 30 fps and full glass blur. Balanced adapts to load and slows in the background. Lite caps at 15 fps, 1× resolution and disables glass blur.', type: 'seg', opts: [['quality', 'Quality'], ['balanced', 'Balanced'], ['lite', 'Lite']] }
        ] },
        { title: 'Behind the chat', rows: [
          { k: 'p.bgMask', t: 'Background fade', d: 'Off shows the whole scene. Chat keeps new chats clear and fades behind messages. Always fades the centre.', type: 'seg', opts: [['off', 'Off'], ['chat', 'Chat'], ['always', 'Always']] }
        ] }
      ] },
      { id: 'custom', title: 'Your background', desc: 'Use your own image or video as an ASCII or picture wallpaper, with app colours matched automatically.', intro: 'custom', groups: [] },
      { id: 'appearance', title: 'Appearance', desc: 'Colours and layout of Antigravity itself.', groups: [
        { title: 'Theme', rows: [
          { k: 'w.recolor', t: 'Theme the app', d: 'Recolour the sidebar, composer and title bar to match the scene.', type: 'switch' }
        ] },
        { title: 'Chat', rows: [
          { k: 'c.cleanStart', t: 'Clean start screen', d: 'Hide the greeting, suggestions and project bar on new chats.', kbd: 'Alt+Shift+C', type: 'switch' },
          { k: 'p.hideLogo', t: 'Hide Antigravity logo', d: 'Remove the Antigravity mark from the new-chat screen so only the wallpaper shows.', type: 'switch' },
          { k: 'p.chatWidth', t: 'Chat width', d: 'How wide the conversation column is.', kbd: 'Alt+Shift+W', type: 'seg', opts: [['normal', 'Normal'], ['wide', 'Wide'], ['full', 'Full']] },
          { k: 'p.fontScale', t: 'Chat text size', d: 'Scale the conversation text.', type: 'range', min: 90, max: 125, step: 5, fmt: (v) => v + '%' }
        ] }
      ] },
      { id: 'conversations', title: 'Conversations', desc: 'The conversation dial on the left edge of the window.', groups: [
        { title: 'Conversation dial', rows: [
          { k: 'p.hoverDrawer', t: 'Show the dial', d: 'Hover the left edge while the sidebar is hidden to see your recent conversations.', type: 'switch' },
          { k: 'p.dialSort', t: 'Order', d: 'How conversations are ordered on the dial.', type: 'seg', opts: [['recent', 'Recent'], ['oldest', 'Oldest'], ['az', 'A–Z']] }
        ] }
      ] },
      { id: 'models', title: 'Models & quota', desc: 'The effort slider in the composer and the quota in the title bar.', groups: [
        { title: 'Composer', rows: [
          { k: 'w.modelSlider', t: 'Model slider', d: 'Replace the model picker with the effort slider.', type: 'switch' }
        ] },
        { title: 'Title bar', rows: [
          { k: 'w.quota', t: 'Show quota', d: 'Remaining model quota next to Themes. Click it for every model group and its reset time.', type: 'switch' }
        ] }
      ] },
      { id: 'glass', title: 'Glass & audio', desc: 'Used by the Acrylic Glass and equalizer themes on Windows.', intro: 'acrylic', groups: [
        { title: 'Acrylic Glass', rows: [
          { k: 'p.acrylicColor', t: 'Tint', d: 'Accent colour for the Acrylic Glass theme.', type: 'color' }
        ] },
        { title: 'Equalizer', rows: [
          { k: 'p.eqGain', t: 'Sensitivity', d: 'How strongly the equalizer reacts to sound.', type: 'range', min: 50, max: 250, step: 10, fmt: (v) => (v / 100).toFixed(1) + '×' },
          { k: 'p.eqHoldSec', t: 'Silence delay', d: 'How long the equalizer waits before falling quiet.', type: 'range', min: 0, max: 30, step: 1, fmt: (v) => v + ' s' }
        ] }
      ] },
      { id: 'updates', title: 'Updates', desc: 'Keep the mod up to date and optionally reinstall after Antigravity updates.', intro: 'updates', groups: [
        { title: 'Updates', rows: [
          { k: 'w.autoUpdate', t: 'Automatic updates', d: 'Download new mod versions in the background and apply them when Antigravity restarts.', type: 'switch' },
          { k: 'w.autoReinstall', t: 'Auto-reinstall after Antigravity updates', d: 'Optional background check (every 5 min) that detects when an Antigravity update removes the mod and reinstalls it once Antigravity closes. Off by default.', type: 'switch' }
        ] }
      ] }
    ];

    function setGet(key) {
      const ns = key.slice(0, 1), k = key.slice(2);
      if (ns === 'p') return powerPrefs[k];
      if (ns === 'c') return !!window.__agyCleanStart?.isEnabled?.();
      const w = window.__agyWallpaperPrefs?.get?.();
      return w ? w[k] : undefined;
    }

    function setPut(key, value, live) {
      const ns = key.slice(0, 1), k = key.slice(2);
      if (ns === 'c') { window.__agyCleanStart?.setEnabled?.(!!value); return; }
      if (ns === 'w') { window.__agyWallpaperPrefs?.set?.(k, value, live); return; }
      powerPrefs[k] = value;
      if (k === 'acrylicColor') {
        if (live) { applyAcrylicPalette(true); return; }
        savePowerPrefs(); applyAcrylicPalette(false); return;
      }
      savePowerPrefs();
      applyPowerPrefs();
    }

    function ensurePowerMenu() {
      if (powerHost && powerHost.isConnected) return;
      powerHost = document.createElement('div');
      powerHost.id = 'agy-power-tools-host';
      Object.assign(powerHost.style, { position: 'fixed', inset: '0', zIndex: '2147482995', pointerEvents: 'none' });
      powerShadow = powerHost.attachShadow({ mode: 'open' });
      const ease = 'cubic-bezier(.2,.8,.2,1)';
      const fg = (p) => 'color-mix(in srgb,var(--aw-fg,#f2f7ff) ' + p + '%,transparent)';
      const line = 'var(--aw-border,#31496e)';
      const css = [
        ':host{all:initial;font-family:var(--aw-font,"Google Sans Flex","Google Sans",system-ui,sans-serif);color:var(--aw-fg,#f2f7ff)}',
        '*{box-sizing:border-box}',
        'button,input{font:inherit;color:inherit}',
        '.backdrop{position:fixed;inset:0;background:rgba(0,0,0,.42);opacity:0;pointer-events:none;transition:opacity 160ms ease}',
        '.backdrop.open{opacity:1;pointer-events:auto}',
        '.dialog{position:fixed;left:50%;top:50%;width:min(1000px,calc(100vw - 64px));height:min(660px,calc(100vh - 96px));display:grid;grid-template-columns:200px 1fr;',
        '  background:var(--aw-panel,#0d1626);border:1px solid ' + line + ';border-radius:24px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45);',
        '  opacity:0;transform:translate(-50%,-49%) scale(.985);pointer-events:none;transition:opacity 160ms ease,transform 200ms ' + ease + '}',
        '.dialog.open{opacity:1;transform:translate(-50%,-50%);pointer-events:auto}',
        // Left navigation, like Antigravity's Settings.
        '.nav{display:flex;flex-direction:column;gap:2px;padding:12px 8px;border-right:1px solid color-mix(in srgb,' + line + ' 55%,transparent);overflow-y:auto}',
        '.search{display:flex;align-items:center;gap:8px;height:32px;margin:0 0 10px;padding:0 12px;border-radius:9999px;border:1px solid ' + line + ';',
        '  background:color-mix(in srgb,var(--aw-fg,#fff) 4%,transparent);color:' + fg(55) + '}',
        '.search svg{width:14px;height:14px;flex:none}',
        '.search input{all:unset;flex:1;min-width:0;font-size:13px;color:var(--aw-fg,#f2f7ff)}',
        '.search input::placeholder{color:' + fg(45) + '}',
        '.nav h1{margin:4px 8px 2px;font-size:12px;font-weight:450;line-height:16px;color:' + fg(60) + '}',
        '.nav button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:4px 8px;border-radius:8px;font-size:14px;font-weight:350;line-height:20px;color:' + fg(80) + '}',
        '.nav button:hover{background:' + fg(5) + ';color:var(--aw-fg,#f2f7ff)}',
        '.nav button.on{background:' + fg(7) + ';color:var(--aw-fg,#f2f7ff)}',
        '.nav .foot{margin-top:auto;padding:8px;font-size:12px;line-height:16px;color:' + fg(45) + '}',
        // Content.
        '.main{position:relative;overflow-y:auto;padding:28px 56px 40px;scrollbar-width:thin;scrollbar-color:' + fg(18) + ' transparent}',
        '.nav{scrollbar-width:thin;scrollbar-color:' + fg(14) + ' transparent}',
        '.close{all:unset;cursor:pointer;position:absolute;top:18px;right:18px;width:32px;height:32px;border-radius:9999px;display:grid;place-items:center;color:' + fg(65) + '}',
        '.close:hover{background:' + fg(8) + ';color:var(--aw-fg,#f2f7ff)}',
        '.close svg{width:16px;height:16px}',
        'h2{margin:0;font-size:20px;font-weight:450;line-height:28px}',
        '.lede{margin:4px 0 0;font-size:14px;font-weight:350;line-height:20px;color:var(--aw-muted,#9ab0cf)}',
        'h3{margin:28px 0 10px;font-size:14px;font-weight:450;line-height:20px;letter-spacing:-.008em}',
        'h2+h3,.lede+h3{margin-top:24px}',
        '.group{border:1px solid ' + line + ';border-radius:16px;overflow:hidden}',
        '.row{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:56px;padding:10px 12px}',
        '.row+.row{border-top:1px solid ' + line + '}',
        '.txt{min-width:0}',
        '.t{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:350;line-height:20px}',
        '.d{margin-top:2px;font-size:12px;font-weight:350;line-height:16px;color:var(--aw-muted,#9ab0cf)}',
        '.kbd{font-size:11px;line-height:16px;padding:0 6px;border-radius:6px;color:' + fg(60) + ';box-shadow:inset 0 0 0 1px ' + fg(14) + '}',
        '.ctl{flex:none;display:flex;align-items:center;gap:10px}',
        // Switch.
        '.sw{all:unset;cursor:pointer;position:relative;width:44px;height:24px;border-radius:9999px;background:' + fg(22) + ';transition:background 160ms ease}',
        '.sw::after{content:"";position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform 200ms ' + ease + '}',
        '.sw[aria-checked=true]{background:var(--aw-accent,#ffd27a)}',
        '.sw[aria-checked=true]::after{transform:translateX(20px)}',
        '.sw:focus-visible,.seg button:focus-visible,.swatch:focus-visible{outline:2px solid var(--aw-accent,#ffd27a);outline-offset:2px}',
        // Segmented control.
        '.seg{display:flex;padding:2px;border-radius:9999px;background:color-mix(in srgb,#000 35%,var(--aw-panel,#0d1626));box-shadow:inset 0 1px 2px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.06)}',
        '.seg button{all:unset;cursor:pointer;height:26px;padding:0 10px;border-radius:9999px;display:grid;place-items:center;font-size:13px;color:var(--aw-muted,#9ab0cf);transition:color 140ms ease,background 140ms ease}',
        '.seg button:hover{color:var(--aw-fg,#f2f7ff)}',
        '.seg button.on{color:var(--aw-fg,#f2f7ff);background:color-mix(in srgb,var(--aw-fg,#fff) 12%,var(--aw-panel,#0d1626));',
        '  box-shadow:inset 0 1px 0 rgba(255,255,255,.11),0 0 0 .5px rgba(0,0,0,.65),0 1px 2px rgba(0,0,0,.28),0 3px 8px -2px rgba(0,0,0,.22)}',
        // Slider.
        '.rng{-webkit-appearance:none;appearance:none;width:160px;height:4px;border-radius:9999px;outline:none;cursor:pointer;',
        '  background:linear-gradient(90deg,var(--aw-accent,#ffd27a) var(--p,50%),' + fg(18) + ' var(--p,50%))}',
        '.rng::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4)}',
        '.val{min-width:44px;text-align:right;font-size:13px;color:var(--aw-muted,#9ab0cf);font-variant-numeric:tabular-nums}',
        // Colour.
        '.swatch{all:unset;cursor:pointer;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);transition:transform 120ms ease}',
        '.swatch:hover{transform:scale(1.08)}',
        '.swatch.on{box-shadow:0 0 0 2px var(--aw-panel,#0d1626),0 0 0 4px var(--aw-fg,#f2f7ff)}',
        '.custom{width:28px;height:20px;padding:0;border:0;border-radius:9999px;background:none;cursor:pointer}',
        '.custom::-webkit-color-swatch-wrapper{padding:0}.custom::-webkit-color-swatch{border:0;border-radius:9999px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}',
        '.empty{margin-top:24px;font-size:14px;color:var(--aw-muted,#9ab0cf)}',
        '.hero{display:grid;grid-template-columns:176px 1fr;gap:20px;align-items:center;margin-top:20px;padding:14px;border:1px solid ' + line + ';border-radius:16px}',
        '.hero h4{margin:0;font-size:14px;font-weight:450;line-height:20px}',
        '.hero p{margin:4px 0 0;font-size:12px;font-weight:350;line-height:17px;color:var(--aw-muted,#9ab0cf)}',
        '.act{all:unset;cursor:pointer;display:inline-block;margin-top:12px;height:28px;line-height:28px;padding:0 14px;border-radius:9999px;font-size:13px;font-weight:450;',
        '  color:var(--aw-panel,#0d1626);background:var(--aw-accent,#ffd27a);transition:filter 140ms ease}',
        '.act:hover{filter:brightness(1.08)}.act:disabled{cursor:default;color:var(--aw-muted,#9ab0cf);background:' + fg(8) + '}',
        '.act:focus-visible{outline:2px solid var(--aw-accent,#ffd27a);outline-offset:2px}',
        '.glass{position:relative;display:block;width:96px;height:60px;border-radius:7px;overflow:hidden;background:#141a26}',
        '.glass.big{width:176px;height:110px;border-radius:12px}',
        '.glass i{position:absolute;width:48%;height:76%;border-radius:50%;filter:blur(10px);opacity:.9;animation:glassDrift 8s ease-in-out infinite alternate}',
        '.glass i:nth-child(1){left:-6%;top:10%;background:#ff7a59}.glass i:nth-child(2){left:31%;top:-22%;background:#5ab0ff;animation-delay:-3s}',
        '.glass i:nth-child(3){left:58%;top:36%;background:#a37bff;animation-delay:-5s}',
        '.glass b{position:absolute;left:15%;right:8%;top:17%;bottom:-1px;border-radius:8px 8px 0 0;background:rgba(255,255,255,.07);',
        '  backdrop-filter:blur(8px) saturate(140%);-webkit-backdrop-filter:blur(8px) saturate(140%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 10px 0 rgba(255,255,255,.06)}',
        '@keyframes glassDrift{to{transform:translate(10%,8%) scale(1.12)}}',
        '@media (prefers-reduced-motion:reduce){.glass i{animation:none}}',
        '.page-h{margin:28px 0 0;font-size:12px;font-weight:450;line-height:16px;color:' + fg(55) + '}',
        // Your background upload & preview page.
        '.drop{margin-top:20px;padding:30px 24px;border:1.5px dashed ' + line + ';border-radius:16px;text-align:center;cursor:pointer;background:' + fg(3) + ';transition:border-color 140ms ease,background 140ms ease}',
        '.drop:hover,.drop.over{border-color:var(--aw-accent,#ffd27a);background:' + fg(6) + '}',
        '.drop h4{margin:0;font-size:14px;font-weight:500}',
        '.drop p{margin:6px 0 0;font-size:12px;color:var(--aw-muted,#9ab0cf)}',
        '.cb-prev{position:relative;margin-top:20px;border-radius:16px;overflow:hidden;border:1px solid ' + line + ';aspect-ratio:16/9;max-height:220px;width:100%;background:#0b0f16}',
        '.cb-prev img,.cb-prev video{width:100%;height:100%;object-fit:cover;display:block}',
        '.cb-scrim{position:absolute;inset:0;background:#000;pointer-events:none}',
        '.cb-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;font-size:12px;color:var(--aw-muted,#9ab0cf)}',
        '.cb-swatches{display:flex;align-items:center;gap:8px;margin-top:14px}',
        '.cb-sw{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}',
        '.cb-sw-lbl{font-size:12px;color:var(--aw-muted,#9ab0cf);margin-right:4px}',
        '.cb-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
        '.act.sec{color:var(--aw-fg,#f2f7ff);background:' + fg(8) + '}',
        '.act.sec:hover{background:' + fg(13) + ';filter:none}',
        '.act.danger{color:#ff8a8a;background:rgba(255,95,95,.12)}',
        '.act.danger:hover{background:rgba(255,95,95,.2);filter:none}',
        '.act.inline{margin-top:0;white-space:nowrap}',
        '.cb-err{margin-top:12px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,95,95,.45);background:rgba(255,95,95,.12);color:var(--aw-fg,#f2f7ff);font-size:12px}',
        '@media (prefers-reduced-motion:reduce){.dialog,.backdrop,.sw::after{transition:none}}'
      ].join(' ');
      const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
      const closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      powerShadow.innerHTML = '<style>' + css + '</style><div class="backdrop"></div>' +
        '<div class="dialog" role="dialog" aria-modal="true" aria-label="Wallpaper and Extras settings">' +
        '<nav class="nav"><label class="search">' + searchIcon + '<input type="search" placeholder="Search settings" aria-label="Search settings"></label>' +
        '<h1>Wallpapers &amp; Extras</h1><div class="pages"></div><div class="foot">Alt+Shift+S opens this window</div></nav>' +
        '<section class="main"><button class="close" aria-label="Close settings">' + closeIcon + '</button><div class="content"></div></section></div>';
      const pages = powerShadow.querySelector('.pages');
      for (const p of SET_PAGES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.page = p.id;
        b.textContent = p.title;
        b.addEventListener('click', () => { setPage = p.id; setQuery = ''; powerShadow.querySelector('.search input').value = ''; renderSettings(); if (p.id === 'updates') window.__agyWallpaperUpdates?.refresh?.(); });
        pages.appendChild(b);
      }
      powerShadow.querySelector('.search input').addEventListener('input', (e) => { setQuery = e.target.value.trim().toLowerCase(); renderSettings(); });
      powerShadow.querySelector('.backdrop').addEventListener('click', () => togglePowerMenu(false));
      powerShadow.querySelector('.close').addEventListener('click', () => togglePowerMenu(false));
      powerShadow.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); togglePowerMenu(false); } });
      document.body.appendChild(powerHost);
    }

    function settingControl(row) {
      const v = setGet(row.k);
      const wrap = document.createElement('div');
      wrap.className = 'ctl';
      if (row.type === 'switch') {
        const sw = document.createElement('button');
        sw.type = 'button'; sw.className = 'sw'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(!!v)); sw.setAttribute('aria-label', row.t);
        sw.addEventListener('click', () => { const next = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', String(next)); setPut(row.k, next); });
        wrap.appendChild(sw);
      } else if (row.type === 'seg') {
        const seg = document.createElement('div');
        seg.className = 'seg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', row.t);
        for (const [val, label] of row.opts) {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = label; b.setAttribute('role', 'radio');
          const on = val === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on));
          b.addEventListener('click', () => {
            for (const o of seg.children) { o.classList.toggle('on', o === b); o.setAttribute('aria-checked', String(o === b)); }
            setPut(row.k, val);
          });
          seg.appendChild(b);
        }
        wrap.appendChild(seg);
      } else if (row.type === 'range') {
        const r = document.createElement('input');
        r.type = 'range'; r.className = 'rng'; r.min = row.min; r.max = row.max; r.step = row.step; r.value = String(v); r.setAttribute('aria-label', row.t);
        const out = document.createElement('span');
        out.className = 'val';
        const paint = () => { out.textContent = row.fmt(Number(r.value)); r.style.setProperty('--p', ((r.value - row.min) / (row.max - row.min) * 100) + '%'); };
        paint();
        r.addEventListener('input', () => { paint(); setPut(row.k, Number(r.value), true); });
        r.addEventListener('change', () => setPut(row.k, Number(r.value), false));
        wrap.append(r, out);
      } else if (row.type === 'color') {
        const cur = String(v || '#8cd96c').toLowerCase();
        for (const [col, name] of ACRYLIC_SWATCHES) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'swatch' + (col === cur ? ' on' : ''); b.style.background = col; b.title = name; b.setAttribute('aria-label', name);
          b.addEventListener('click', () => { setPut(row.k, col); renderSettings(); });
          wrap.appendChild(b);
        }
        const c = document.createElement('input');
        c.type = 'color'; c.className = 'custom'; c.value = cur; c.title = 'Custom colour'; c.setAttribute('aria-label', 'Custom colour');
        let raf = 0;
        c.addEventListener('input', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; setPut(row.k, c.value, true); }); });
        c.addEventListener('change', () => { cancelAnimationFrame(raf); raf = 0; setPut(row.k, c.value, false); renderSettings(); });
        wrap.appendChild(c);
      }
      return wrap;
    }

    // What Acrylic Glass is, shown before its tint setting, with a one-click way to try it.
    function acrylicHero() {
      const isWindows = /Win/i.test(navigator.platform || navigator.userAgent || '');
      const active = setGet('w.theme') === 'acrylic';
      const box = document.createElement('div');
      box.className = 'hero';
      box.innerHTML = '<span class="glass big" aria-hidden="true"><i></i><i></i><i></i><b></b></span><div><h4>A see-through Antigravity</h4>' +
        '<p>The Acrylic Glass theme makes the Antigravity window transparent, so your desktop and other windows show behind it, softly blurred and tinted with the colour below.' +
        (isWindows ? ' It needs Windows 11; on older versions the window stays solid.' : ' It is only available on Windows 11.') + '</p></div>';
      if (isWindows) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'act'; b.textContent = active ? 'In use' : 'Use Acrylic Glass'; b.disabled = active;
        b.addEventListener('click', () => { setPut('w.theme', 'acrylic'); renderSettings(); });
        box.lastElementChild.appendChild(b);
      }
      return box;
    }

    let customBgErr = '', customBgBusy = false, customBgUnsub = null;
    function fmtBytes(n) {
      if (!Number.isFinite(n) || n <= 0) return '';
      return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
    }
    function renderCustomBgSection(content) {
      const api = window.__agyCustomBg;
      if (!api) {
        const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Custom background module is not loaded yet.'; content.appendChild(e);
        return;
      }
      if (!customBgUnsub) {
        customBgUnsub = api.subscribe(() => { if (powerOpen && setPage === 'custom') renderSettings(); });
      }
      const st = api.get();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm';
      input.style.display = 'none';
      const handleFile = async (file) => {
        if (!file || customBgBusy) return;
        customBgErr = ''; customBgBusy = true; renderSettings();
        try { await api.upload(file); } catch (err) { customBgErr = err?.message || 'Could not save background'; }
        finally { customBgBusy = false; syncPowerMenuTheme(); renderSettings(); }
      };
      input.addEventListener('change', () => { if (input.files?.[0]) handleFile(input.files[0]); input.value = ''; });
      content.appendChild(input);

      if (!st.hasMedia) {
        const drop = document.createElement('div');
        drop.className = 'drop';
        drop.tabIndex = 0;
        drop.setAttribute('role', 'button');
        drop.setAttribute('aria-label', 'Choose or drop an image or video');
        drop.innerHTML = '<h4>' + (customBgBusy ? 'Saving background…' : 'Drop an image or video here, or click to browse') + '</h4>' +
          '<p>PNG, JPEG, WebP or GIF up to 30 MB · MP4 or WebM up to 200 MB</p>';
        drop.addEventListener('click', () => { if (!customBgBusy) input.click(); });
        drop.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !customBgBusy) { e.preventDefault(); input.click(); } });
        drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
        drop.addEventListener('dragleave', () => drop.classList.remove('over'));
        drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer?.files?.[0]; if (f) handleFile(f); });
        content.appendChild(drop);
        if (customBgErr) { const er = document.createElement('div'); er.className = 'cb-err'; er.textContent = customBgErr; content.appendChild(er); }
        return;
      }

      const prev = document.createElement('div');
      prev.className = 'cb-prev';
      if (st.meta?.kind === 'video') {
        const v = document.createElement('video');
        v.src = st.url; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
        prev.appendChild(v);
      } else {
        const img = document.createElement('img');
        img.src = st.url; img.alt = st.meta?.name || 'Custom background preview';
        prev.appendChild(img);
      }
      const scrim = document.createElement('div');
      scrim.className = 'cb-scrim';
      scrim.style.opacity = st.mode === 'picture' ? String((st.dim || 0) / 100) : '0';
      prev.appendChild(scrim);
      content.appendChild(prev);

      const metaRow = document.createElement('div');
      metaRow.className = 'cb-meta';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = (st.meta?.name || 'Uploaded background') + (st.meta?.size ? ' · ' + fmtBytes(st.meta.size) : '');
      const kindSpan = document.createElement('span');
      kindSpan.textContent = (st.theme?.light ? 'Light palette' : 'Dark palette') + ' · ' + (st.mode === 'picture' ? 'Picture' : 'ASCII');
      metaRow.append(nameSpan, kindSpan);
      content.appendChild(metaRow);

      if (Array.isArray(st.palette) && st.palette.length) {
        const swRow = document.createElement('div');
        swRow.className = 'cb-swatches';
        const lbl = document.createElement('span'); lbl.className = 'cb-sw-lbl'; lbl.textContent = 'Extracted colours';
        swRow.appendChild(lbl);
        for (const col of st.palette) {
          const s = document.createElement('span'); s.className = 'cb-sw'; s.style.background = col; s.title = col;
          swRow.appendChild(s);
        }
        if (st.theme?.accent) {
          const a = document.createElement('span'); a.className = 'cb-sw'; a.style.background = st.theme.accent; a.title = 'Accent: ' + st.theme.accent;
          swRow.appendChild(a);
        }
        content.appendChild(swRow);
      }

      const h3 = document.createElement('h3'); h3.textContent = 'Display'; content.appendChild(h3);
      const grp = document.createElement('div'); grp.className = 'group';

      // Style row: ASCII / Picture
      const modeRow = document.createElement('div'); modeRow.className = 'row';
      modeRow.innerHTML = '<div class="txt"><div class="t">Style</div><div class="d">Render your upload as coloured ASCII characters or show it as a plain picture behind Antigravity.</div></div>';
      const modeCtl = document.createElement('div'); modeCtl.className = 'ctl';
      const seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', 'Background style');
      for (const [val, label] of [['ascii', 'ASCII'], ['picture', 'Picture']]) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('role', 'radio');
        const on = st.mode === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on));
        b.addEventListener('click', () => { api.setMode(val); });
        seg.appendChild(b);
      }
      modeCtl.appendChild(seg); modeRow.appendChild(modeCtl); grp.appendChild(modeRow);

      // Dim slider row (for Picture mode)
      const dimRow = document.createElement('div'); dimRow.className = 'row';
      dimRow.innerHTML = '<div class="txt"><div class="t">Dim</div><div class="d">Darken the picture slightly so text stays easy to read.</div></div>';
      const dimCtl = document.createElement('div'); dimCtl.className = 'ctl';
      const rng = document.createElement('input'); rng.type = 'range'; rng.className = 'rng'; rng.min = '0'; rng.max = '80'; rng.step = '1'; rng.value = String(st.dim || 0); rng.setAttribute('aria-label', 'Dim picture');
      const valOut = document.createElement('span'); valOut.className = 'val';
      const paintDim = () => {
        const v = Number(rng.value);
        valOut.textContent = v + '%';
        rng.style.setProperty('--p', (v / 80 * 100) + '%');
        if (st.mode === 'picture') scrim.style.opacity = String(v / 100);
      };
      paintDim();
      rng.addEventListener('input', () => { paintDim(); api.setDim(Number(rng.value), true); });
      rng.addEventListener('change', () => api.setDim(Number(rng.value), false));
      dimCtl.append(rng, valOut); dimRow.appendChild(dimCtl); grp.appendChild(dimRow);
      content.appendChild(grp);

      const acts = document.createElement('div'); acts.className = 'cb-actions';
      if (!st.active) {
        const useBtn = document.createElement('button'); useBtn.type = 'button'; useBtn.className = 'act'; useBtn.textContent = 'Use as background';
        useBtn.addEventListener('click', () => { api.use(); syncPowerMenuTheme(); renderSettings(); });
        acts.appendChild(useBtn);
      }
      const repBtn = document.createElement('button'); repBtn.type = 'button'; repBtn.className = 'act sec'; repBtn.textContent = customBgBusy ? 'Replacing…' : 'Replace'; repBtn.disabled = customBgBusy;
      repBtn.addEventListener('click', () => input.click());
      const remBtn = document.createElement('button'); remBtn.type = 'button'; remBtn.className = 'act danger'; remBtn.textContent = 'Remove'; remBtn.disabled = customBgBusy;
      remBtn.addEventListener('click', async () => { customBgErr = ''; await api.remove(); syncPowerMenuTheme(); renderSettings(); });
      acts.append(repBtn, remBtn);
      content.appendChild(acts);
      if (customBgErr) { const er = document.createElement('div'); er.className = 'cb-err'; er.textContent = customBgErr; content.appendChild(er); }
    }

    let updatesUnsub = null;
    function renderUpdatesSection(content) {
      const api = window.__agyWallpaperUpdates;
      if (!api || (typeof api.available === 'function' && !api.available())) return;
      if (!updatesUnsub) {
        updatesUnsub = api.subscribe(() => { if (powerOpen && setPage === 'updates') renderSettings(); });
      }
      const st = api.get() || { state: 'idle', version: '', notes: '', currentVersion: '' };
      const cur = st.currentVersion && st.currentVersion !== '0.0.0' ? 'v' + st.currentVersion : '';
      const busy = st.state === 'checking' || st.state === 'applying';
      const box = document.createElement('div'); box.className = 'group'; box.style.marginTop = '20px';
      const row = document.createElement('div'); row.className = 'row';
      const txt = document.createElement('div'); txt.className = 'txt';
      const title = document.createElement('div'); title.className = 't';
      title.textContent = cur ? `ASCII Wallpapers ${cur}` : 'Mod updates';
      const desc = document.createElement('div'); desc.className = 'd';
      if (st.state === 'checking') desc.textContent = 'Checking for updates…';
      else if (st.state === 'applying') desc.textContent = 'Applying update and restarting Antigravity…';
      else if (st.state === 'ready') desc.textContent = (st.version ? `v${st.version} is ready to install.` : 'An update is ready to install.') + (st.notes ? ' ' + st.notes : '');
      else if (st.state === 'up-to-date') desc.textContent = cur ? `You are up to date (${cur}).` : 'You are up to date.';
      else if (st.state === 'error') desc.textContent = 'Could not check for updates. Check your connection and try again.';
      else desc.textContent = 'Check GitHub for a newer release of the mod.';
      txt.append(title, desc);
      const ctl = document.createElement('div'); ctl.className = 'ctl';
      const chkBtn = document.createElement('button');
      chkBtn.type = 'button'; chkBtn.className = 'act sec inline check-updates-btn';
      chkBtn.textContent = st.state === 'checking' ? 'Checking…' : 'Check for updates';
      chkBtn.disabled = busy;
      chkBtn.addEventListener('click', () => { api.check?.(); });
      ctl.appendChild(chkBtn);
      if (st.state === 'ready' || st.state === 'applying') {
        const updBtn = document.createElement('button');
        updBtn.type = 'button'; updBtn.className = 'act inline apply-updates-btn';
        updBtn.textContent = st.state === 'applying' ? 'Updating…' : 'Update & Restart';
        updBtn.disabled = st.state === 'applying';
        updBtn.addEventListener('click', () => { api.apply?.(); });
        ctl.appendChild(updBtn);
      }
      row.append(txt, ctl);
      box.appendChild(row);
      content.appendChild(box);
    }

    function settingRow(row) {
      const el = document.createElement('div');
      el.className = 'row';
      const txt = document.createElement('div');
      txt.className = 'txt';
      const t = document.createElement('div');
      t.className = 't';
      t.textContent = row.t;
      if (row.kbd) { const k = document.createElement('span'); k.className = 'kbd'; k.textContent = row.kbd; t.appendChild(k); }
      const d = document.createElement('div');
      d.className = 'd';
      d.textContent = row.d;
      txt.append(t, d);
      el.append(txt, settingControl(row));
      return el;
    }

    function renderSettings() {
      if (!powerShadow) return;
      const content = powerShadow.querySelector('.content');
      const main = powerShadow.querySelector('.main');
      const keepScroll = main.scrollTop;
      content.textContent = '';
      for (const b of powerShadow.querySelectorAll('.pages button')) b.classList.toggle('on', !setQuery && b.dataset.page === setPage);
      const available = (row) => setGet(row.k) !== undefined;
      const matches = (row, page) => !setQuery || (row.t + ' ' + row.d + ' ' + page.title + ' ' + (row.kbd || '')).toLowerCase().includes(setQuery);
      const addGroup = (g, rows) => {
        const h = document.createElement('h3'); h.textContent = g.title; content.appendChild(h);
        const box = document.createElement('div'); box.className = 'group';
        for (const r of rows) box.appendChild(settingRow(r));
        content.appendChild(box);
      };
      if (setQuery) {
        const h = document.createElement('h2'); h.textContent = 'Search results'; content.appendChild(h);
        let any = false;
        for (const p of SET_PAGES) {
          let pageShown = false;
          for (const g of p.groups) {
            const rows = g.rows.filter((r) => available(r) && matches(r, p));
            if (!rows.length) continue;
            if (!pageShown) { const ph = document.createElement('div'); ph.className = 'page-h'; ph.textContent = p.title; content.appendChild(ph); pageShown = true; }
            addGroup(g, rows); any = true;
          }
        }
        if (!any) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'No settings match “' + setQuery + '”.'; content.appendChild(e); }
        return;
      }
      const page = SET_PAGES.find((p) => p.id === setPage) || SET_PAGES[0];
      const h = document.createElement('h2'); h.textContent = page.title;
      const lede = document.createElement('p'); lede.className = 'lede'; lede.textContent = page.desc;
      content.append(h, lede);
      if (page.intro === 'acrylic') content.appendChild(acrylicHero());
      if (page.intro === 'custom') renderCustomBgSection(content);
      if (page.intro === 'updates') renderUpdatesSection(content);
      for (const g of page.groups) {
        const rows = g.rows.filter(available);
        if (rows.length) addGroup(g, rows);
      }
      main.scrollTop = keepScroll;
    }

    // Kept for callers elsewhere in this module (shortcuts refresh the window when it is open).
    function renderPowerMenuValues() { if (powerOpen) renderSettings(); }

    function togglePowerMenu(force, page) {
      ensurePowerMenu();
      syncPowerMenuTheme();
      powerOpen = typeof force === 'boolean' ? force : !powerOpen;
      if (powerOpen) {
        if (page && SET_PAGES.some((p) => p.id === page)) setPage = page;
        setQuery = '';
        const input = powerShadow.querySelector('.search input');
        input.value = '';
        powerShadow.querySelector('.main').scrollTop = 0;
        renderSettings();
        if (setPage === 'updates') window.__agyWallpaperUpdates?.refresh?.();
        setTimeout(() => { try { input.focus({ preventScroll: true }); } catch {} }, 30);
      }
      powerShadow.querySelector('.backdrop')?.classList.toggle('open', powerOpen);
      powerShadow.querySelector('.dialog')?.classList.toggle('open', powerOpen);
    }
    window.__agySettings = { open: (page) => togglePowerMenu(true, page), close: () => togglePowerMenu(false), refresh: () => renderPowerMenuValues() };

    // First-run hint, drawn in the wallpaper's own language: the shortcut lights up as a matrix of tiny tiles in the
    // bottom-right corner, holds while a slow light sweep passes over it, then dissolves. No card, no chrome.
    function showFirstRunToast() {
      if (welcomeSeen) return;
      let waited = 0;
      const ready = () => {
        if (!document.body || welcomeSeen) return;
        if (!window.__agyActiveTheme && waited < 8000) { waited += 300; setTimeout(ready, 300); return; }
        show();
      };
      extrasLoaded.then(() => { if (!welcomeSeen) setTimeout(ready, 900); });
      function show() {
        if (welcomeSeen) return;
        // 5x7 bitmaps for the few characters the hint needs.
        const FONT = {
          A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
          L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
          T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
          S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
          H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
          I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
          F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
          '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
          ' ': ['00', '00', '00', '00', '00', '00', '00']
        };
        const TEXT = 'ALT + SHIFT + S';
        // Lay the message out on a cell grid with one empty column between characters.
        const lit = [];
        let col = 0;
        for (const ch of TEXT) {
          const g = FONT[ch];
          for (let y = 0; y < 7; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === '1') lit.push({ x: col + x, y });
          col += g[0].length + 1;
        }
        const COLS = col - 1, ROWS = 7, CELL = 4, DOT = 3;
        const W = COLS * CELL, H = ROWS * CELL;
        const theme = () => window.__agyActiveTheme || {};
        const t = theme();
        const host = document.createElement('div');
        host.id = 'agy-extras-toast-host';
        Object.assign(host.style, { position: 'fixed', right: '0', bottom: '0', zIndex: '2147482999', pointerEvents: 'none' });
        for (const k of ['panel', 'fg', 'muted', 'accent']) if (t[k]) host.style.setProperty('--aw-' + k, t[k]);
        try { host.style.setProperty('--aw-font', getComputedStyle(document.querySelector('.agy-shell') || document.body).fontFamily); } catch {}
        const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const sh = host.attachShadow({ mode: 'open' });
        sh.innerHTML = '<style>' + [
          ':host{all:initial;font-family:var(--aw-font,"Google Sans Flex","Google Sans",system-ui,sans-serif)}',
          // A soft falloff into the corner keeps the tiles legible over any scene.
          '.wrap{position:relative;padding:40px 28px 30px 110px;opacity:0;transition:opacity 500ms ease;',
          // Centred on the hint and fully transparent before every edge, so it never leaves a hard band wherever the hint sits.
          '  background:radial-gradient(closest-side at 62% 58%,color-mix(in srgb,var(--aw-panel,#0d0f14) 70%,transparent) 0%,',
          '  color-mix(in srgb,var(--aw-panel,#0d0f14) 40%,transparent) 55%,transparent 100%)}',
          '.wrap.on{opacity:1}',
          '.wrap.off{opacity:0;transition:opacity 700ms ease 250ms}',
          'canvas{display:block;margin-left:auto;pointer-events:auto;cursor:pointer}',
          '.cap{display:flex;align-items:center;justify-content:flex-end;gap:14px;margin-top:10px;font-size:12px;line-height:16px;',
          '  color:var(--aw-muted,#9aa4b2);pointer-events:auto;opacity:0;transform:translateY(3px);transition:opacity 400ms ease 450ms,transform 500ms cubic-bezier(.16,1,.3,1) 450ms}',
          '.wrap.on .cap{opacity:1;transform:none}',
          '.wrap.off .cap{opacity:0;transition:opacity 200ms ease}',
          'button{all:unset;cursor:pointer;font-size:12px;line-height:16px;transition:color 140ms ease}',
          '.open{color:var(--aw-accent,var(--aw-fg,#ecebf2));font-weight:500}',
          '.open:hover{color:var(--aw-fg,#f2f6fa)}',
          '.x{color:color-mix(in srgb,var(--aw-fg,#f2f6fa) 40%,transparent)}',
          '.x:hover{color:var(--aw-fg,#f2f6fa)}',
          'button:focus-visible{outline:2px solid var(--aw-accent,currentColor);outline-offset:3px;border-radius:4px}'
        ].join(' ') + '</style>' +
          '<div class="wrap"><canvas role="img" aria-label="Alt + Shift + S opens every setting"></canvas>' +
          '<div class="cap"><span>Opens every setting</span><button class="open">Open</button><button class="x" aria-label="Dismiss">Dismiss</button></div></div>';
        const wrap = sh.querySelector('.wrap'), canvas = sh.querySelector('canvas'), ctx = canvas.getContext('2d');
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        ctx.scale(dpr, dpr);
        let accent = '', fgc = '';
        const syncColors = () => {
          const th = theme();
          const nextFg = th.fg || '#ecebf2', nextAccent = th.accent || nextFg;
          if (nextAccent === accent && nextFg === fgc) return;
          accent = nextAccent; fgc = nextFg;
          for (const k of ['panel', 'fg', 'muted', 'accent']) if (th[k]) host.style.setProperty('--aw-' + k, th[k]);
        };
        syncColors();
        // Sit in the bottom-right corner, but above the composer whenever the composer reaches into that corner.
        const place = () => {
          const card = document.querySelector('.surface-composer-card') || document.querySelector('.surface-composer');
          const r = card?.getBoundingClientRect?.();
          const hintLeft = window.innerWidth - (W + 56);
          const clash = r && r.width > 0 && r.right > hintLeft && r.bottom > window.innerHeight - 90;
          host.style.bottom = clash ? Math.max(0, Math.round(window.innerHeight - r.top + 2)) + 'px' : '0px';
        };
        // Each tile appears at its own moment, with a short flicker before it settles.
        for (const c of lit) { c.at = reduce ? 0 : 120 + Math.random() * 620 + c.x * 9; c.out = Math.random() * 420; }
        const HOLD = 9000;
        let t0 = 0, phase = 'in', outAt = 0, paused = false, hideTimer = 0, raf = 0, last = 0;
        const draw = (now) => {
          raf = 0;
          if (!t0) t0 = now;
          if (now - last < 32 && phase !== 'gone') { raf = requestAnimationFrame(draw); return; }
          last = now;
          syncColors();
          const el = now - t0;
          ctx.clearRect(0, 0, W, H);
          // The unlit grid, barely there, so the message reads as part of a larger matrix.
          ctx.globalAlpha = 0.07;
          ctx.fillStyle = fgc;
          for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) ctx.fillRect(x * CELL, y * CELL, DOT, DOT);
          // A light sweep that travels across the lit tiles every few seconds while the hint is held.
          const sweep = phase === 'hold' && !reduce ? ((el % 2800) / 2800) * (COLS + 16) - 8 : -99;
          let done = true;
          for (const c of lit) {
            let a;
            if (phase === 'out') {
              const k = (now - outAt - c.out) / 260;
              a = k <= 0 ? 1 : Math.max(0, 1 - k);
              if (a > 0) done = false;
            } else {
              const k = el - c.at;
              if (k < 0) { a = 0; done = false; }
              else if (k < 160 && !reduce) { a = Math.random() < 0.5 ? 0.25 : 0.9; done = false; }
              else a = 1;
            }
            if (a <= 0) continue;
            const glow = Math.max(0, 1 - Math.abs(c.x - sweep) / 4);
            ctx.globalAlpha = a * (0.82 + 0.18 * glow);
            ctx.fillStyle = glow > 0.5 ? fgc : accent;
            ctx.fillRect(c.x * CELL, c.y * CELL, DOT, DOT);
          }
          ctx.globalAlpha = 1;
          if (phase === 'in' && done) { phase = 'hold'; }
          if (phase === 'out' && done) { phase = 'gone'; window.removeEventListener('resize', place); host.remove(); return; }
          if (phase !== 'hold' || !reduce) raf = requestAnimationFrame(draw);
        };
        const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
        const dismiss = (openSettings) => {
          if (phase === 'out' || phase === 'gone') return;
          saveWelcomeSeen();
          clearTimeout(hideTimer);
          phase = 'out'; outAt = performance.now();
          wrap.classList.add('off');
          start();
          if (openSettings) togglePowerMenu(true, 'wallpaper');
        };
        const arm = () => { clearTimeout(hideTimer); hideTimer = setTimeout(() => { if (!paused) dismiss(false); }, HOLD); };
        wrap.addEventListener('pointerenter', () => { paused = true; clearTimeout(hideTimer); });
        wrap.addEventListener('pointerleave', () => { paused = false; arm(); });
        canvas.addEventListener('click', () => dismiss(true));
        sh.querySelector('.open').addEventListener('click', () => dismiss(true));
        sh.querySelector('.x').addEventListener('click', () => dismiss(false));
        document.body.appendChild(host);
        place();
        window.addEventListener('resize', place);
        requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('on')));
        start();
        arm();
      }
    }

    function initExtras() {
      if (!document.body) return;
      applyPowerPrefs();
      syncThemeExtras();
      showFirstRunToast();
      const themeObs = new MutationObserver(() => {
        syncThemeExtras();
        if (isMainSidebarVisible()) {
          readDomConversations();
          if (drawerOpen) closeDrawer(true);
        }
      });
      themeObs.observe(document.body, { attributes: true, attributeFilter: ['data-aw-theme', 'data-aw-mode'] });
      setTimeout(() => {
        if (isMainSidebarVisible()) readDomConversations();
      }, 1500);

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && powerOpen) {
          togglePowerMenu(false);
          return;
        }
        if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey) {
          if (e.code === 'KeyS') {
            e.preventDefault();
            togglePowerMenu();
          } else if (e.code === 'KeyW') {
            e.preventDefault();
            const order = ['normal', 'wide', 'full'];
            const idx = order.indexOf(powerPrefs.chatWidth || 'normal');
            powerPrefs.chatWidth = order[(idx + 1) % order.length];
            savePowerPrefs();
            applyPowerPrefs();
            renderPowerMenuValues();
          }
        }
      }, true);

      window.addEventListener('pointermove', (e) => {
        if (!powerPrefs.hoverDrawer) {
          if (drawerOpen) closeDrawer(true);
          return;
        }
        if (!drawerOpen && (e.clientX > 10 || e.clientY <= 42 || e.clientY >= window.innerHeight - 24)) return;
        if (isMainSidebarVisible()) {
          if (drawerOpen) closeDrawer(true);
          return;
        }
        if (e.clientX <= 10 && e.clientY > 42 && e.clientY < window.innerHeight - 24) {
          if (!drawerOpen) openDrawer(e.clientY);
          else rdCancelClose();
        } else if (drawerOpen) {
          if (isPointerNearRadial(e.clientX, e.clientY)) rdCancelClose();
          else scheduleCloseDrawer();
        }
      }, { passive: true });

      window.addEventListener('blur', () => {
        windowIsFocused = false;
        updateUnfocusedAcrylicBg();
        if (drawerOpen) closeDrawer(true);
      });
      window.addEventListener('focus', () => {
        windowIsFocused = true;
        updateUnfocusedAcrylicBg();
      });
    }

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initExtras, { once: true });
      else initExtras();
    }
  } catch {}
})();
// ===== End Antigravity Extras =====
