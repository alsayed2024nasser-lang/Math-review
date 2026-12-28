(() => {
  'use strict';

  const CONFIG = {
    storageKey: 'nasser_unified_code_auth_v1',
    ttlHours: 24,
    // ضع هنا رابط Apps Script أو Supabase Function للتحقق الفعلي
    verifyEndpoint: '',
    // أكواد مؤقتة للاختبار السريع فقط إذا لم تضبط verifyEndpoint
    fallbackCodes: [],
    // حاويات البوابة/المودال المحتملة لإخفاؤها عند النجاح
    gateSelectors: [
      '#accessGate',
      '#codeGate',
      '#unifiedCodeModal',
      '.access-gate',
      '.code-gate',
      '[data-unified-gate]'
    ],
    inputSelectors: [
      '#unifiedCodeInput',
      'input[name*="code" i]',
      'input[id*="code" i]',
      'input[placeholder*="كود" i]'
    ],
    submitSelectors: [
      '#verifyUnifiedCodeBtn',
      'button[id*="code" i]',
      'button[data-action*="code" i]'
    ]
  };

  const normalize = (v) => String(v || '').trim().toUpperCase().replace(/\s+/g, '');

  function readSession() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.expiresAt || Date.now() > data.expiresAt) {
        localStorage.removeItem(CONFIG.storageKey);
        return null;
      }
      return data;
    } catch (_) {
      return null;
    }
  }

  function writeSession(code) {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify({
        code,
        verifiedAt: Date.now(),
        expiresAt: Date.now() + CONFIG.ttlHours * 3600 * 1000
      }));
    } catch (_) {}
  }

  function unlockUi(code) {
    document.documentElement.dataset.unifiedUnlocked = '1';
    document.body && (document.body.dataset.unifiedUnlocked = '1');

    CONFIG.gateSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.style.display = 'none';
        el.setAttribute('aria-hidden', 'true');
      });
    });

    window.dispatchEvent(new CustomEvent('nasser:unified-code-verified', { detail: { code } }));
  }

  async function verifyCode(rawCode) {
    const code = normalize(rawCode);
    if (!code) return { ok: false, message: 'أدخل الكود الموحد أولاً.' };

    try {
      if (CONFIG.verifyEndpoint) {
        const res = await fetch(CONFIG.verifyEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        });
        if (!res.ok) throw new Error('HTTP_' + res.status);
        const json = await res.json();
        const ok = Boolean(json && (json.valid === true || json.ok === true || json.allowed === true));
        if (ok) {
          writeSession(code);
          unlockUi(code);
          return { ok: true, message: 'تم تفعيل الكود الموحد بنجاح.' };
        }
        return { ok: false, message: 'الكود الموحد غير صحيح أو منتهي.' };
      }

      if (CONFIG.fallbackCodes.map(normalize).includes(code)) {
        writeSession(code);
        unlockUi(code);
        return { ok: true, message: 'تم تفعيل الكود الموحد بنجاح.' };
      }

      return { ok: false, message: 'لم يتم ربط مصدر التحقق (verifyEndpoint) بعد.' };
    } catch (_) {
      return { ok: false, message: 'تعذّر الاتصال بخادم التحقق، جرّب مرة أخرى.' };
    }
  }

  const firstEl = (list) => {
    for (const s of list) {
      const el = document.querySelector(s);
      if (el) return el;
    }
    return null;
  };

  function setStatus(msg, isErr) {
    const input = firstEl(CONFIG.inputSelectors);
    if (!input || !input.parentElement) return;
    let box = document.getElementById('unifiedCodeGateStatus');
    if (!box) {
      box = document.createElement('div');
      box.id = 'unifiedCodeGateStatus';
      box.style.cssText = 'margin-top:8px;font-size:13px;font-weight:700;';
      input.parentElement.appendChild(box);
    }
    box.textContent = msg;
    box.style.color = isErr ? '#b91c1c' : '#15803d';
  }

  function bind() {
    const existing = readSession();
    if (existing && existing.code) unlockUi(existing.code);

    const input = firstEl(CONFIG.inputSelectors);
    const btn = firstEl(CONFIG.submitSelectors);
    if (!input || !btn || btn.dataset.unifiedBound === '1') return;

    btn.dataset.unifiedBound = '1';
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      const prevText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'جاري التحقق...';

      const res = await verifyCode(input.value);
      setStatus(res.message, !res.ok);

      btn.disabled = false;
      btn.textContent = prevText;
    }, true);
  }

  window.NasserUnifiedCodeGate = {
    verify: verifyCode,
    unlock: unlockUi,
    getSession: readSession,
    clearSession: () => {
      try { localStorage.removeItem(CONFIG.storageKey); } catch (_) {}
    },
    configure: (cfg) => {
      Object.assign(CONFIG, cfg || {});
      bind();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
