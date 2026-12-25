<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>منصة المراجعة التفاعلية — الأستاذ السيد ناصر أحمد</title>
  <style>
    :root {
      --bg: #0b1220; --card: #121c33; --card-2: #182544; --text: #f3f6fc;
      --muted: #9fb0cf; --accent: #38bdf8; --accent-2: #22c55e;
      --warn: #f59e0b; --danger: #ef4444; --border: rgba(255,255,255,0.1); --radius: 18px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
      background: radial-gradient(circle at top right, #1b2d56, var(--bg) 55%);
      color: var(--text); min-height: 100vh; padding: 16px;
    }
    .app { max-width: 980px; margin: 0 auto; }
    .hero {
      display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;
      background: linear-gradient(135deg, rgba(56,189,248,0.16), rgba(34,197,94,0.1));
      border: 1px solid var(--border); border-radius: var(--radius); padding: 18px 20px; margin-bottom: 16px;
    }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.18); color: #7dd3fc; font-size: 12px; font-weight: 700; }
    h1 { margin: 6px 0 4px; font-size: 21px; }
    .muted { color: var(--muted); font-size: 13px; margin: 0; }
    .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    button, input, select { font: inherit; border-radius: 12px; border: 1px solid var(--border); padding: 10px 14px; outline: none; }
    input, select { background: var(--card); color: var(--text); flex: 1; min-width: 145px; }
    button { cursor: pointer; font-weight: 700; color: var(--text); background: var(--card-2); transition: transform .12s ease; }
    button:active { transform: scale(0.97); }
    .btn-primary { background: linear-gradient(135deg, #0284c7, #22c55e); border: none; color: #06101d; }
    .btn-wa { background: #16a34a; border: none; color: #fff; }
    .btn-warn { background: rgba(245,158,11,0.18); color: #fcd34d; border-color: rgba(245,158,11,0.35); }
    .btn-danger { background: rgba(239,68,68,0.18); color: #fca5a5; border-color: rgba(239,68,68,0.35); }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; margin-bottom: 14px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
    .stat { background: var(--card-2); border-radius: 14px; padding: 12px; text-align: center; }
    .stat b { display: block; font-size: 20px; color: #7dd3fc; }
    .hidden { display: none !important; }
    .q-opt { display: block; width: 100%; text-align: right; margin-top: 8px; background: var(--card-2); border: 1px solid var(--border); }
    .q-opt.correct { border-color: var(--accent-2); background: rgba(34,197,94,0.18); }
    .q-opt.wrong { border-color: var(--danger); background: rgba(239,68,68,0.18); }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 9px 8px; border-bottom: 1px solid var(--border); text-align: right; }
    .pill { padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .pill-ok { background: rgba(34,197,94,0.2); color: #86efac; }
    .pill-used { background: rgba(245,158,11,0.2); color: #fde68a; }
    .pill-off { background: rgba(239,68,68,0.2); color: #fca5a5; }
    .cert { background: #fff; color: #0f172a; border-radius: 18px; padding: 26px; border: 6px double #0284c7; text-align: center; }
    .toast { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); background: #0f172a; color: #fff; border: 1px solid var(--accent); padding: 10px 16px; border-radius: 999px; font-size: 13px; z-index: 999; }
    @media print { body { background: #fff; padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body oncontextmenu="return false;">
  <div class="app">
    <header class="hero no-print">
      <div>
        <span class="badge">منصة رياضيات تفاعلية • متصل بـ MathCodes</span>
        <h1>الأستاذ السيد ناصر أحمد معلم الرياضيات</h1>
        <p class="muted">مراجعة ذكية للابتدائي — تحكم مركزي وتقييد جهاز</p>
      </div>
      <div class="row">
        <button id="soundToggle">🔊 الصوت: يعمل</button>
        <button class="btn-warn" id="openAdminBtn">⚙️ لوحة المعلم</button>
      </div>
    </header>

    <section id="studentGate" class="card no-print">
      <h2>دخول الطالب</h2>
      <p class="muted">أدخل اسمك واختر الصف وكود التفعيل للبدء.</p>
      <div class="row" style="margin-top:12px;">
        <input id="studentName" placeholder="اسم الطالب الثلاثي" />
        <select id="studentGrade">
          <option value="4">الصف الرابع الابتدائي</option>
          <option value="6">الصف السادس الابتدائي</option>
        </select>
        <input id="activationInput" placeholder="كود التفعيل (مثال: NASSER-101)" />
        <button class="btn-primary" id="startBtn">تفعيل وبدء المراجعة</button>
      </div>
    </section>

    <section id="quizArea" class="card hidden no-print">
      <div class="stats">
        <div class="stat"><span class="muted">الطالب</span><b id="uiStudent">—</b></div>
        <div class="stat"><span class="muted">السؤال</span><b id="uiProgress">0/0</b></div>
        <div class="stat"><span class="muted">الدرجة</span><b id="uiScore">0</b></div>
      </div>
      <h3 id="questionText"></h3>
      <div id="optionsBox"></div>
      <div class="row" style="margin-top:14px; justify-content:space-between;">
        <button id="nextBtn" class="btn-primary hidden">السؤال التالي</button>
        <button id="logoutBtn">خروج</button>
      </div>
    </section>

    <section id="certArea" class="card hidden">
      <div class="cert">
        <div style="font-size:13px; color:#0284c7; font-weight:700;">شهادة تقدير وتفوق</div>
        <h2 style="margin:8px 0;">تُمنح للطالب المتفوق: <span id="certName"></span></h2>
        <p id="certMeta" style="margin:6px 0 14px;"></p>
        <div style="display:flex; justify-content:space-between; margin-top:24px; font-size:13px;">
          <div>الختم والتوقيع: <b>الأستاذ السيد ناصر أحمد معلم الرياضيات</b></div>
          <div>التاريخ: <b id="certDate"></b></div>
        </div>
      </div>
      <div class="row no-print" style="margin-top:14px;">
        <button class="btn-primary" onclick="window.print()">🖨️ طباعة الشهادة</button>
        <button onclick="location.reload()">مراجعة جديدة</button>
      </div>
    </section>

    <section id="adminPanel" class="card hidden no-print">
      <div class="row" style="justify-content:space-between; margin-bottom:10px;">
        <h2 style="margin:0;">لوحة تحكم المعلم</h2>
        <div class="row">
          <button id="refreshCodesBtn">🔄 تحديث</button>
          <button id="closeAdminBtn">إغلاق</button>
        </div>
      </div>

      <div class="row" style="margin-bottom:12px;">
        <input id="newCodeInput" placeholder="كود جديد (أو اتركه لتوليد تلقائي)" />
        <button class="btn-primary" id="addCodeBtn">إضافة كود</button>
        <button id="genBatchBtn">+5 أكواد</button>
      </div>

      <div class="row" style="margin-bottom:14px;">
        <input id="waPhoneInput" placeholder="رقم الطالب واتساب (مثال: 2010xxxxxxxx)" />
        <input id="waStudentInput" placeholder="اسم الطالب للرسالة" />
        <input id="waCodeInput" placeholder="الكود المرسل" />
        <button class="btn-wa" id="sendWaBtn">📲 إرسال واتساب</button>
      </div>

      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>الكود</th><th>الحالة</th><th>الطالب</th><th>الجهاز</th><th>إجراءات</th></tr>
          </thead>
          <tbody id="codesTableBody"></tbody>
        </table>
      </div>
    </section>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    const API_URL = "https://script.google.com/macros/s/AKfycbyHSSq7PfAIE6Hj2rJzSZ-JpIRqHSkSB7OwldLUgQICf8gSr4RnyNslpiX7V-PN_qhM/exec";
    const PLATFORM_URL = "https://alsayed2024nasser-lang.github.io/Math-review/";
    const ADMIN_PIN = "2026";

    const QUESTIONS = {
      "4": [
        { q: "قيمة الرقم 7 في العدد 7,420,100 هي:", opts: ["700,000", "7,000,000", "70,000"], ans: 1 },
        { q: "الكسور المتكافئة للكسر 1/2 تشمل:", opts: ["2/4", "2/5", "3/7"], ans: 0 },
        { q: "في المعادلة x + 5 = 12 فإن قيمة x تساوي:", opts: ["5", "7", "17"], ans: 1 }
      ],
      "6": [
        { q: "في العلاقة y = 3x ، المتغير التابع هو:", opts: ["x", "y", "3"], ans: 1 },
        { q: "المقدار الجبري المعبر عن (مجموع عدد و 4) هو:", opts: ["n - 4", "4n", "n + 4"], ans: 2 },
        { q: "النسبة 2:4 في أبسط صورة هي:", opts: ["1:2", "2:1", "3:4"], ans: 0 }
      ]
    };

    let soundEnabled = true;
    let session = { name: "", grade: "4", code: "", idx: 0, score: 0, answered: false };

    const toast = (msg) => {
      const el = document.getElementById("toast");
      el.textContent = msg; el.classList.remove("hidden");
      clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), 2600);
    };

    function getDeviceId() {
      let id = localStorage.getItem("nasser_device_id");
      if (!id) {
        id = "DEV-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        localStorage.setItem("nasser_device_id", id);
      }
      return id;
    }

    function beep(ok = true) {
      if (!soundEnabled) return;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        o.frequency.value = ok ? 660 : 240;
        o.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.14);
      } catch (_) {}
    }

    async function api(params) {
      const q = new URLSearchParams(params).toString();
      const res = await fetch(`${API_URL}?${q}`);
      return res.json();
    }

    document.getElementById("soundToggle").onclick = (e) => {
      soundEnabled = !soundEnabled;
      e.target.textContent = soundEnabled ? "🔊 الصوت: يعمل" : "🔇 الصوت: مكتوم";
    };

    document.getElementById("startBtn").onclick = async () => {
      const name = document.getElementById("studentName").value.trim();
      const grade = document.getElementById("studentGrade").value;
      const code = document.getElementById("activationInput").value.trim().toUpperCase();
      if (!name || !code) return toast("اكتب اسم الطالب وكود التفعيل");

      toast("جاري التحقق من الكود...");
      try {
        const data = await api({ action: "verify", code, student: name, grade, device: getDeviceId() });
        if (!data.ok) return toast(data.msg || "تعذر التفعيل");
        session = { name, grade, code, idx: 0, score: 0, answered: false };
        document.getElementById("studentGate").classList.add("hidden");
        document.getElementById("quizArea").classList.remove("hidden");
        renderQuestion();
        toast("تم التفعيل وربط الجهاز بنجاح");
      } catch (_) {
        toast("مشكلة في الاتصال بالشبكة");
      }
    };

    function renderQuestion() {
      const list = QUESTIONS[session.grade];
      const item = list[session.idx];
      session.answered = false;
      document.getElementById("uiStudent").textContent = session.name;
      document.getElementById("uiProgress").textContent = `${session.idx + 1}/${list.length}`;
      document.getElementById("uiScore").textContent = session.score;
      document.getElementById("questionText").textContent = item.q;
      document.getElementById("nextBtn").classList.add("hidden");

      const box = document.getElementById("optionsBox");
      box.innerHTML = "";
      item.opts.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.className = "q-opt";
        btn.textContent = opt;
        btn.onclick = () => {
          if (session.answered) return;
          session.answered = true;
          if (i === item.ans) { btn.classList.add("correct"); session.score++; beep(true); }
          else { btn.classList.add("wrong"); box.children[item.ans].classList.add("correct"); beep(false); }
          document.getElementById("uiScore").textContent = session.score;
          document.getElementById("nextBtn").classList.remove("hidden");
        };
        box.appendChild(btn);
      });
    }

    document.getElementById("nextBtn").onclick = () => {
      const list = QUESTIONS[session.grade];
      if (session.idx + 1 < list.length) { session.idx++; renderQuestion(); }
      else {
        document.getElementById("quizArea").classList.add("hidden");
        document.getElementById("certArea").classList.remove("hidden");
        document.getElementById("certName").textContent = session.name;
        document.getElementById("certMeta").textContent = `الصف ${session.grade} الابتدائي — الدرجة: ${session.score} من ${list.length}`;
        document.getElementById("certDate").textContent = new Date().toLocaleDateString("ar-EG");
      }
    };

    document.getElementById("logoutBtn").onclick = () => location.reload();

    document.getElementById("openAdminBtn").onclick = () => {
      if (prompt("أدخل رمز المعلم:") !== ADMIN_PIN) return toast("رمز غير صحيح");
      document.getElementById("adminPanel").classList.remove("hidden");
      loadCodes();
    };
    document.getElementById("closeAdminBtn").onclick = () => document.getElementById("adminPanel").classList.add("hidden");
    document.getElementById("refreshCodesBtn").onclick = loadCodes;

    async function loadCodes() {
      const tbody = document.getElementById("codesTableBody");
      tbody.innerHTML = `<tr><td colspan="5">جاري التحميل...</td></tr>`;
      try {
        const data = await api({ action: "list" });
        const list = data.codes || [];
        tbody.innerHTML = "";
        list.forEach(item => {
          const pill = item.status === "active"
            ? `<span class="pill pill-ok">متاح</span>`
            : item.status === "used"
              ? `<span class="pill pill-used">مستخدم</span>`
              : `<span class="pill pill-off">موقوف</span>`;
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td><b>${item.code}</b></td>
            <td>${pill}</td>
            <td>${item.student || "—"}</td>
            <td>${item.device || "—"}</td>
            <td class="row">
              <button onclick="pickWa('${item.code}','${(item.student || "").replace(/'/g,"")}')">واتساب</button>
              <button onclick="resetCode('${item.code}')">تصفير</button>
              <button class="btn-warn" onclick="toggleCode('${item.code}')">${item.status === "disabled" ? "تفعيل" : "إيقاف"}</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      } catch (_) {
        tbody.innerHTML = `<tr><td colspan="5">تعذر جلب الأكواد</td></tr>`;
      }
    }

    window.pickWa = (code, student) => {
      document.getElementById("waCodeInput").value = code;
      if (student) document.getElementById("waStudentInput").value = student;
      toast("تم تعبئة الكود في خانة واتساب");
    };
    window.resetCode = async (code) => { await api({ action: "reset", code }); toast("تم تصفير " + code); loadCodes(); };
    window.toggleCode = async (code) => { await api({ action: "toggle", code }); toast("تم تحديث حالة " + code); loadCodes(); };

    document.getElementById("addCodeBtn").onclick = async () => {
      const raw = document.getElementById("newCodeInput").value.trim().toUpperCase();
      const code = raw || "NASSER-" + Math.floor(1000 + Math.random() * 9000);
      await api({ action: "add", code });
      document.getElementById("newCodeInput").value = "";
      document.getElementById("waCodeInput").value = code;
      toast("تمت إضافة " + code);
      loadCodes();
    };

    document.getElementById("genBatchBtn").onclick = async () => {
      for (let i = 0; i < 5; i++) {
        const code = "NASSER-" + Math.floor(1000 + Math.random() * 9000);
        await api({ action: "add", code });
      }
      toast("تم توليد 5 أكواد");
      loadCodes();
    };

    document.getElementById("sendWaBtn").onclick = () => {
      const phone = document.getElementById("waPhoneInput").value.replace(/\D/g, "");
      const student = document.getElementById("waStudentInput").value.trim() || "طالبنا المتميز";
      const code = document.getElementById("waCodeInput").value.trim().toUpperCase();
      if (!code) return toast("اكتب الكود أولاً");
      const msg =
        `السلام عليكم يا ${student} 👋\n` +
        `ده كود تفعيل مراجعة الرياضيات مع الأستاذ السيد ناصر أحمد:\n` +
        `🔑 الكود: ${code}\n` +
        `🔗 الرابط: ${PLATFORM_URL}\n` +
        `ملاحظة: الكود يُربط بجهازك الأول، ولو غيّرت هاتفك راسلني لتصفيره.`;
      const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank");
    };
  </script>
</body>
</html>
