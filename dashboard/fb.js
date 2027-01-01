// Дашборд «12 лінія»: вхід через Google і закриті дані у Firebase сайту.
// Завдання: dashTasks, власні проєкти: dashProjects, імена учасників: dashPeople.
// Ініціативи та їхні статуси читаються з вмісту сайту (site/content).
// Доступ має той, хто є адміністратором сайту; це перевіряють правила Firestore.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { CONFIG } from "../config.js";

const app = initializeApp(CONFIG.firebase), fs = getFirestore(app), auth = getAuth(app);
const OWNERS = (CONFIG.owners || []).map(e => String(e).trim().toLowerCase());
const wrap = s => ({ id: s.id, exists: s.exists(), data: () => s.data() });

const db = {
  doc: p => { const r = doc(fs, p); return {
    get: async () => wrap(await getDoc(r)), set: v => setDoc(r, v), update: v => updateDoc(r, v), delete: () => deleteDoc(r),
    onSnapshot: (cb, err) => onSnapshot(r, s => cb(wrap(s)), err) }; },
  collection: p => ({ onSnapshot: (cb, err) => onSnapshot(collection(fs, p), q => cb({ docs: q.docs.map(wrap) }), err) }),
};

async function allowed(u) {
  if (!u.emailVerified) return false;
  if (OWNERS.includes(u.email.toLowerCase())) return true;
  const t = await getDoc(doc(fs, "site", "team"));
  const d = t.exists() ? t.data() : {};
  return d.owner === u.uid || (d.ids || []).includes(u.uid);
}

const auth12 = {
  signIn: () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return signInWithPopup(auth, p); },
  signOut: () => signOut(auth),
};
// state: "out" — не увійшли, "wait" — пошту ще не підтверджено, "in" — є доступ, "error" — немає зв'язку
onAuthStateChanged(auth, async u => {
  if (!u || u.isAnonymous || !u.email) return window.dashAuth({ state: "out", auth: auth12 });
  try { await setDoc(doc(fs, "users", u.uid), { name: u.displayName || "", email: u.email, at: Date.now() }); } catch (e) {}
  const me = { uid: u.uid, email: u.email, name: u.displayName || "" };
  try { window.dashAuth({ state: (await allowed(u)) ? "in" : "wait", auth: auth12, me, db }); }
  catch (e) { console.warn(e); window.dashAuth({ state: "error", auth: auth12, me }); }
});
