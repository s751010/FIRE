// ===== المهندس سياف - محرك الذكاء الاصطناعي =====

const PASSWORD = "4949";
const STORAGE_KEY = "sayyaf_hse_data";

// ===== إدارة البيانات =====
function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || createFreshData();
  } catch { return createFreshData(); }
}

function createFreshData() {
  return {
    totalQ: 0, correct: 0, totalScore: 0,
    categoryStats: { fire: {q:0,c:0}, ppe: {q:0,c:0}, hazard: {q:0,c:0}, emergency: {q:0,c:0} },
    weakQuestions: [],
    history: [],
    sessionScore: 0,
    achievements: []
  };
}

function saveData(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }

let appData = loadData();
let selectedCategory = "all";
let examQuestions = [];
let currentQIndex = 0;
let examScore = 0;
let examCorrect = 0;
let sidebarOpen = true;

// ===== تهيئة =====
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('passwordInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') checkLogin();
  });
  if (window.innerWidth <= 768) { sidebarOpen = false; updateSidebarState(); }
});

// ===== تسجيل الدخول =====
function checkLogin() {
  const val = document.getElementById('passwordInput').value;
  if (val === PASSWORD) {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('mainScreen').classList.remove('hidden');
    document.getElementById('mainScreen').classList.add('active');
    initApp();
  } else {
    const err = document.getElementById('loginError');
    err.classList.remove('hidden');
    setTimeout(() => err.classList.add('hidden'), 3000);
    document.getElementById('passwordInput').value = '';
  }
}

function togglePassword() {
  const inp = document.getElementById('passwordInput');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function logout() {
  if (confirm('هل تريد الخروج؟')) {
    document.getElementById('mainScreen').classList.add('hidden');
    document.getElementById('mainScreen').classList.remove('active');
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('passwordInput').value = '';
  }
}

// ===== تهيئة التطبيق =====
function initApp() {
  appData = loadData();
  updateScoreDisplay();
  loadExtinguisherStats();
  loadTopicsGrid();
  renderProgress();
  updateExamStats();
}

function updateScoreDisplay() {
  document.getElementById('scoreDisplay').textContent = appData.totalScore;
}

// ===== الشريط الجانبي =====
function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  updateSidebarState();
}

function updateSidebarState() {
  const sidebar = document.getElementById('sidebar');
  const content = document.querySelector('.main-content');
  if (sidebarOpen) {
    sidebar.classList.remove('closed');
    content.classList.remove('full');
  } else {
    sidebar.classList.add('closed');
    content.classList.add('full');
  }
}

// ===== التنقل بين الأقسام =====
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('active');
  document.querySelector(`[data-section="${name}"]`)?.classList.add('active');
  const titles = { chat: '💬 محادثة ومعلومات', exam: '📝 اختبر نفسك', extinguisher: '🧯 الطفايات', progress: '📊 تقدمك', topics: '📚 مواضيع التدريب' };
  document.getElementById('sectionTitle').textContent = titles[name] || '';
  if (name === 'progress') renderProgress();
  if (name === 'exam') updateExamStats();
  if (window.innerWidth <= 768) { sidebarOpen = false; updateSidebarState(); }
}

// ===== محرك المحادثة =====
function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  appendMessage(text, 'user');
  setTimeout(() => {
    const reply = generateReply(text);
    appendMessage(reply, 'bot');
  }, 600);
}

function quickAsk(q) {
  document.getElementById('chatInput').value = q;
  sendMessage();
}

function appendMessage(text, type) {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `msg ${type}`;
  div.innerHTML = `
    <div class="msg-avatar">${type === 'bot' ? '🛡️' : '👤'}</div>
    <div class="msg-bubble">${text}</div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  if (type === 'bot') return;
  const typing = document.createElement('div');
  typing.className = 'msg bot typing-indicator';
  typing.innerHTML = `<div class="msg-avatar">🛡️</div><div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => { if (typing.parentNode) typing.parentNode.removeChild(typing); }, 580);
}

