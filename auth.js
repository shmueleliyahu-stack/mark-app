// Sign-in gate: Google or email+password sign-in (email must be verified), owner approves each user and gives a role (manager / surveyor / technician).
// Roles are stored now; they all get the same permissions for the time being. window.APP_ROLE holds the current role.
const cfg = window.FB_CONFIG;
const V = '10.12.2', G = `https://www.gstatic.com/firebasejs/${V}/`;
const lang = (() => { try { return JSON.parse(localStorage.getItem('markTool') || '{}').lang || document.documentElement.lang || 'he'; } catch (e) { return 'he'; } })();
const TX = {
  he: {title:'monitor', emMail:'מייל', emPass:'סיסמה', emName:'שם מלא', emIn:'כניסה', emReg:'הרשמה', emToReg:'אין לך חשבון? הרשמה עם מייל', emToIn:'יש לך חשבון? כניסה', emForgot:'שכחתי סיסמה', emOr:'או', emSent:'נשלח מייל לאיפוס סיסמה אל {e}. בדוק גם בספאם.', emNeedMail:'כתוב קודם את המייל.', emVerify:'שלחנו מייל אימות אל {e}. לחץ על הקישור במייל ואז על "בדוק שוב". בדוק גם בספאם.', emResend:'שלח שוב מייל אימות', emResent:'נשלח שוב.', emNotYet:'המייל עדיין לא אומת. לחץ על הקישור במייל ונסה שוב.', e_bad:'מייל או סיסמה לא נכונים.', e_used:'המייל הזה כבר רשום. עבור לכניסה, או לחץ "שכחתי סיסמה".', e_weak:'הסיסמה צריכה לפחות 6 תווים.', e_mail:'כתובת המייל לא תקינה.', e_many:'יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.', e_off:'כניסה עם מייל וסיסמה עוד לא הופעלה. פנה למנהל.', e_name:'כתוב שם מלא.', signIn:'כניסה עם Google', why:'הכניסה לאפליקציה באישור מנהל בלבד.', pending:'הבקשה שלך נשלחה. אפשר להשתמש באפליקציה אחרי שהמנהל יאשר אותך.', blocked:'הגישה שלך לאפליקציה נחסמה. פנה למנהל.', check:'בדוק שוב', out:'החלף משתמש', offline:'אין חיבור לאינטרנט. התחבר פעם אחת כדי להיכנס.', err:'הכניסה לא הצליחה. נסה שוב.', users:'משתמשים והרשאות', role:'תפקיד', manager:'מנהל', surveyor:'מודד', technician:'טכנאי', approve:'אשר', block:'חסום', del:'מחק', st_pending:'ממתין לאישור', st_approved:'מאושר', st_blocked:'חסום', close:'סגור', me:'(אתה)', none:'אין משתמשים', signedAs:'מחובר כ-{n}, {r}', manage:'ניהול משתמשים', logout:'התנתק', syOff:'אין קליטה · הכל נשמר בטלפון', syPend:'ממתין לסנכרון', syN:'{n} ממתינים', syDone:'סונכרן ✓'},
  en: {title:'monitor', emMail:'Email', emPass:'Password', emName:'Full name', emIn:'Sign in', emReg:'Register', emToReg:'No account? Register with email', emToIn:'Have an account? Sign in', emForgot:'Forgot password', emOr:'or', emSent:'A password reset email was sent to {e}. Check spam too.', emNeedMail:'Enter your email first.', emVerify:'We sent a verification email to {e}. Tap the link in it, then "Check again". Check spam too.', emResend:'Resend verification email', emResent:'Sent again.', emNotYet:'Email not verified yet. Tap the link in the email and try again.', e_bad:'Wrong email or password.', e_used:'This email is already registered. Sign in, or tap "Forgot password".', e_weak:'The password needs at least 6 characters.', e_mail:'Invalid email address.', e_many:'Too many attempts. Try again in a few minutes.', e_off:'Email sign-in is not enabled yet. Contact the manager.', e_name:'Enter your full name.', signIn:'Sign in with Google', why:'Access to the app needs a manager\'s approval.', pending:'Your request was sent. You can use the app once the manager approves you.', blocked:'Your access to the app was blocked. Contact the manager.', check:'Check again', out:'Switch user', offline:'No internet connection. Connect once to sign in.', err:'Sign-in failed. Try again.', users:'Users and permissions', role:'Role', manager:'Manager', surveyor:'Surveyor', technician:'Technician', approve:'Approve', block:'Block', del:'Delete', st_pending:'Waiting for approval', st_approved:'Approved', st_blocked:'Blocked', close:'Close', me:'(you)', none:'No users', signedAs:'Signed in as {n}, {r}', manage:'Manage users', logout:'Sign out', syOff:'No signal · everything is saved on the phone', syPend:'Waiting to sync', syN:'{n} waiting', syDone:'Synced ✓'},
  es: {title:'monitor', emMail:'Correo', emPass:'Contraseña', emName:'Nombre completo', emIn:'Entrar', emReg:'Registrarse', emToReg:'¿Sin cuenta? Regístrate con correo', emToIn:'¿Ya tienes cuenta? Entrar', emForgot:'Olvidé mi contraseña', emOr:'o', emSent:'Se envió un correo para restablecer la contraseña a {e}. Revisa también el spam.', emNeedMail:'Escribe primero tu correo.', emVerify:'Enviamos un correo de verificación a {e}. Toca el enlace y luego "Comprobar de nuevo". Revisa también el spam.', emResend:'Reenviar correo de verificación', emResent:'Enviado de nuevo.', emNotYet:'El correo aún no está verificado. Toca el enlace del correo e inténtalo de nuevo.', e_bad:'Correo o contraseña incorrectos.', e_used:'Este correo ya está registrado. Entra o toca "Olvidé mi contraseña".', e_weak:'La contraseña necesita al menos 6 caracteres.', e_mail:'Correo no válido.', e_many:'Demasiados intentos. Inténtalo en unos minutos.', e_off:'El acceso con correo aún no está activado. Contacta al gerente.', e_name:'Escribe tu nombre completo.', signIn:'Entrar con Google', why:'El acceso a la app necesita la aprobación de un gerente.', pending:'Tu solicitud fue enviada. Podrás usar la app cuando el gerente te apruebe.', blocked:'Tu acceso a la app fue bloqueado. Contacta al gerente.', check:'Comprobar de nuevo', out:'Cambiar de usuario', offline:'Sin conexión a internet. Conéctate una vez para entrar.', err:'No se pudo entrar. Inténtalo de nuevo.', users:'Usuarios y permisos', role:'Rol', manager:'Gerente', surveyor:'Topógrafo', technician:'Técnico', approve:'Aprobar', block:'Bloquear', del:'Eliminar', st_pending:'Esperando aprobación', st_approved:'Aprobado', st_blocked:'Bloqueado', close:'Cerrar', me:'(tú)', none:'No hay usuarios', signedAs:'Conectado como {n}, {r}', manage:'Gestionar usuarios', logout:'Cerrar sesión', syOff:'Sin señal · todo se guarda en el teléfono', syPend:'Pendiente de sincronizar', syN:'{n} pendientes', syDone:'Sincronizado ✓'},
  ru: {title:'monitor', emMail:'Эл. почта', emPass:'Пароль', emName:'Полное имя', emIn:'Войти', emReg:'Зарегистрироваться', emToReg:'Нет аккаунта? Регистрация по почте', emToIn:'Есть аккаунт? Войти', emForgot:'Забыли пароль', emOr:'или', emSent:'Письмо для сброса пароля отправлено на {e}. Проверьте и спам.', emNeedMail:'Сначала введите почту.', emVerify:'Мы отправили письмо для подтверждения на {e}. Нажмите ссылку в письме, затем «Проверить снова». Проверьте и спам.', emResend:'Отправить письмо ещё раз', emResent:'Отправлено ещё раз.', emNotYet:'Почта ещё не подтверждена. Нажмите ссылку в письме и попробуйте снова.', e_bad:'Неверная почта или пароль.', e_used:'Эта почта уже зарегистрирована. Войдите или нажмите «Забыли пароль».', e_weak:'Пароль должен быть не короче 6 символов.', e_mail:'Неверный адрес почты.', e_many:'Слишком много попыток. Попробуйте через несколько минут.', e_off:'Вход по почте ещё не включён. Обратитесь к менеджеру.', e_name:'Введите полное имя.', signIn:'Войти через Google', why:'Вход в приложение только с одобрения менеджера.', pending:'Ваш запрос отправлен. Приложением можно будет пользоваться после одобрения менеджером.', blocked:'Ваш доступ к приложению заблокирован. Обратитесь к менеджеру.', check:'Проверить снова', out:'Сменить пользователя', offline:'Нет подключения к интернету. Подключитесь один раз, чтобы войти.', err:'Не удалось войти. Попробуйте снова.', users:'Пользователи и права', role:'Роль', manager:'Менеджер', surveyor:'Геодезист', technician:'Техник', approve:'Одобрить', block:'Заблокировать', del:'Удалить', st_pending:'Ожидает одобрения', st_approved:'Одобрен', st_blocked:'Заблокирован', close:'Закрыть', me:'(вы)', none:'Нет пользователей', signedAs:'Вы вошли как {n}, {r}', manage:'Управление пользователями', logout:'Выйти', syOff:'Нет связи · всё сохраняется в телефоне', syPend:'Ждёт синхронизации', syN:'ждут: {n}', syDone:'Синхронизировано ✓'}
}[lang] || null;
const t = (k, v) => { let s = (TX || {})[k] || k; if (v) for (const n in v) s = s.split('{' + n + '}').join(v[n]); return s; };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROLES = ['manager', 'surveyor', 'technician'];
const CACHE = 'markAuth';   // last known approval, so the app works offline in the field
const cached = () => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) { return null; } };
const setCache = v => { try { v ? localStorage.setItem(CACHE, JSON.stringify(v)) : localStorage.removeItem(CACHE); } catch (e) {} };

