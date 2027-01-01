// Дашборд «12 лінія»: вхід через Google і закриті дані у Firebase сайту.
// dashTasks – завдання, dashLog – журнал змін, dashMembers – люди (ідентифікатор документа – пошта).
// Доступ мають адміністратори сайту й ті, кому вони його відкрили; це перевіряють правила Firestore.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { CONFIG } from "../config.js";

const app = initializeApp(CONFIG.firebase), fs = getFirestore(app), auth = getAuth(app);
const OWNERS = (CONFIG.owners || []).map(e => String(e).trim().toLowerCase());
const wrap = s => ({ id: s.id, data: () => s.data() });

const db = {
  doc: p => { const r = doc(fs, p); return { set: v => setDoc(r, v), update: v => updateDoc(r, v), delete: () => deleteDoc(r) }; },
  collection: p => ({ onSnapshot: (cb, err) => onSnapshot(collection(fs, p), q => cb({ docs: q.docs.map(wrap) }), err) }),
};

async function isAdmin(u, email) {
  if (OWNERS.includes(email)) return true;
  const t = await getDoc(doc(fs, "site", "team"));
  return t.exists() && (t.data().ids || []).includes(u.uid);
}

const auth12 = {
  signIn: () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return signInWithPopup(auth, p); },
  signOut: () => signOut(auth),
};
// state: "out" – не увійшли, "wait" – доступу немає, "in" – є доступ, "error" – немає зв'язку
onAuthStateChanged(auth, async u => {
  if (!u || u.isAnonymous || !u.email) return window.dashAuth({ state: "out", auth: auth12 });
  const email = u.email.toLowerCase(), me = { uid: u.uid, email, name: u.displayName || email };
  try { await setDoc(doc(fs, "users", u.uid), { name: u.displayName || "", email: u.email, at: Date.now() }); } catch (e) {}
  try {
    const admin = u.emailVerified && await isAdmin(u, email), r = doc(fs, "dashMembers", email), m = await getDoc(r);
    // адміністратор потрапляє до списку людей сам, коли вперше відкриває дашборд
    if (admin && !(m.exists() && m.data().admin)) await setDoc(r, { name: m.exists() ? m.data().name : me.name, email, admin: true });
    window.dashAuth({ state: admin || m.exists() ? "in" : "wait", admin, auth: auth12, me, db });
  } catch (e) { console.warn(e); window.dashAuth({ state: "error", auth: auth12, me }); }
});