// ===== محرك الردود الذكية =====
function generateReply(text) {
  const t = text.toLowerCase().trim();

  // تحية
  if (/^(مرحبا|أهلا|السلام|هاي|هلو|صباح|مساء)/.test(t)) {
    return `أهلاً بك! أنا المهندس سياف، مساعدك المتخصص في السلامة والصحة المهنية (HSE).<br/>كيف يمكنني مساعدتك اليوم؟ يمكنك سؤالي عن الحريق، معدات الحماية، المخاطر، أو إجراءات الطوارئ.`;
  }

  // مثلث الحريق
  if (/مثلث.*(حريق|نار)|(حريق|نار).*مثلث|عناصر.*حريق/.test(t)) {
    return getTopicContent('fire', 'مثلث الحريق');
  }

  // تصنيفات الحريق
  if (/تصنيف|فئة|class.*(حريق|نار)|(حريق|نار).*فئ/.test(t)) {
    return getTopicContent('fire', 'تصنيفات الحريق');
  }

  // أنواع الطفايات
  if (/طفاي|أنواع.*(إطفاء|اطفاء)|نوع.*طفاي/.test(t)) {
    return getTopicContent('fire', 'طفايات الحريق');
  }

  // كيفية استخدام الطفاية
  if (/pass|كيف.*استخدام.*طفاي|استخدام.*طفاي|طريقة.*طفاي/.test(t)) {
    return getTopicContent('fire', 'طريقة استخدام الطفاية - PASS');
  }

  // فحص الطفايات
  if (/فحص.*طفاي|طفاي.*فحص|صيانة.*طفاي/.test(t)) {
    return getTopicContent('fire', 'فحص الطفايات');
  }

  // مراحل إطفاء / إطفاء حريق
  if (/مراحل.*إطفاء|خطوات.*إطفاء|كيف.*تطفئ/.test(t)) {
    return `<strong>مراحل إطفاء الحريق:</strong><ul>
      <li><strong>1. الاكتشاف والإبلاغ:</strong> أبلغ فوراً واضغط على نقطة الإنذار</li>
      <li><strong>2. تقييم الموقف:</strong> هل الحريق صغير ومسيطر عليه؟</li>
      <li><strong>3. الحماية الشخصية:</strong> ارتدِ معدات الحماية اللازمة</li>
      <li><strong>4. استخدام الطفاية:</strong> طبّق قاعدة PASS</li>
      <li><strong>5. تأكد من الإطفاء:</strong> راقب منطقة الحريق لمنع الاشتعال مجدداً</li>
      <li><strong>تحذير:</strong> إذا كان الحريق كبيراً، أخلِ المنطقة فوراً!</li>
    </ul>`;
  }

  // معدات الحماية PPE
  if (/ppe|معدات.*حماي|حماية.*شخصي|تجهيزات.*وقاية/.test(t)) {
    return getTopicContent('ppe', 'أنواع معدات الحماية');
  }

  // حزام الأمان
  if (/حزام.*أمان|سلامة.*ارتفاع|عمل.*ارتفاع/.test(t)) {
    return getTopicContent('workAtHeight', 'متطلبات العمل في الارتفاع');
  }

  // تقييم المخاطر
  if (/تقييم.*مخاطر|تحديد.*مخاطر|خطر.*تقييم/.test(t)) {
    return getTopicContent('hazard', 'تقييم المخاطر');
  }

  // أنواع المخاطر
  if (/أنواع.*مخاطر|مخاطر.*العمل/.test(t)) {
    return getTopicContent('hazard', 'أنواع المخاطر');
  }

  // LOTO
  if (/loto|lockout|tagout|عزل.*طاقة/.test(t)) {
    return getTopicContent('hazard', 'نظام PTW - تصاريح العمل');
  }

  // تصاريح العمل
  if (/تصريح.*عمل|ptw|permit/.test(t)) {
    return getTopicContent('hazard', 'نظام PTW - تصاريح العمل');
  }

  // إجراءات الطوارئ
  if (/طوارئ|إخلاء|إجراء.*حريق|حريق.*إجراء/.test(t)) {
    return getTopicContent('emergency', 'إجراءات الإخلاء');
  }

  // إسعاف أولي / CPR
  if (/إسعاف.*أولي|إنعاش|cpr|قلبي.*رئوي/.test(t)) {
    return getTopicContent('emergency', 'الإسعاف الأولي');
  }

  // أرقام الطوارئ
  if (/أرقام.*طوارئ|رقم.*إسعاف|911|997|998/.test(t)) {
    return getTopicContent('emergency', 'أرقام الطوارئ');
  }

  // كهرباء / سلامة كهربائية
  if (/كهرب|صعق|arc flash/.test(t)) {
    return getTopicContent('electrical', 'مخاطر الكهرباء');
  }

  // هرم المخاطر
  if (/هرم.*ضوابط|ضوابط.*مخاطر|hierarchy/.test(t)) {
    return `<strong>هرم ضوابط المخاطر (من الأعلى فاعلية):</strong><ol>
      <li><strong>الإلغاء (Elimination):</strong> إزالة المخاطر تماماً - الأكثر فاعلية</li>
      <li><strong>الاستبدال (Substitution):</strong> استبدال المادة/العملية الخطرة بأخرى أقل خطورة</li>
      <li><strong>الضوابط الهندسية (Engineering Controls):</strong> عزل المخاطر (حواجز، تهوية، حماية آلية)</li>
      <li><strong>الضوابط الإدارية (Administrative Controls):</strong> إجراءات، تدريب، جداول دوران</li>
      <li><strong>معدات الحماية الشخصية (PPE):</strong> آخر خط دفاع</li>
    </ol>`;
  }

  // FM-200 / NOVEC
  if (/fm.?200|novec|غاز.*إطفاء|نظام.*غاز/.test(t)) {
    return `<strong>أنظمة إطفاء الغاز النظيف:</strong>
      <ul>
        <li><strong>FM-200 (HFC-227ea):</strong> يطفئ الحريق بامتصاص الحرارة، لا يترك بقايا، آمن للمعدات الإلكترونية</li>
        <li><strong>NOVEC-1230:</strong> أكثر صداقة للبيئة، يتبخر سريعاً، فعّال جداً</li>
        <li><strong>الاستخدامات:</strong> غرف الخوادم، غرف الكهرباء، المتاحف، الأرشيفات</li>
        <li><strong>تحذير:</strong> عند تفعيل النظام، أخلِ الغرفة فوراً قبل الإطلاق!</li>
      </ul>`;
  }

  // CO2
  if (/co2|ثاني.*أكسيد.*كربون/.test(t)) {
    return `<strong>طفاية ثاني أكسيد الكربون CO₂:</strong>
      <ul>
        <li><strong>مناسبة لـ:</strong> الفئة B (سوائل قابلة للاشتعال) والفئة E (الكهرباء)</li>
        <li><strong>آلية العمل:</strong> تخفيض نسبة الأكسجين وخفض درجة الحرارة</li>
        <li><strong>المميزات:</strong> لا تترك بقايا، آمنة للمعدات والأجهزة</li>
        <li><strong>تحذير:</strong> غير مناسبة للأماكن الضيقة المغلقة (اختناق)</li>
        <li><strong>تمييزها:</strong> أسطوانة سوداء اللون</li>
      </ul>`;
  }

  // نقطة البرق / الاشتعال
  if (/نقطة.*برق|flash point|درجة.*اشتعال/.test(t)) {
    return `<strong>نقطة البرق (Flash Point):</strong><br/>
      أدنى درجة حرارة يُطلق عندها السائل القابل للاشتعال بخاراً كافياً للاشتعال بالقرب من مصدر الإشعال.<br/><br/>
      <strong>التصنيف:</strong>
      <ul>
        <li>سائل شديد الاشتعال: نقطة برق أقل من 23°C (البنزين، الكحول)</li>
        <li>سائل قابل للاشتعال: نقطة برق 23-60°C (الديزل)</li>
        <li>سائل قابل للاشتعال: نقطة برق 60-93°C (الزيوت الخفيفة)</li>
      </ul>`;
  }

  // شكر
  if (/شكر|ممتاز|جيد|أحسنت|thank/.test(t)) {
    return "شكراً لك! سعيد بمساعدتك في رحلة تعلم السلامة. تذكر: السلامة مسؤولية الجميع! هل لديك سؤال آخر؟ 🛡️";
  }

  // من أنت
  if (/من.*أنت|اسمك|هوية/.test(t)) {
    return `أنا <strong>المهندس سياف</strong> - مساعد ذكي متخصص في تدريب وتعليم السلامة والصحة المهنية (HSE).<br/><br/>
      أساعدك في:
      <ul>
        <li>تعلم مواضيع السلامة</li>
        <li>اختبار معلوماتك وتتبع تقدمك</li>
        <li>البحث في بيانات طفايات الحريق</li>
        <li>الإجابة على أسئلتك في HSE</li>
      </ul>`;
  }

  // اختبار
  if (/اختبر|اختبار|امتحن|quiz/.test(t)) {
    showSection('exam');
    return "بالطبع! انتقل إلى قسم <strong>اختبر نفسك</strong> للبدء في الاختبار. سيتتبع المهندس سياف نقاط ضعفك ويعيد اختبارك فيها تلقائياً! 📝";
  }

  // سؤال عام عن HSE
  if (/hse|sho|سلامة.*مهني|صحة.*مهني/.test(t)) {
    return `<strong>السلامة والصحة المهنية (HSE):</strong><br/>
      تختص بحماية العمال والبيئة من مخاطر بيئة العمل. تشمل:
      <ul>
        <li>🔥 سلامة الحريق</li>
        <li>🦺 معدات الحماية الشخصية</li>
        <li>⚠️ تقييم وإدارة المخاطر</li>
        <li>🚨 إجراءات الطوارئ والإخلاء</li>
        <li>⚡ السلامة الكهربائية</li>
        <li>🏗️ السلامة في الارتفاعات</li>
        <li>☢️ المواد الخطرة (HAZMAT)</li>
      </ul>
      ما الموضوع الذي تود الاستفسار عنه؟`;
  }

  // رد افتراضي ذكي
  return smartDefaultReply(text);
}