// window.APP_USER = {name, role, roleLabel}: printed on the marked photo and in the exported list
// samuel 6.12: a manager can choose on the home screen to enter as manager, technician or surveyor (screens only; Firebase permissions stay those of the real role)
const VIEW_K = 'markViewAs';
window.APP_VIEW_AS = r => { try { r && r !== 'manager' ? localStorage.setItem(VIEW_K, r) : localStorage.removeItem(VIEW_K); } catch (e) {} if (window.APP_REAL_ROLE === 'manager' && window.APP_USER) setUser(window.APP_USER.name, 'manager'); };
function setUser(name, role){
  window.APP_REAL_ROLE = name ? (role || null) : null;
  if (name && role === 'manager') { let v = null; try { v = localStorage.getItem(VIEW_K); } catch (e) {} if (v === 'technician' || v === 'surveyor') role = v; }
  window.APP_ROLE = role || null;
  window.APP_USER = name ? {name, role, roleLabel:t(role || 'technician')} : null;
  window.dispatchEvent(new CustomEvent('appuser', {detail:window.APP_USER}));
}
if (cfg) start();

function css(){
  const s = document.createElement('style');
  s.textContent = `#gate,#uAdm{position:fixed;inset:0;z-index:100;background:#16181c;color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font:16px/1.5 Rubik,Arial,sans-serif;overflow:auto}
#gate[hidden],#uAdm[hidden]{display:none}
#gate .card{max-width:360px;width:100%;text-align:center;display:grid;gap:14px}
#gate h1{font-size:22px;margin:0}#gate p{margin:0;color:#c9ced6}
.gb{height:48px;border:0;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;padding:0 16px}
.gb.main{background:#d71f26;color:#fff}.gb.sec{background:#2f343b;color:#fff}
#uAdm{align-items:flex-start;background:rgba(0,0,0,.6)}
#uAdm .box{background:#fff;color:#16181c;border-radius:14px;max-width:560px;width:100%;padding:16px;display:grid;gap:10px}
#uAdm .hd{display:flex;align-items:center;gap:8px}#uAdm h2{flex:1;margin:0;font-size:19px}
.urow{border:1px solid #d9dde3;border-radius:10px;padding:10px;display:grid;gap:8px}
.urow .who{font-weight:700;word-break:break-all}.urow .em{font-size:13px;color:#5d636d;word-break:break-all}
.urow .ctl{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.urow select{height:40px;border:1px solid #c9ced6;border-radius:8px;font:inherit;padding:0 8px;background:#fff}
.urow button{height:40px;border:1px solid #c9ced6;border-radius:8px;background:#fff;font:inherit;padding:0 12px;cursor:pointer}
.urow button.ok{background:#1e9e3a;border-color:#1e9e3a;color:#fff}.urow button.bad{color:#d71f26}
.pill{font-size:13px;border-radius:999px;padding:2px 10px;background:#eef0f3}.pill.pending{background:#fff2c2}.pill.blocked{background:#ffd9d9}.pill.approved{background:#d9f5df}
#uInfo{display:grid;gap:6px}
#gEm{display:grid;gap:10px;text-align:start}#gEm[hidden]{display:none}
#gEm input{height:48px;border:1px solid #3a4048;border-radius:10px;background:#22262c;color:#fff;font:inherit;padding:0 12px;width:100%;box-sizing:border-box}
#gEm input[type=email],#gEm input[type=password]{direction:ltr;text-align:left}
.glk{background:none;border:0;color:#9fc3ff;font:inherit;font-size:15px;cursor:pointer;padding:4px;text-decoration:underline}
#gOr{color:#8a919b;font-size:14px}#gOr[hidden]{display:none}
#gNote{color:#ffd27a!important;font-size:15px}#gNote:empty{display:none}`;
  document.head.appendChild(s);
}

