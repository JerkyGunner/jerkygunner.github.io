// One sign-in and one database for every tool on this site.
//   import {configured, account} from '/js/cloud.js';
//   load() gives the raw {U: auth functions, F: Firestore functions, auth, db}, for pages with their own sign-in (/family-meals/).
//   account(element, (cloud, state) => ...)  puts a Sign in / Sign out button in the element.
// cloud = {db, uid, ...Firestore functions}. state is 'in' (the owner), 'out', or 'other' (an account with no access).
import config from './firebase-config.js';
const local = location.hostname === 'localhost'; // tests use the Firebase emulators
const settings = local ? {projectId: 'demo-site', apiKey: 'demo', authDomain: 'localhost'} : config;
export const configured = !!settings;

let loading;
export function load() {
  return loading ||= (async () => {
    const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`./firebase-13.5.1/firebase-${m}.js`)));
    const app = A.initializeApp(settings), auth = U.getAuth(app);
    // Keeps a copy on the device, so pages open and save without a connection and catch up later.
    const db = F.initializeFirestore(app, {localCache: F.persistentLocalCache({tabManager: F.persistentMultipleTabManager()})});
    if (local) { U.connectAuthEmulator(auth, 'http://localhost:9099', {disableWarnings: true}); F.connectFirestoreEmulator(db, 'localhost', 8080); }
    return {U, F, auth, db};
  })();
}

export async function connect() { const {F, db} = await load(); return {...F, db}; }

export async function account(el, onChange) {
  if (!configured) return;
  const {U, F, auth, db} = await load();
  const button = document.createElement('button'), note = document.createElement('span');
  button.type = 'button'; button.hidden = true; note.setAttribute('role', 'status'); el.replaceChildren(note, button); el.hidden = false;
  button.addEventListener('click', async () => {
    note.textContent = '';
    try {
      if (auth.currentUser) await U.signOut(auth);
      else await U.signInWithPopup(auth, new U.GoogleAuthProvider());
    } catch (e) {
      if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return;
      note.textContent = e.code === 'auth/popup-blocked' ? 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.' : `Sign-in didn't work (${e.code || e.message}).`;
    }
  });
  U.onAuthStateChanged(auth, async user => {
    button.textContent = user ? 'Sign out' : 'Owner sign-in';  button.hidden = false;
    let state = user ? 'in' : 'out';
    // Only the owner may read this. Being offline is not a refusal.
    if (user) try { await F.getDoc(F.doc(db, 'meta/owner')); } catch (e) { if (e.code === 'permission-denied') state = 'other'; }
    if (auth.currentUser !== user) return;
    note.textContent = state === 'other' ? `${user.email} can't save here: only the site's owner can. The tools still work without signing in.` : '';
    onChange?.({...F, db, uid: user?.uid}, state);
  });
}