function getTopicContent(category, topicName) {
  const content = HSE_KNOWLEDGE[category]?.topics[topicName];
  if (!content) return "عذراً، لم أجد معلومات محددة عن هذا الموضوع. هل يمكنك توضيح سؤالك أكثر؟";
  return content;
}

function smartDefaultReply(text) {
  const tips = [
    "لم أفهم سؤالك تماماً. حاول السؤال عن: الحريق، طفايات الحريق، معدات الحماية، المخاطر، أو الطوارئ.",
    "يمكنني مساعدتك في مواضيع HSE المختلفة. جرّب الأزرار السريعة أدناه للبدء!",
    "سؤال مثير! للحصول على إجابة دقيقة، حدد الموضوع: سلامة الحريق، PPE، تقييم المخاطر، أو الطوارئ."
  ];
  return tips[Math.floor(Math.random() * tips.length)];
}

// ===== نظام الاختبار =====
function selectCategory(btn, cat) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedCategory = cat;
}

function updateExamStats() {
  document.getElementById('totalQuestions').textContent = appData.totalQ;
  document.getElementById('correctAnswers').textContent = appData.correct;
  const rate = appData.totalQ > 0 ? Math.round((appData.correct / appData.totalQ) * 100) : 0;
  document.getElementById('successRate').textContent = rate + '%';
}