async function start(){
  css();
  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const gate = document.createElement('div'); gate.id = 'gate'; gate.dir = dir;
  gate.innerHTML = `<div class="card"><img src="icon-192.png" alt="" width="72" height="72" style="margin:0 auto;border-radius:16px"><h1>${esc(t('title'))}</h1><p id="gMsg"></p><form id="gEm" hidden novalidate><input id="gName" autocomplete="name" placeholder="${esc(t('emName'))}" hidden><input id="gMail" type="email" autocomplete="username" inputmode="email" placeholder="${esc(t('emMail'))}"><input id="gPass" type="password" autocomplete="current-password" placeholder="${esc(t('emPass'))}"><button class="gb main" id="gEmGo" type="submit">${esc(t('emIn'))}</button><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px"><button class="glk" id="gMode" type="button">${esc(t('emToReg'))}</button><button class="glk" id="gForgot" type="button">${esc(t('emForgot'))}</button></div></form><p id="gNote"></p><div id="gOr" hidden>${esc(t('emOr'))}</div><button class="gb sec" id="gIn" hidden>${esc(t('signIn'))}</button><button class="gb main" id="gCheck" hidden>${esc(t('check'))}</button><button class="gb sec" id="gResend" hidden>${esc(t('emResend'))}</button><button class="gb sec" id="gOut" hidden>${esc(t('out'))}</button></div>`;
  document.body.appendChild(gate);
  const $ = id => document.getElementById(id);
  const show = (msg, btns, note) => { gate.hidden = false; $('gMsg').textContent = msg; $('gNote').textContent = note || ''; ['gIn', 'gCheck', 'gOut', 'gResend'].forEach(b => $(b).hidden = !btns.includes(b)); $('gEm').hidden = $('gOr').hidden = !btns.includes('gIn'); };
  const c0 = cached();
  if (c0 && c0.status === 'approved') { gate.hidden = true; try { const pc = JSON.parse(localStorage.getItem('markProjShared') || 'null'); if (pc) window.APP_PROJECTS = pc; } catch (e) {} try { const tm = JSON.parse(localStorage.getItem('markTeam') || 'null'); if (tm) window.APP_TEAM = tm; } catch (e) {} setUser(c0.name, c0.role); } else show(t('why'), []);

  let fb;
  try {
    const [app, auth, fs] = await Promise.all([import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')]);
    fb = {app, auth, fs};
  } catch (e) {
    if (!(c0 && c0.status === 'approved')) show(t('offline'), []);
    return;
  }
  const app = fb.app.initializeApp(cfg), auth = fb.auth.getAuth(app);
  // working without signal (tunnels): Firestore keeps a copy on the phone, so reads work and every write waits in a queue there
  // (it survives closing the app) and goes out by itself when the signal is back
  let db; try { db = fb.fs.initializeFirestore(app, {localCache:fb.fs.persistentLocalCache({tabManager:fb.fs.persistentMultipleTabManager()})}); } catch (e) { db = fb.fs.getFirestore(app); }
  const {doc, getDoc, collection, getDocs, serverTimestamp, onSnapshot, arrayUnion, arrayRemove, query, where} = fb.fs;
  // a write offline only resolves once the server has it, so screens would wait; after 2.5 s it counts as saved (it is, in the queue)
  let pend = 0, waitOld = false, syT = null, wasPend = false, pendAt = 0;
  // a write the server refuses (no permission, rules not pasted, bad data) is reported to the app instead of failing quietly
  const writeErr = e => { try { window.dispatchEvent(new CustomEvent('appwriteerr', {detail:{code:(e && e.code) || '', msg:(e && e.message) || ''}})); } catch (x) {} };
  const track = p => { if (!pend) { pendAt = Date.now(); setTimeout(syncUi, 1600); } pend++; syncUi(); const done = () => { pend = Math.max(0, pend - 1); syncUi(); }; p.then(done, e => { done(); writeErr(e); }); return Promise.race([p, new Promise(r => setTimeout(r, 2500))]); };
  const setDoc = (...a) => track(fb.fs.setDoc(...a)), updateDoc = (...a) => track(fb.fs.updateDoc(...a)), deleteDoc = (...a) => track(fb.fs.deleteDoc(...a));
  const addDoc = (c, d) => { const r = doc(c); return track(fb.fs.setDoc(r, d)).then(() => r); };
  function syncUi(){
    let el = document.getElementById('syncPill');
    if (!el) { el = document.createElement('div'); el.id = 'syncPill'; el.setAttribute('role', 'status'); document.body.appendChild(el); const st = document.createElement('style'); st.textContent = '#syncPill{position:fixed;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:90;pointer-events:none;font:600 13px/1.3 Rubik,Arial,sans-serif;padding:5px 12px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:nowrap;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}#syncPill[hidden]{display:none}#syncPill.off{background:#3a3f47;color:#fff}#syncPill.pend{background:#f59e0b;color:#1b1300}#syncPill.ok{background:#1e9e3a;color:#fff}'; document.head.appendChild(st); }
    const off = !navigator.onLine, waiting = (pend > 0 && Date.now() - pendAt > 1500) || waitOld, n = pend ? ' · ' + t('syN', {n:pend}) : '';
    window.APP_SYNC = {online:!off, pending:pend, waiting};
    clearTimeout(syT);
    if (off) { el.className = 'off'; el.textContent = '📴 ' + t('syOff') + n; el.hidden = false; }
    else if (waiting) { el.className = 'pend'; el.textContent = '⏳ ' + t('syPend') + n; el.hidden = false; }
    else if (wasPend && !pend) { el.className = 'ok'; el.textContent = t('syDone'); el.hidden = false; syT = setTimeout(() => { el.hidden = true; }, 2500); }
    else el.hidden = true;
    if (off || waiting) wasPend = true; else if (!pend) wasPend = false;
    window.dispatchEvent(new CustomEvent('appsync'));
  }
  // writes queued before the app was closed are not counted above: ask Firestore whether anything is still waiting
  function checkOld(){ let done = false; const w = fb.fs.waitForPendingWrites ? fb.fs.waitForPendingWrites(db) : Promise.resolve(); w.then(() => { done = true; if (waitOld) { waitOld = false; syncUi(); } }, () => { done = true; }); setTimeout(() => { if (!done) { waitOld = true; syncUi(); } }, 1200); }
  window.addEventListener('online', () => { syncUi(); checkOld(); }); window.addEventListener('offline', syncUi);
  syncUi();
  /* shared project list: everyone approved reads it, manager/surveyor change it (also enforced in firestore.rules) */
  let unsubP = null;
  const pid = n => encodeURIComponent(n).slice(0, 700);
  const TEAM_ID = '_team_', GONE_ID = '_gone_', RULES_V = 'v110';
  function watchProjects(){
    if (unsubP) return;
    unsubP = onSnapshot(collection(db, 'projects'), snap => {
      const o = {}, ar = {}, cp = {}, mt = {}; snap.docs.forEach(d => { const x = d.data(); if (d.id === GONE_ID) { window.APP_PJGONE = Array.isArray(x.names) ? x.names : []; return; } if (d.id === TEAM_ID || d.id === '__team__') { window.APP_TEAM = Array.isArray(x.team) ? x.team : []; try { localStorage.setItem('markTeam', JSON.stringify(window.APP_TEAM)); } catch (e) {} window.dispatchEvent(new CustomEvent('appteam')); return; } if (x.name) { o[x.name] = Array.isArray(x.stations) ? x.stations : []; ar[x.name] = Array.isArray(x.areas) ? x.areas : []; cp[x.name] = +x.dayCap || 0; mt[x.name] = {sv:x.sv === true, by:x.by || '', byName:x.byName || '', svA:Array.isArray(x.survAreas) ? x.survAreas : []}; } });
      window.APP_PROJECTS = o; window.APP_AREAS = ar; window.APP_CAPS = cp; window.APP_PJMETA = mt; try { localStorage.setItem('markProjShared', JSON.stringify(o)); localStorage.setItem('markAreas', JSON.stringify(ar)); } catch (e) {}
      window.dispatchEvent(new CustomEvent('appprojects'));
    }, () => {});
  }
  // samuel 6.12: what a manager created, technicians and surveyors only see. A surveyor may add a project, a station and an area
  // (marked sv / survAreas so the managers are told and can rename it), and may remove only an area or project they added themselves.
  function projOps(role){
    if (role === 'surveyor') { const M = () => window.APP_PJMETA || {}, mine = n => (M()[n] || {}).sv && (M()[n] || {}).by === auth.currentUser?.uid, has = n => !!(window.APP_PROJECTS && n in window.APP_PROJECTS);
      window.APP_PROJ = {sv:true, mine, mineArea:(n, a) => ((M()[n] || {}).svA || []).includes(a),
        add: n => has(n) ? Promise.resolve() : setDoc(doc(db, 'projects', pid(n)), {name:n, by:auth.currentUser?.uid || '', byName:me ? me.name : '', sv:true, at:serverTimestamp()}).catch(() => {}),
        addSt: (n, st) => (has(n) ? updateDoc(doc(db, 'projects', pid(n)), {stations:arrayUnion(st)}) : setDoc(doc(db, 'projects', pid(n)), {name:n, by:auth.currentUser?.uid || '', byName:me ? me.name : '', sv:true, at:serverTimestamp(), stations:[st]})).catch(() => {}),
        addArea: (n, a) => (has(n) ? updateDoc(doc(db, 'projects', pid(n)), {areas:arrayUnion(a), survAreas:arrayUnion(a)}) : setDoc(doc(db, 'projects', pid(n)), {name:n, by:auth.currentUser?.uid || '', byName:me ? me.name : '', sv:true, at:serverTimestamp(), areas:[a], survAreas:[a]})).catch(() => {}),
        delArea: (n, a) => updateDoc(doc(db, 'projects', pid(n)), {areas:arrayRemove(a), survAreas:arrayRemove(a)}).catch(() => {}),
        del: n => mine(n) ? deleteDoc(doc(db, 'projects', pid(n))).catch(() => {}) : Promise.resolve(),
        delSt: () => Promise.resolve(), setCap: () => Promise.resolve()};
      return; }
    window.APP_PROJ = ['manager'].includes(role) ? {
      // manager: accept what a surveyor added (it becomes the manager's), rename an area
      ack: n => updateDoc(doc(db, 'projects', pid(n)), {sv:false}).catch(() => {}),
      // deleted or renamed-away project names, shared by every manager's phone so old tasks don't bring them back
      gone: (n, on) => setDoc(doc(db, 'projects', GONE_ID), {names:on ? arrayUnion(n) : arrayRemove(n)}, {merge:true}).catch(() => {}),
      get: n => getDoc(doc(db, 'projects', pid(n))).then(d => d.exists() ? d.data() : null).catch(() => null),
      put: (n, d) => setDoc(doc(db, 'projects', pid(n)), {...d, name:n}, {merge:true}).catch(() => {}),
      ackArea: (n, a) => updateDoc(doc(db, 'projects', pid(n)), {survAreas:arrayRemove(a)}).catch(() => {}),
      renArea: (n, a, b) => { const A = ((window.APP_AREAS || {})[n] || []).map(x => x === a ? b : x); return updateDoc(doc(db, 'projects', pid(n)), {areas:A, survAreas:arrayRemove(a)}).catch(() => {}); },
      add: n => setDoc(doc(db, 'projects', pid(n)), {name:n, by:auth.currentUser?.uid || '', at:serverTimestamp()}, {merge:true}).catch(() => {}),
      addSt: (n, st) => setDoc(doc(db, 'projects', pid(n)), {name:n, stations:arrayUnion(st)}, {merge:true}).catch(() => {}),
      del: n => getDocs(collection(db, 'projects')).then(q => Promise.all(q.docs.filter(x => x.id === pid(n) || (x.id !== TEAM_ID && x.id !== GONE_ID && x.data().name === n)).map(x => deleteDoc(doc(db, 'projects', x.id))))).catch(() => deleteDoc(doc(db, 'projects', pid(n))).catch(() => {})),
      delSt: (n, st) => updateDoc(doc(db, 'projects', pid(n)), {stations:arrayRemove(st)}).catch(() => {}),
      // work areas inside a project (e.g. North Portal, Bar Ilan)
      addArea: (n, a) => setDoc(doc(db, 'projects', pid(n)), {name:n, areas:arrayUnion(a)}, {merge:true}).catch(() => {}),
      delArea: (n, a) => updateDoc(doc(db, 'projects', pid(n)), {areas:arrayRemove(a)}).catch(() => {}),
      // most survey measurements per day in this project (0 = no limit)
      setCap: (n, c) => setDoc(doc(db, 'projects', pid(n)), {name:n, dayCap:c}, {merge:true}).catch(() => {}),
      // rename: move the project document, then point stations and installed instruments at the new name
      rename: async (o, n) => {
        const P = (await getDocs(collection(db, 'projects'))).docs.filter(x => x.id === pid(o) || (x.id !== TEAM_ID && x.id !== GONE_ID && x.data().name === o)), d = Object.assign({}, ...P.map(x => x.data()));
        await setDoc(doc(db, 'projects', pid(n)), {...d, name:n}, {merge:true}); await Promise.all(P.filter(x => x.id !== pid(n)).map(x => deleteDoc(doc(db, 'projects', x.id))));
        for (const c of ['stations', 'installs']) { try { const q = await getDocs(collection(db, c)); await Promise.all(q.docs.filter(x => x.data().project === o).map(x => updateDoc(doc(db, c, x.id), {project:n}))); } catch (e) {} }
      }
    } : null;
  }
  let me = null, isAdmin = false;

  $('gIn').onclick = async () => {
    const p = new fb.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
    try { await fb.auth.signInWithPopup(auth, p); }
    catch (e) {
      if (e && /popup-blocked|operation-not-supported/.test(e.code || '')) { try { await fb.auth.signInWithRedirect(auth, p); return; } catch (e2) {} }
      if (e && /popup-closed|cancelled-popup/.test(e.code || '')) return;
      show(t('err') + (e && e.code ? ` (${e.code})` : ''), ['gIn']);
    }
  };
  // email + password: register (name, email, password), sign in, forgot password. A new account must verify its email
  // before it is checked for approval, so nobody can claim a teammate's invite with an address that isn't theirs.
  try { auth.languageCode = lang; } catch (e) {}
  let reg = false;
  const emErr = e => { const c = (e && e.code) || ''; return /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? t('e_bad') : /email-already-in-use/.test(c) ? t('e_used') : /weak-password/.test(c) ? t('e_weak') : /invalid-email|missing-email/.test(c) ? t('e_mail') : /too-many-requests/.test(c) ? t('e_many') : /operation-not-allowed|admin-restricted/.test(c) ? t('e_off') : t('err') + (c ? ` (${c})` : ''); };
  const note = m => { $('gNote').textContent = m || ''; };
  $('gMode').onclick = () => { reg = !reg; $('gName').hidden = !reg; $('gEmGo').textContent = t(reg ? 'emReg' : 'emIn'); $('gMode').textContent = t(reg ? 'emToIn' : 'emToReg'); $('gPass').autocomplete = reg ? 'new-password' : 'current-password'; note(''); };
  $('gEm').onsubmit = async ev => {
    ev.preventDefault();
    const em = $('gMail').value.trim(), pw = $('gPass').value, nm = $('gName').value.trim();
    if (!em) return note(t('e_mail')); if (reg && !nm) return note(t('e_name')); if (pw.length < 6) return note(t('e_weak'));
    $('gEmGo').disabled = true; note('');
    try {
      if (reg) {
        const r = await fb.auth.createUserWithEmailAndPassword(auth, em, pw);
        try { await fb.auth.updateProfile(r.user, {displayName:nm}); } catch (e) {}
        try { await fb.auth.sendEmailVerification(r.user); } catch (e) {}
      } else await fb.auth.signInWithEmailAndPassword(auth, em, pw);
    } catch (e) { note(emErr(e)); }
    $('gEmGo').disabled = false;
  };
  $('gForgot').onclick = async () => {
    const em = $('gMail').value.trim(); if (!em) { note(t('emNeedMail')); $('gMail').focus(); return; }
    try { await fb.auth.sendPasswordResetEmail(auth, em); note(t('emSent', {e:em})); } catch (e) { note(emErr(e)); }
  };
  $('gResend').onclick = async () => { const u = auth.currentUser; if (!u) return; try { await fb.auth.sendEmailVerification(u); $('gNote').textContent = t('emResent'); } catch (e) { $('gNote').textContent = emErr(e); } };
  $('gOut').onclick = () => { setCache(null); fb.auth.signOut(auth); };
  // after tapping the link in the email the token still says "not verified" until it is refreshed
  $('gCheck').onclick = async () => { const u = auth.currentUser; if (u && !u.emailVerified) { try { await u.reload(); if (auth.currentUser.emailVerified) await auth.currentUser.getIdToken(true); } catch (e) {} } check(auth.currentUser, true); };
  fb.auth.getRedirectResult(auth).catch(() => {});

  async function check(u, again){
    if (!u) { stopSync(); setCache(null); if (unsubP) { unsubP(); unsubP = null; } window.APP_PROJECTS = null; window.APP_PROJ = null; setUser(null); removeMenu(); show(t('why'), ['gIn']); return; }
    if (!u.emailVerified && (u.providerData || []).some(p => p.providerId === 'password')) {
      stopSync(); setUser(null); removeMenu();
      show(t('emVerify', {e:u.email || ''}), ['gCheck', 'gResend', 'gOut'], again === true ? t('emNotYet') : '');
      return;
    }
    const ref = doc(db, 'users', u.uid);
    let d;
    // samuel 9.12 (review): on a slow line the role must come from the server. Writes here skip the 2.5 s "counts as saved" shortcut,
    // and a copy on the phone that the server has not confirmed yet is never trusted
    const srv = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms || 20000))]);
    const put = data => srv(fb.fs.setDoc(ref, data));
    try {
      let snap = await getDoc(ref);
      if (snap.exists() && snap.metadata && snap.metadata.hasPendingWrites) snap = await srv(fb.fs.getDocFromServer(ref));
      if (snap.exists()) d = snap.data();
      else {
        const base = {email:u.email || '', name:u.displayName || '', at:serverTimestamp()};
        // a team member the manager added by email is approved with the role the manager chose
        let inv = null; try { const s2 = await srv(getDoc(doc(db, 'invites', String(u.email || '').toLowerCase())), 10000); if (s2.exists()) inv = s2.data(); } catch (e2) {}
        if (inv && inv.role) { await put({...base, name:inv.name || base.name, status:'approved', role:inv.role}); d = {status:'approved', role:inv.role, name:inv.name || ''}; }
        else {
          // the owner's account is approved as manager by the security rules; everyone else starts as pending
          let own = false; try { await put({...base, status:'approved', role:'manager'}); own = true; } catch (e3) { if (e3 && e3.message === 'slow') throw e3; }
          if (own) d = {status:'approved', role:'manager'};
          else { await put({...base, status:'pending'}); d = {status:'pending'}; }
        }
      }
    } catch (e) {
      const c = cached();
      if (c && c.uid === u.uid && c.status === 'approved') d = {status:'approved', role:c.role || null, name:c.name || ''};
      else { show(t('offline'), ['gCheck', 'gOut']); return; }
    }
    // the name shown on outputs is the one the manager keeps in users/{uid}; workers cannot change it
    const nm = d.name || u.displayName || u.email || '';
    setCache({uid:u.uid, status:d.status, role:d.role || null, name:nm});
    me = {uid:u.uid, name:nm, role:d.role || null};
    if (d.status === 'approved') {
      projOps(d.role || 'technician'); watchProjects(); setUser(me.name, d.role || 'technician'); gate.hidden = true;
      // offline the list comes from the phone's copy and proves nothing, so the last known answer is used
      // only a manager can list the users; a worker skips the check instead of waiting for the server to refuse it
      if (d.role !== 'manager') isAdmin = false;
      else { try { const q = await getDocs(collection(db, 'users')); isAdmin = q.metadata && q.metadata.fromCache ? !!(cached() || {}).admin : true; } catch (e) { isAdmin = !!(cached() || {}).admin && !navigator.onLine; } }
      setCache({...(cached() || {}), admin:isAdmin});
      addMenu(); fieldSync(u); mgrOps(isAdmin); checkOld();
    } else {
      setUser(null); removeMenu();
      show(d.status === 'blocked' ? t('blocked') : t('pending'), d.status === 'blocked' ? ['gOut'] : ['gCheck', 'gOut']);
    }
  }
  fb.auth.onAuthStateChanged(auth, check);

  /* what I took and where I go (field/{uid}); the manager may change it, and the app takes the change */
  let unsubF = null, unsubM = [], unsubC = null, unsubS = null, unsubPool = null;
  function stopSync(){ if (unsubPool) { unsubPool(); unsubPool = null; } window.APP_POOL = null; window.APP_POOL_O = null; window.APP_LAB = null; window.APP_LAB_L = null; window.APP_SER = null; window.APP_DUPREQ = null; if (unsubC) { unsubC(); unsubC = null; } window.APP_CREW = null; if (unsubF) { unsubF(); unsubF = null; } unsubM.forEach(f => f()); unsubM = []; window.APP_FIELD = null; window.APP_MGR = null; window.APP_INST = null; window.APP_OFFICE = null; window.APP_OFFICE_L = null; window.APP_IDEAS = null; window.APP_IDEAS_L = null; window.APP_SEISDEV = null; window.APP_SEISDEV_L = null; window.APP_IDEAS_ALL = false; if (unsubS) { unsubS(); unsubS = null; } window.APP_STN = null; window.APP_STATIONS = null; }
  function fieldSync(u){
    if (unsubF) return; const fref = doc(db, 'field', u.uid);
    window.APP_FIELD = {push: data => setDoc(fref, {...data, name:me.name, role:me.role || 'technician', by:u.uid, updatedAt:Date.now()}, {merge:true}).catch(() => {})};
    // teaming up: each person publishes their project and crew (crews/{uid}); everyone approved can read them
    window.APP_FILES = {get: async id => {
      const m = await getDoc(doc(db, 'files', id)); if (!m.exists()) return null; const x = m.data(), parts = [];
      for (let i = 0; i < x.parts; i++) { const p = await getDoc(doc(db, 'files', id, 'parts', String(i))); const s = atob(p.data().d), a = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) a[k] = s.charCodeAt(k); parts.push(a); }
      return new Blob(parts, {type:x.type});
    }};
    // installed instruments (load cells, seismographs...): one doc each, the manager sees them by project and area
    const sentK = 'markInstSent', sent = (() => { try { return JSON.parse(localStorage.getItem(sentK) || '{}'); } catch (e) { return {}; } })();
    const hsh = o => { const j = JSON.stringify(o); let h = 0; for (let i = 0; i < j.length; i++) h = (h * 31 + j.charCodeAt(i)) | 0; return String(h); };
    window.APP_INST = {put: (id, d) => { const h = hsh(d); if (sent[id] === h) return Promise.resolve(); sent[id] = h; try { localStorage.setItem(sentK, JSON.stringify(sent)); } catch (e) {} return setDoc(doc(db, 'installs', id), {...d, by:u.uid, byName:me.name, updatedAt:Date.now()}, {merge:true}).catch(() => { delete sent[id]; }); }, del: id => { delete sent[id]; try { localStorage.setItem(sentK, JSON.stringify(sent)); } catch (e) {} return deleteDoc(doc(db, 'installs', id)).catch(() => {}); }};
    // survey stations: everyone approved reads them; surveyors add and mark measured, the manager sets frequency (firestore.rules)
    window.APP_UID = u.uid; setTimeout(() => window.dispatchEvent(new CustomEvent('appinstready')));
    window.APP_STN = {add: d => addDoc(collection(db, 'stations'), {...d, by:u.uid, byName:me ? me.name : '', at:Date.now(), ...(window.APP_REAL_ROLE === 'manager' ? {} : {sv:true})}), upd: (id, d) => updateDoc(doc(db, 'stations', id), d), del: id => deleteDoc(doc(db, 'stations', id))};
    unsubS = onSnapshot(collection(db, 'stations'), s => { window.APP_STATIONS = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('appstations')); }, () => {});
    // open tasks: orange ones (pool) everyone approved sees and a free worker may take; red ones (poolMgr) only managers see
    const pc = c => c === 'red' ? 'poolMgr' : 'pool';
    window.APP_POOL = {
      add: d => addDoc(collection(db, pc(d.color)), {...d, takenBy:'', takenName:'', takenAt:0, by:u.uid, at:Date.now()}),
      upd: (x, d) => { const n = {...x, ...d}; delete n.id; if ((d.color || x.color) === x.color) return updateDoc(doc(db, pc(x.color), x.id), d); return setDoc(doc(db, pc(n.color), x.id), n).then(() => deleteDoc(doc(db, pc(x.color), x.id))); },
      del: x => deleteDoc(doc(db, pc(x.color), x.id)),
      take: x => updateDoc(doc(db, 'pool', x.id), {takenBy:u.uid, takenName:me.name, takenAt:Date.now()}),
      drop: x => updateDoc(doc(db, 'pool', x.id), {takenBy:'', takenName:'', takenAt:0})
    };
    // samuel 7.12: instruments returned to the department for a lab check; the worker sends, a manager approves back to stock
    window.APP_LAB = {add: d => addDoc(collection(db, 'labcheck'), {...d, by:u.uid, byName:me.name || '', at:Date.now(), status:'pending'}), upd: (id, d) => updateDoc(doc(db, 'labcheck', id), d), del: id => deleteDoc(doc(db, 'labcheck', id))};
    // samuel 7.12: one index doc per installed instrument (kind + serial), so an installer sees if it is already installed elsewhere; a second install waits for a manager (dupReq)
    window.APP_SER = {get: k => getDoc(doc(db, 'serials', k)).then(d => d.exists() ? d.data() : null).catch(() => null),
      put: (k, d) => setDoc(doc(db, 'serials', k), {byName:me.name || '', at:Date.now(), ...d, by:u.uid}).catch(() => {}),
      drop: (k, inst) => getDoc(doc(db, 'serials', k)).then(d => { if (d.exists() && d.data().inst === inst) return deleteDoc(doc(db, 'serials', k)); }).catch(() => {}),
      req: d => addDoc(collection(db, 'dupReq'), {...d, by:u.uid, byName:me.name || '', at:Date.now(), status:'pending'}),
      upd: (id, d) => updateDoc(doc(db, 'dupReq', id), d), del: id => deleteDoc(doc(db, 'dupReq', id)),
      // a manager writes an index row on behalf of the installer (approving a second install, or indexing old installs)
      give: (k, d) => setDoc(doc(db, 'serials', k), d).catch(() => {}),
      all: () => getDocs(collection(db, 'serials')).then(q => q.docs.map(d => ({...d.data(), k:d.id}))).catch(() => []), wipe: k => deleteDoc(doc(db, 'serials', k)).catch(() => {})};
    const dupPub = s => { window.APP_DUPREQ = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('appdupreq')); };
    let unsubD = onSnapshot(me.role === 'manager' ? collection(db, 'dupReq') : query(collection(db, 'dupReq'), where('by', '==', u.uid)), dupPub, () => { unsubD = onSnapshot(query(collection(db, 'dupReq'), where('by', '==', u.uid)), dupPub, () => {}); });
    unsubM.push(() => unsubD && unsubD());
    const labPub = s => { window.APP_LAB_L = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('applab')); };
    let unsubL = onSnapshot(me.role === 'manager' ? collection(db, 'labcheck') : query(collection(db, 'labcheck'), where('by', '==', u.uid)), labPub, () => { unsubL = onSnapshot(query(collection(db, 'labcheck'), where('by', '==', u.uid)), labPub, () => {}); });
    unsubM.push(() => unsubL && unsubL());
    unsubPool = onSnapshot(collection(db, 'pool'), s => { window.APP_POOL_O = s.docs.map(x => ({...x.data(), id:x.id, color:'orange'})); window.dispatchEvent(new CustomEvent('apppool')); }, () => {});
    window.APP_CREW = {publish: d => setDoc(doc(db, 'crews', u.uid), {...d, name:me.name, at:Date.now()}).catch(() => {})};
    unsubC = onSnapshot(collection(db, 'crews'), s => { window.APP_CREWS = s.docs.filter(x => x.id !== u.uid).map(x => ({id:x.id, ...x.data()})); window.dispatchEvent(new CustomEvent('appcrews')); }, () => {});
    unsubF = onSnapshot(fref, s => { if (!s.exists()) return; const f = s.data(); window.dispatchEvent(new CustomEvent('appfield', {detail:{...f, by:f.by === u.uid ? 'self' : f.by}})); }, () => {});
  }
  /* manager board data: team (users + invites), field docs, instruments */
  function mgrOps(on){
    if (!on || window.APP_MGR) return;
    const st = {users:[], invites:[], field:{}, inst:[], installs:[], poolR:[]}, subs = new Set();
    const view = () => {
      const emails = new Set(st.users.map(x => String(x.email || '').toLowerCase()));
      const team = st.users.filter(x => x.status === 'approved').map(x => ({id:x.id, name:x.name || x.email, email:x.email || '', role:x.role || 'technician', pending:false}))
        .concat(st.invites.filter(x => !emails.has(x.id)).map(x => ({id:'inv:' + x.id, name:x.name || x.id, email:x.id, role:x.role || 'technician', pending:true})));
      return {live:true, team, field:st.field, inst:st.inst, installs:st.installs, poolR:st.poolR, trash:st.trash || []};
    };
    const emit = () => subs.forEach(f => f(view()));
    // names of approved staff, published where every approved user can read them (projects/_team_; Firestore refuses ids like __team__, so the old one never saved), for the "going with" picker
    let lastTeam = '';
    const pubTeam = () => { const em = new Set(st.users.map(x => String(x.email || '').toLowerCase())); const tm = st.users.filter(x => x.status === 'approved').map(x => ({id:x.id, name:x.name || x.email || '', role:x.role || 'technician'})).concat(st.invites.filter(x => !em.has(x.id)).map(x => ({id:'inv:' + x.id, name:x.name || x.id, role:x.role || 'technician'}))).filter(x => x.name).sort((a, b) => a.name.localeCompare(b.name)); const j = JSON.stringify(tm); if (j === lastTeam) return; lastTeam = j; setDoc(doc(db, 'projects', TEAM_ID), {team:tm}).catch(() => {}); };
    unsubM.push(onSnapshot(collection(db, 'users'), s => { st.users = s.docs.map(x => ({id:x.id, ...x.data()})); window.APP_USERS_PEND = st.users.filter(x => x.status === 'pending').length; emit(); pubTeam(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'invites'), s => { st.invites = s.docs.map(x => ({id:x.id, ...x.data()})); emit(); pubTeam(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'field'), s => { const o = {}; s.docs.forEach(x => { o[x.id] = x.data(); }); st.field = o; emit(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'installs'), s => { st.installs = s.docs.map(x => ({...x.data(), id:x.id})); emit(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'trash'), s => { st.trash = s.docs.map(x => ({...x.data(), id:x.id})); emit(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'poolMgr'), s => { st.poolR = s.docs.map(x => ({...x.data(), id:x.id, color:'red'})); emit(); }, () => {}));
    unsubM.push(onSnapshot(collection(db, 'instruments'), s => { st.inst = s.docs.map(x => ({...x.data(), id:x.id})); emit(); }, () => {}));
    // seismographs: battery levels imported from the Honeycomb battery report, and the project each one belongs to (managers only)
    unsubM.push(onSnapshot(collection(db, 'seisDev'), s => { window.APP_SEISDEV_L = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('appseisdev')); }, () => {}));
    window.APP_SEISDEV = {put: (id, d) => setDoc(doc(db, 'seisDev', id), {...d, by:me.uid}, {merge:true})};
    // office (vehicles, certifications): managers only
    unsubM.push(onSnapshot(collection(db, 'office'), s => { window.APP_OFFICE_L = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('appoffice')); }, () => {}));
    // suggestions for improving the app: the owner reads them all (the rules let only the owner list the whole collection); other managers read their own
    const idPub = s => { window.APP_IDEAS_L = s.docs.map(x => ({...x.data(), id:x.id})); window.dispatchEvent(new CustomEvent('appideas')); };
    let unsubI = onSnapshot(collection(db, 'ideas'), s => { window.APP_IDEAS_ALL = true; idPub(s); }, () => { window.APP_IDEAS_ALL = false; unsubI = onSnapshot(query(collection(db, 'ideas'), where('by', '==', me.uid)), idPub, () => {}); });
    unsubM.push(() => unsubI && unsubI());
    window.APP_IDEAS = {
      add: d => addDoc(collection(db, 'ideas'), {...d, by:me.uid, byName:me.name || '', at:Date.now(), status:'new'}),
      upd: (id, d) => updateDoc(doc(db, 'ideas', id), d),
      del: id => deleteDoc(doc(db, 'ideas', id))
    };
    window.APP_OFFICE = {
      add: d => addDoc(collection(db, 'office'), {...d, by:me.uid, at:Date.now()}),
      upd: (id, d) => updateDoc(doc(db, 'office', id), d),
      del: id => deleteDoc(doc(db, 'office', id))
    };
    const inv = id => id.startsWith('inv:') ? id.slice(4) : null;
    window.APP_MGR = {
      // samuel 6.12: a manager deletes an installed instrument (the rules allow managers only, besides the installer)
      delInstall: id => deleteDoc(doc(db, 'installs', id)),
      getInstall: id => getDoc(doc(db, 'installs', id)).then(d => d.exists() ? d.data() : null),
      putInstall: (id, d) => setDoc(doc(db, 'installs', id), d),
      // change one worker's task list from what the server has now, not from this phone's copy, so two managers don't overwrite each other
      editTasks: async (id, fn) => {
        const r = doc(db, 'field', id), stamp = {by:me.uid, updatedAt:Date.now()};
        if (fb.fs.runTransaction && navigator.onLine) { try { return await fb.fs.runTransaction(db, async tx => { const d = await tx.get(r), L = fn(((d.exists() ? d.data() : {}).tasks) || []); tx.set(r, {tasks:L, ...stamp}, {merge:true}); return L; }); } catch (e) { if (e && /permission/i.test(e.code || '')) { writeErr(e); throw e; } } }
        let cur = (st.field[id] || {}).tasks || []; try { const d = await fb.fs.getDocFromServer(r); cur = (d.data() || {}).tasks || []; } catch (e) {}
        const L = fn(cur); await setDoc(r, {tasks:L, ...stamp}, {merge:true}); return L;
      },
      // recycle bin: what a manager deleted is kept 30 days and can be put back
      trashPut: d => addDoc(collection(db, 'trash'), {...d, at:Date.now(), by:me.uid, byName:me.name || ''}).catch(() => {}),
      trashDel: id => deleteDoc(doc(db, 'trash', id)),
      // are the pasted Firestore rules this version's? (an old paste refuses this read)
      rulesOk: () => getDoc(doc(db, 'rulesCheck', RULES_V)).then(() => true, e => /permission/i.test((e && e.code) || '') ? false : null),
      watch(cb){ subs.add(cb); cb(view()); return () => subs.delete(cb); },
      addMember: m => setDoc(doc(db, 'invites', m.email.toLowerCase()), {name:m.name, role:m.role, by:me.uid, at:serverTimestamp()}),
      updMember: (id, p) => inv(id) ? updateDoc(doc(db, 'invites', inv(id)), p) : updateDoc(doc(db, 'users', id), p.name ? {name:p.name} : {role:p.role}).then(() => { if (id === me.uid && p.name) { me.name = p.name; setUser(me.name, me.role); } }),
      delMember: async id => { if (inv(id)) return deleteDoc(doc(db, 'invites', inv(id)));
        const x = st.users.find(y => y.id === id), em = String((x && x.email) || '').toLowerCase();
        await updateDoc(doc(db, 'users', id), {status:'blocked'}); if (em) await deleteDoc(doc(db, 'invites', em)).catch(() => {}); },
      // samuel 9.12: sick notes uploaded by v109 are deleted from the app (parts first, then the file)
      delFile: async id => { const m = await getDoc(doc(db, 'files', id)); const n = m.exists() ? m.data().parts || 0 : 0;
        for (let i = 0; i < n; i++) await deleteDoc(doc(db, 'files', id, 'parts', String(i))); if (m.exists()) await deleteDoc(doc(db, 'files', id)); },
      setField: (id, p) => setDoc(doc(db, 'field', id), {...p, by:me.uid, updatedAt:Date.now()}, {merge:true}),
      addInst: x => addDoc(collection(db, 'instruments'), {...x, at:serverTimestamp()}),
      delInst: id => deleteDoc(doc(db, 'instruments', id)),
      updInst: (id, p) => updateDoc(doc(db, 'instruments', id), p),
      // plan files: kept in Firestore in parts of 600 KB (free plan, no Storage bucket needed)
      putFile: async f => {
        const buf = new Uint8Array(await f.arrayBuffer()), PART = 512 * 1024, n = Math.ceil(buf.length / PART) || 1, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
        const wait = (pr, what) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout ' + what), {code:'timeout'})), 90000))]);
        for (let i = 0; i < n; i++) await wait(setDoc(doc(db, 'files', id, 'parts', String(i)), {d:b64(buf.subarray(i * PART, (i + 1) * PART))}), 'part ' + (i + 1) + '/' + n);
        const meta = {name:f.name, type:f.type || '', size:f.size, parts:n, by:me.uid, at:Date.now()};
        await wait(setDoc(doc(db, 'files', id), meta), 'meta'); return {id, name:f.name, size:f.size, type:f.type || ''};
      }
    };
    window.dispatchEvent(new CustomEvent('appmgr'));
  }

  /* menu entry: who is signed in, and the user manager for managers */
  function removeMenu(){ document.getElementById('uInfo')?.remove(); window.APP_ADMIN = null; }
  function addMenu(){
    removeMenu();
    const sheet = document.querySelector('#sheet .hint[style*="text-align:center"]'); if (!sheet) return;
    const box = document.createElement('section'); box.id = 'uInfo'; box.dir = dir;
    box.innerHTML = `<p class="hint">${esc(t('signedAs', {n:me.name, r:t(me.role || 'technician')}))}</p><div class="row">${isAdmin ? `<button class="ib main" id="uOpen">${esc(t('manage'))}</button>` : ''}<button class="ib" id="uLogout">${esc(t('logout'))}</button></div>`;
    sheet.parentNode.insertBefore(box, sheet);
    if (isAdmin) $('uOpen').onclick = openAdmin;
    // the same users screen is also opened from Management (the ☰ menu is only on the marking screen)
    window.APP_ADMIN = isAdmin ? openAdmin : null; window.dispatchEvent(new CustomEvent('appadmin'));
    $('uLogout').onclick = () => { setCache(null); fb.auth.signOut(auth); };
  }

  async function openAdmin(){
    let ov = $('uAdm'); if (!ov) { ov = document.createElement('div'); ov.id = 'uAdm'; ov.dir = dir; document.body.appendChild(ov); }
    ov.hidden = false;
    const snap = await getDocs(collection(db, 'users'));
    const order = {pending:0, approved:1, blocked:2};
    const users = snap.docs.map(x => ({id:x.id, ...x.data()})).sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3) || String(a.name).localeCompare(String(b.name)));
    ov.innerHTML = `<div class="box"><div class="hd"><h2>${esc(t('users'))}</h2><button class="gb sec" style="height:40px" id="uClose">${esc(t('close'))}</button></div>${users.length ? users.map(u => `<div class="urow" data-id="${esc(u.id)}"><div><span class="who">${esc(u.name || u.email)}</span> ${u.id === me.uid ? esc(t('me')) : ''} <span class="pill ${esc(u.status)}">${esc(t('st_' + u.status))}</span></div><div class="em">${esc(u.email)}</div><div class="ctl"><label>${esc(t('role'))} <select data-role>${ROLES.map(r => `<option value="${r}"${(u.role || 'technician') === r ? ' selected' : ''}>${esc(t(r))}</option>`).join('')}</select></label>${u.id === me.uid ? '' : `${u.status !== 'approved' ? `<button class="ok" data-act="approve">${esc(t('approve'))}</button>` : ''}${u.status !== 'blocked' ? `<button class="bad" data-act="block">${esc(t('block'))}</button>` : ''}<button class="bad" data-act="del">${esc(t('del'))}</button>`}</div></div>`).join('') : `<p>${esc(t('none'))}</p>`}</div>`;
    $('uClose').onclick = () => { ov.hidden = true; };
    ov.onchange = async e => { const s = e.target.closest('[data-role]'); if (!s) return; const id = s.closest('.urow').dataset.id; await updateDoc(doc(db, 'users', id), {role:s.value}); if (id === me.uid) { me.role = s.value; projOps(s.value); setUser(me.name, s.value); } };
    ov.onclick = async e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const row = b.closest('.urow'), id = row.dataset.id, role = row.querySelector('[data-role]').value;
      if (b.dataset.act === 'approve') await updateDoc(doc(db, 'users', id), {status:'approved', role});
      if (b.dataset.act === 'block') await updateDoc(doc(db, 'users', id), {status:'blocked'});
      if (b.dataset.act === 'del') await deleteDoc(doc(db, 'users', id));
      openAdmin();
    };
  }
}
