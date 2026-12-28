(() => {
  'use strict';

  const CONFIG = {
    storageKey: 'nasser_unified_code_auth_v1',
    codesStorageKey: 'nasser_unified_codes_list_v1',
    ttlHours: 24,
    verifyEndpoint: '',
    fallbackCodes: [],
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
      '[data-unified-gate] button[type="submit"]',
      '[data-unified-gate] button[id*="code" i]',
      '#accessGate button',
      '#codeGate button'
    ],
    excludeSelector: '.codes-toolbar, .codes-panel, [data-codes-manager]'
  };

  const normalize = (v) => String(v || '').trim().toUpperCase().replace(/\s+/g, '');

  function readCodesList() {
    try {
      const raw = localStorage.getItem(CONFIG.codesStorageKey);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function writeCodesList(list) {
    try {
      localStorage.setItem(CONFIG.codesStorageKey, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('nasser:unified-codes-updated', { detail: { codes: list } }));
    } catch (_) {}
  }

  function isCodeActiveInList(code) {
    const clean = normalize(code);
    const list = readCodesList();
    if (!list.length) return true; // إذا لم تُضبط قائمة محلية بعد
    const found = list.find((item) => normalize(item.code) === clean);
    return found ? found.active !== false : false;
  }

  function readSession() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.expiresAt || Date.now() > data.expiresAt) {
        localStorage.removeItem(CONFIG.storageKey);
        return null;
      }
      if (data.code && !isCodeActiveInList(data.code)) {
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
        code: normalize(code),
        verifiedAt: Date.now(),
        expiresAt: Date.now() + CONFIG.ttlHours * 3600 * 1000
      }));
    } catch (_) {}
  }

  function unlockUi(code) {
    document.documentElement.dataset.unifiedUnlocked = '1';
    if (document.body) document.body.dataset.unifiedUnlocked = '1';

    CONFIG.gateSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.style.display = 'none';
        el.setAttribute('aria-hidden', 'true');
      });
    });

    window.dispatchEvent(new CustomEvent('nasser:unified-code-verified', { detail: { code: normalize(code) } }));
  }

  function lockUi(reason = 'LOCKED') {
    document.documentElement.dataset.unifiedUnlocked = '0';
    if (document.body) document.body.dataset.unifiedUnlocked = '0';
    try { localStorage.removeItem(CONFIG.storageKey); } catch (_) {}

    CONFIG.gateSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.style.display = '';
        el.removeAttribute('aria-hidden');
      });
    });

    window.dispatchEvent(new CustomEvent('nasser:unified-code-locked', { detail: { reason } }));
  }

  async function verifyCode(rawCode) {
    const code = normalize(rawCode);
    if (!code) return { ok: false, message: 'أدخل الكود الموحد أولاً.' };

    const localList = readCodesList();
    if (localList.length) {
      const match = localList.find((item) => normalize(item.code) === code && item.active !== false);
      if (match) {
        writeSession(code);
        unlockUi(code);
        return { ok: true, message: 'تم تفعيل الكود الموحد بنجاح.' };
      }
    }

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

      const fallback = (CONFIG.fallbackCodes || []).map(normalize);
      if (fallback.includes(code)) {
        writeSession(code);
        unlockUi(code);
        return { ok: true, message: 'تم تفعيل الكود الموحد بنجاح.' };
      }

      return { ok: false, message: 'الكود غير موجود أو لم يُضبط مصدر التحقق بعد.' };
    } catch (_) {
      return { ok: false, message: 'تعذّر الاتصال بخادم التحقق، جرّب مرة أخرى.' };
    }
  }

  const firstEl = (list) => {
    for (const s of list) {
      const el = document.querySelector(s);
      if (el && (!CONFIG.excludeSelector || !el.closest(CONFIG.excludeSelector))) {
        return el;
      }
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
    if (existing && existing.code) {
      unlockUi(existing.code);
    } else {
      lockUi('NO_SESSION');
    }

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

  // واجهة إدارة الأكواد الموحدة (إضافة / تعديل / حذف / مزامنة الجلسة)
  const CodesManager = {
    list: readCodesList,
    add({ code, grade = '', note = '', active = true }) {
      const clean = normalize(code);
      if (!clean) return { ok: false, message: 'أدخل الكود أولاً.' };
      const list = readCodesList();
      if (list.some((c) => normalize(c.code) === clean)) {
        return { ok: false, message: 'الكود موجود بالفعل.' };
      }
      list.push({ code: clean, grade: String(grade).trim(), note: String(note).trim(), active: active !== false });
      writeCodesList(list);
      return { ok: true, message: `تمت إضافة ${clean}.` };
    },
    update(originalCode, { code, grade, note, active }) {
      const target = normalize(originalCode);
      const nextCode = normalize(code || originalCode);
      const list = readCodesList();
      const idx = list.findIndex((c) => normalize(c.code) === target);
      if (idx === -1) return { ok: false, message: 'الكود غير موجود.' };
      if (list.some((c, i) => i !== idx && normalize(c.code) === nextCode)) {
        return { ok: false, message: 'الكود الجديد مكرر.' };
      }
      const prev = list[idx];
      list[idx] = {
        code: nextCode,
        grade: grade !== undefined ? String(grade).trim() : prev.grade,
        note: note !== undefined ? String(note).trim() : prev.note,
        active: active !== undefined ? Boolean(active) : prev.active
      };
      writeCodesList(list);

      const session = readSession();
      if (session && normalize(session.code) === target) {
        if (list[idx].active === false) lockUi('CODE_DISABLED');
        else writeSession(nextCode);
      }
      return { ok: true, message: `تم تحديث ${nextCode}.` };
    },
    remove(code) {
      const clean = normalize(code);
      const list = readCodesList();
      const filtered = list.filter((c) => normalize(c.code) !== clean);
      if (filtered.length === list.length) return { ok: false, message: 'الكود غير موجود للحذف.' };
      writeCodesList(filtered);

      const session = readSession();
      if (session && normalize(session.code) === clean) {
        lockUi('CODE_DELETED');
      }
      return { ok: true, message: `تم حذف ${clean}.` };
    }
  };

  window.NasserUnifiedCodeGate = {
    verify: verifyCode,
    unlock: unlockUi,
    lock: lockUi,
    getSession: readSession,
    clearSession: () => lockUi('CLEARED'),
    codes: CodesManager,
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