function startExam() {
  let pool = [];
  if (selectedCategory === 'weak') {
    const weak = appData.weakQuestions;
    pool = QUESTIONS.filter(q => weak.includes(q.id));
    if (pool.length < 3) {
      pool = QUESTIONS.filter(q => selectedCategory === 'all' || q.category === selectedCategory);
    }
  } else if (selectedCategory === 'all') {
    pool = [...QUESTIONS];
  } else {
    pool = QUESTIONS.filter(q => q.category === selectedCategory);
  }

  examQuestions = shuffle(pool).slice(0, Math.min(10, pool.length));
  currentQIndex = 0;
  examScore = 0;
  examCorrect = 0;

  document.getElementById('examIntro').classList.add('hidden');
  document.getElementById('examResult').classList.add('hidden');
  document.getElementById('examActive').classList.remove('hidden');
  showQuestion();
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showQuestion() {
  const q = examQuestions[currentQIndex];
  const total = examQuestions.length;
  const pct = ((currentQIndex + 1) / total) * 100;

  document.getElementById('questionCounter').textContent = `سؤال ${currentQIndex + 1} / ${total}`;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('examScore').textContent = `نقاطك: ${examScore}`;
  document.getElementById('qCategory').textContent = `${q.icon} ${getCategoryName(q.category)}`;
  document.getElementById('questionText').textContent = q.question;
  document.getElementById('answerFeedback').classList.add('hidden');
  document.getElementById('nextBtn').classList.add('hidden');

  const letters = ['أ', 'ب', 'ج', 'د'];
  const opts = document.getElementById('optionsContainer');
  opts.innerHTML = '';
  const shuffledOpts = shuffleOptions(q.options, q.correct);

  shuffledOpts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="option-letter">${letters[i]}</span> ${opt.text}`;
    btn.onclick = () => answerQuestion(opt.isCorrect, opt.text, q, btn, shuffledOpts);
    opts.appendChild(btn);
  });
}

function shuffleOptions(options, correctIdx) {
  const mapped = options.map((text, i) => ({ text, isCorrect: i === correctIdx }));
  return shuffle(mapped);
}

function answerQuestion(isCorrect, selectedText, q, clickedBtn, allOpts) {
  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

  const correctText = q.options[q.correct];
  document.querySelectorAll('.option-btn').forEach(btn => {
    const txt = btn.textContent.trim().slice(1).trim();
    if (txt === correctText) btn.classList.add('correct');
  });

  if (!isCorrect) {
    clickedBtn.classList.add('wrong');
    appData.weakQuestions = [...new Set([...appData.weakQuestions, q.id])];
  } else {
    clickedBtn.classList.add('correct');
    examScore += q.points;
    examCorrect++;
    appData.weakQuestions = appData.weakQuestions.filter(id => id !== q.id);
  }

  appData.totalQ++;
  if (isCorrect) appData.correct++;
  const catKey = q.category;
  if (appData.categoryStats[catKey]) {
    appData.categoryStats[catKey].q++;
    if (isCorrect) appData.categoryStats[catKey].c++;
  }

  const fb = document.getElementById('answerFeedback');
  fb.innerHTML = `${isCorrect ? '✅' : '❌'} <strong>${isCorrect ? 'إجابة صحيحة!' : 'إجابة خاطئة!'}</strong><br/>${q.explanation}`;
  fb.className = isCorrect ? 'correct-fb' : 'wrong-fb';
  fb.classList.remove('hidden');

  document.getElementById('nextBtn').classList.remove('hidden');
  saveData(appData);
}

function nextQuestion() {
  currentQIndex++;
  if (currentQIndex < examQuestions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  document.getElementById('examActive').classList.add('hidden');
  document.getElementById('examResult').classList.remove('hidden');

  appData.totalScore += examScore;
  updateScoreDisplay();
  checkAchievements();
  saveData(appData);

  const pct = Math.round((examCorrect / examQuestions.length) * 100);
  let icon = '🏆', title = 'ممتاز!';
  if (pct < 50) { icon = '📚'; title = 'تحتاج إلى مراجعة أكثر'; }
  else if (pct < 70) { icon = '💪'; title = 'جيد، استمر في التعلم!'; }
  else if (pct < 90) { icon = '⭐'; title = 'جيد جداً!'; }

  document.getElementById('resultIcon').textContent = icon;
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultText').textContent = `أجبت على ${examCorrect} من ${examQuestions.length} أسئلة بشكل صحيح (${pct}%)`;
  document.getElementById('r-correct').textContent = examCorrect;
  document.getElementById('r-wrong').textContent = examQuestions.length - examCorrect;
  document.getElementById('r-score').textContent = examScore;

  const weakDiv = document.getElementById('weakTopics');
  const weakCats = [...new Set(examQuestions.filter((_, i) => {
    const opt = examQuestions[i];
    return appData.weakQuestions.includes(opt.id);
  }).map(q => q.category))];

  if (weakCats.length > 0) {
    weakDiv.innerHTML = `<h4>📌 نقاط تحتاج لمراجعة:</h4><ul>${weakCats.map(c => `<li>${getCategoryName(c)}</li>`).join('')}</ul>`;
    weakDiv.classList.remove('hidden');
  } else {
    weakDiv.classList.add('hidden');
  }

  updateExamStats();
}

function retryExam() {
  document.getElementById('examResult').classList.add('hidden');
  document.getElementById('examIntro').classList.remove('hidden');
  updateExamStats();
}

function getCategoryName(cat) {
  const names = { fire: 'الحريق وأنظمة الإطفاء', ppe: 'معدات الحماية', hazard: 'تقييم المخاطر', emergency: 'إجراءات الطوارئ' };
  return names[cat] || cat;
}

// ===== قسم الطفايات =====
function loadExtinguisherStats() {
  const all = Object.values(fireExtinguishers);
  const stats = {
    POWDER: all.filter(e => e.agent === 'POWDER').length,
    CO2: all.filter(e => e.agent === 'CO2').length,
    FOAM: all.filter(e => e.agent === 'FOAM').length,
    WATER: all.filter(e => e.agent === 'WATER').length,
    GAS: all.filter(e => ['FM-200','NOVEC-1230'].includes(e.agent)).length
  };
  document.getElementById('extStats').innerHTML = `
    <div class="ext-stat-card"><span>${all.length}</span><label>إجمالي الأجهزة</label></div>
    <div class="ext-stat-card"><span>${stats.POWDER}</span><label>مسحوق</label></div>
    <div class="ext-stat-card"><span>${stats.CO2}</span><label>CO₂</label></div>
    <div class="ext-stat-card"><span>${stats.FOAM}</span><label>رغوة</label></div>
    <div class="ext-stat-card"><span>${stats.GAS}</span><label>نظام غاز</label></div>
  `;
  renderExtTable(Object.entries(fireExtinguishers));
}

function searchExtinguisher() {
  const q = document.getElementById('extSearchInput').value.trim().toUpperCase();
  const res = document.getElementById('extResult');
  if (!q) { res.classList.add('hidden'); renderExtTable(Object.entries(fireExtinguishers)); return; }
  const fe = fireExtinguishers[q];
  if (fe) {
    res.innerHTML = `<p><strong>الرمز:</strong> ${q}</p><p><strong>النوع:</strong> ${fe.type}</p><p><strong>المادة:</strong> ${fe.agent}</p><p><strong>السعة:</strong> ${fe.capacity || '-'}</p><p><strong>الموقع:</strong> ${fe.location}</p>`;
    res.classList.remove('hidden');
  } else {
    res.innerHTML = `<p style="color:var(--danger)">❌ لم يتم العثور على طفاية برمز "${q}"</p>`;
    res.classList.remove('hidden');
  }
  const filtered = Object.entries(fireExtinguishers).filter(([k]) => k.includes(q));
  renderExtTable(filtered);
}

function filterExt(agent) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  if (agent === 'all') { renderExtTable(Object.entries(fireExtinguishers)); return; }
  const filtered = Object.entries(fireExtinguishers).filter(([, v]) => v.agent === agent);
  renderExtTable(filtered);
}

function renderExtTable(entries) {
  const wrap = document.getElementById('extTable');
  if (!entries.length) { wrap.innerHTML = '<p style="padding:16px;color:var(--text-muted)">لا توجد نتائج</p>'; return; }
  let rows = entries.map(([code, fe]) => `
    <tr>
      <td><strong>${code}</strong></td>
      <td>${fe.type}</td>
      <td>${getAgentBadge(fe.agent)}</td>
      <td>${fe.capacity || '-'}</td>
      <td>${fe.location}</td>
    </tr>`).join('');
  wrap.innerHTML = `<table><thead><tr><th>الرمز</th><th>النوع</th><th>المادة</th><th>السعة</th><th>الموقع</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function getAgentBadge(agent) {
  const colors = { POWDER: '#e67e22', CO2: '#3498db', FOAM: '#27ae60', WATER: '#2980b9', 'FM-200': '#9b59b6', 'NOVEC-1230': '#8e44ad' };
  return `<span style="background:${colors[agent]||'#95a5a6'};color:white;padding:2px 8px;border-radius:10px;font-size:12px">${agent}</span>`;
}

// ===== قسم التقدم =====
function renderProgress() {
  const d = appData;
  const rate = d.totalQ > 0 ? Math.round((d.correct / d.totalQ) * 100) : 0;
  document.getElementById('overallProgress').innerHTML = `
    <h3>التقدم العام</h3>
    <div class="progress-ring">
      <div class="big-score">${rate}%</div>
      <div>
        <p>إجمالي الأسئلة: <strong>${d.totalQ}</strong></p>
        <p>إجابات صحيحة: <strong>${d.correct}</strong></p>
        <p>مجموع النقاط: <strong>${d.totalScore}</strong></p>
        <p>أسئلة ضعيفة: <strong>${d.weakQuestions.length}</strong></p>
      </div>
    </div>`;

  const catNames = { fire: '🔥 الحريق', ppe: '🦺 معدات الحماية', hazard: '⚠️ المخاطر', emergency: '🚨 الطوارئ' };
  const catColors = { fire: '#e74c3c', ppe: '#e67e22', hazard: '#f39c12', emergency: '#c0392b' };
  let catHTML = '';
  for (const [key, label] of Object.entries(catNames)) {
    const st = d.categoryStats[key] || {q:0,c:0};
    const pct = st.q > 0 ? Math.round((st.c / st.q) * 100) : 0;
    catHTML += `<div class="cat-progress-card">
      <h4>${label}</h4>
      <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;background:${catColors[key]}"></div></div>
      <small>${st.c}/${st.q} صحيح (${pct}%)</small>
    </div>`;
  }
  document.getElementById('categoryProgress').innerHTML = catHTML;

  const ach = getAchievements(d);
  document.getElementById('achievementsList').innerHTML = `<h3 style="width:100%;margin-bottom:12px">🏅 الإنجازات</h3>` + ach.map(a => `
    <div class="achievement ${a.earned ? 'earned' : ''}">
      <span class="achievement-icon">${a.icon}</span>
      <div><strong>${a.title}</strong><br/><small>${a.desc}</small></div>
    </div>`).join('');
}

function getAchievements(d) {
  return [
    { icon: '🌟', title: 'البداية', desc: 'أجب على أول سؤال', earned: d.totalQ >= 1 },
    { icon: '🔥', title: 'متعلم نشط', desc: 'أجب على 10 أسئلة', earned: d.totalQ >= 10 },
    { icon: '💎', title: 'خبير السلامة', desc: 'أجب على 50 سؤالاً', earned: d.totalQ >= 50 },
    { icon: '🎯', title: 'دقة عالية', desc: 'معدل نجاح 80% أو أكثر', earned: d.totalQ >= 5 && (d.correct / d.totalQ) >= 0.8 },
    { icon: '🏆', title: 'متميز', desc: 'اجمع 500 نقطة', earned: d.totalScore >= 500 },
    { icon: '🛡️', title: 'حارس السلامة', desc: 'اجمع 1000 نقطة', earned: d.totalScore >= 1000 },
  ];
}

function checkAchievements() { /* يتم تحديث الإنجازات عند فتح قسم التقدم */ }

function resetProgress() {
  if (confirm('هل أنت متأكد من إعادة تعيين جميع بياناتك؟ لا يمكن التراجع!')) {
    appData = createFreshData();
    saveData(appData);
    updateScoreDisplay();
    renderProgress();
    updateExamStats();
    alert('تم إعادة تعيين بياناتك بنجاح.');
  }
}

// ===== قسم المواضيع =====
function loadTopicsGrid() {
  const grid = document.getElementById('topicsGrid');
  const topics = [
    { icon: '🔥', title: 'الحريق وأنظمة الإطفاء', desc: 'مثلث الحريق، تصنيفات الحريق، أنواع الطفايات، كيفية استخدامها بطريقة PASS', cat: 'fire' },
    { icon: '🦺', title: 'معدات الحماية الشخصية', desc: 'أنواع PPE، متى وكيف تستخدمها، هرم ضوابط المخاطر', cat: 'ppe' },
    { icon: '⚠️', title: 'تحديد وتقييم المخاطر', desc: 'أنواع المخاطر، تقييم المخاطر، هرم الضوابط، تصاريح العمل، LOTO', cat: 'hazard' },
    { icon: '🚨', title: 'إجراءات الطوارئ', desc: 'إجراءات الإخلاء، الإسعاف الأولي، CPR، أرقام الطوارئ', cat: 'emergency' },
    { icon: '⚡', title: 'السلامة الكهربائية', desc: 'مخاطر الكهرباء، LOTO، Arc Flash، قواعد السلامة الكهربائية', cat: 'electrical' },
    { icon: '🏗️', title: 'العمل في الارتفاعات', desc: 'متطلبات العمل في الارتفاع، حزام الأمان، السقالات، تصريح العمل في الارتفاع', cat: 'workAtHeight' },
    { icon: '🧯', title: 'إدارة الطفايات', desc: 'سجل طفايات المنشأة، فحص شهري، تقارير', cat: 'extinguisher' },
    { icon: '📋', title: 'تصاريح العمل (PTW)', desc: 'أنواع التصاريح: ساخن، كهربائي، ارتفاع، أماكن محصورة', cat: 'hazard' },
  ];

  grid.innerHTML = topics.map(t => `
    <div class="topic-card" onclick="openTopic('${t.cat}','${t.title}')">
      <span class="topic-icon">${t.icon}</span>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
    </div>`).join('');
}

function openTopic(cat, title) {
  showSection('chat');
  quickAsk(title);
}
