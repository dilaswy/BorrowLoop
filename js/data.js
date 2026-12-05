/* BorrowLoop shared data layer (localStorage-backed) */

const DB_KEY = "borrowloop_db_v4";
const SESSION_KEY = "borrowloop_session";

const FACULTIES = [
  "Faculty of Quranic Studies",
  "Faculty of Syariah & Law",
  "Faculty of Leadership & Management",
  "Faculty of Economics & Muamalat",
  "Faculty of Science & Technology",
  "Faculty of Engineering & Built Environment",
  "Faculty of Medicine & Health Sciences",
  "Faculty of Dentistry",
  "Faculty of Major Languages",
  "Faculty of Al-Quran & Al-Sunnah Studies",
];

function defaultDB() {
  return {
    users: [],
    items: [],
    requests: [],
    chats: [],
    wishes: [],
    nextId: 1,
  };
}

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const db = seedDB();
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return db;
  }
  return JSON.parse(raw);
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

/* Password must be 8+ chars with 1 uppercase, 1 lowercase, 1 number, 1 special */
function passwordError(pw) {
  if (!pw || pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(pw)) return "Password needs at least 1 uppercase letter.";
  if (!/[a-z]/.test(pw)) return "Password needs at least 1 lowercase letter.";
  if (!/[0-9]/.test(pw)) return "Password needs at least 1 number.";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Password needs at least 1 special character.";
  return null;
}

/* USIM student email: matrixnumber@raudah.usim.edu.my */
function universityEmailError(email) {
  if (!/^[a-zA-Z0-9._-]+@raudah\.usim\.edu\.my$/i.test(email)) {
    return "Please use your USIM matrix email in the format matrixnumber@raudah.usim.edu.my (e.g. 2314567@raudah.usim.edu.my).";
  }
  return null;
}

function getWish(db, id) {
  return (db.wishes || []).find((w) => w.id === id) || null;
}

function seedDB() {
  const db = defaultDB();
  let id = 1;

  const users = [
    { name: "Aiman Hakim", faculty: "Faculty of Engineering & Built Environment", color: "#4f6df5" },
    { name: "Nur Aisyah", faculty: "Faculty of Medicine & Health Sciences", color: "#e05c7e" },
    { name: "Faris Irfan", faculty: "Faculty of Economics & Muamalat", color: "#0f9d78" },
    { name: "Siti Zahra", faculty: "Faculty of Science & Technology", color: "#b06ae0" },
    { name: "Haziq Daniel", faculty: "Faculty of Leadership & Management", color: "#d98324" },
    { name: "Liyana Yusof", faculty: "Faculty of Major Languages", color: "#2a9db5" },
  ];
  users.forEach((u) => {
    db.users.push({
      id: id++,
      email: (2314000 + id) + "@raudah.usim.edu.my",
      fullName: u.name.toUpperCase(),
      faculty: u.faculty,
      profileColor: u.color,
      password: "Password1!",
      profilePic: null,
      favourites: [],
      joinedAt: Date.now(),
    });
  });

  const items = [
    { name: "Scientific Calculator", qty: 2, lenderId: 1, cat: "Electronics", ps: "Please handle with care. Return with the cover on.", maxDays: 14, pic: null },
    { name: "Lab Coat", qty: 3, lenderId: 4, cat: "Attire", ps: "Washed weekly. Return it folded.", maxDays: 7, pic: null },
    { name: "Engineering Drawing Set", qty: 1, lenderId: 1, cat: "Stationery", ps: "Missing pieces must be replaced.", maxDays: 7, pic: null },
    { name: "Laptop Charger (USB-C)", qty: 1, lenderId: 3, cat: "Electronics", ps: "Borrow only for emergency charging. Do not bend the cable.", maxDays: 3, pic: null },
    { name: "Umbrella", qty: 2, lenderId: 5, cat: "Daily", ps: "", maxDays: 14, pic: null },
    { name: "Whiteboard Marker Set", qty: 4, lenderId: 2, cat: "Stationery", ps: "Please cap them back tightly.", maxDays: 7, pic: null },
    { name: "Stethoscope", qty: 1, lenderId: 2, cat: "Academic", ps: "Sanitize before and after use.", maxDays: 7, pic: null },
    { name: "Casio Keyboard (61-key)", qty: 1, lenderId: 6, cat: "Instruments", ps: "Only for campus events. Carry it with the case.", maxDays: 5, pic: null },
    { name: "Presentation Clicker", qty: 1, lenderId: 3, cat: "Electronics", ps: "Batteries included, please return them too.", maxDays: 7, pic: null },
    { name: "Programming Textbooks Bundle", qty: 5, lenderId: 4, cat: "Academic", ps: "No highlighting or notes inside.", maxDays: 30, pic: null },
    { name: "Instant Camera", qty: 1, lenderId: 6, cat: "Electronics", ps: "Fragile. Must meet at DKH to hand over.", maxDays: 3, pic: null },
    { name: "Dumbbell Set (5kg x2)", qty: 1, lenderId: 5, cat: "Sports", ps: "Pick up at Mahallah Bilal only.", maxDays: 14, pic: null },
    { name: "Badminton Racket", qty: 2, lenderId: 3, cat: "Sports", ps: "Strings just replaced, be gentle.", maxDays: 10, pic: null },
    { name: "Printer (Portable)", qty: 1, lenderId: 1, cat: "Electronics", ps: "Provide your own A4 paper and ink.", maxDays: 7, pic: null },
    { name: "Microscope Slides Kit", qty: 1, lenderId: 2, cat: "Academic", ps: "Handle slides one by one, they break easily.", maxDays: 7, pic: null },
  ];
  items.forEach((it) => {
    const available = Math.random() > 0.25;
    db.items.push({
      id: id++,
      name: it.name,
      quantity: it.qty,
      lenderId: it.lenderId,
      category: it.cat,
      ps: it.ps,
      maxDays: it.maxDays,
      picture: it.pic,
      available: available,
      dateAdded: Date.now() - Math.floor(Math.random() * 20 + 1) * 86400000,
    });
  });

  db.nextId = id;
  return db;
}

/* ---------- helpers ---------- */

function getUser(db, id) {
  return db.users.find((u) => u.id === id) || null;
}

function getItem(db, id) {
  return db.items.find((i) => i.id === id) || null;
}

function currentUser() {
  const db = loadDB();
  const uid = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  if (uid == null) return null;
  return getUser(db, uid);
}

/* Browseable without login? Allow guests to view, block on actions. */
function requireLoginForAction() {
  if (!currentUser()) {
    if (confirm("Please sign in first to continue with this action. Go to the sign-in page?")) {
      sessionStorage.setItem("borrowloop_after_login", location.pathname.split("/").pop() + location.search);
      window.location.href = "index.html";
    }
    return false;
  }
  return true;
}

function requireLogin() {
  if (!currentUser()) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function avatarHTML(user, size) {
  const s = size || 36;
  if (user.profilePic) {
    return `<span class="avatar" style="width:${s}px;height:${s}px;background:${user.profileColor};font-size:${Math.round(s / 2.6)}px"><img src="${user.profilePic}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></span>`;
  }
  return `<span class="avatar" style="width:${s}px;height:${s}px;background:${user.profileColor};font-size:${Math.round(s / 2.6)}px">${initials(user.fullName)}</span>`;
}

function itemPicHTML(item, cls) {
  const icon = { Electronics: "🔌", Stationery: "✏️", Academic: "📚", Sports: "🏸", Attire: "🥼", Daily: "☂️", Instruments: "🎹", Other: "📦" }[item.category] || "📦";
  if (item.picture) {
    return `<div class="${cls}"><img src="${item.picture}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
  }
  return `<div class="${cls}">${icon}</div>`;
}

function toggleFavourite(db, userId, itemId) {
  const user = getUser(db, userId);
  if (!user) return false;
  user.favourites = user.favourites || [];
  const idx = user.favourites.indexOf(itemId);
  if (idx >= 0) user.favourites.splice(idx, 1);
  else user.favourites.push(itemId);
  saveDB(db);
  return idx < 0;
}

function isFavourite(user, itemId) {
  return !!(user && user.favourites && user.favourites.includes(itemId));
}

/* Store chat threads in localStorage so all conversations survive reloads */
function chatThreadKey(meId, otherId, itemId) {
  return `chat_${Math.min(meId, otherId)}_${Math.max(meId, otherId)}_${itemId}`;
}

function getThread(db, key) {
  db.chats = db.chats || [];
  return db.chats.find((t) => t.key === key) || null;
}

function getOrCreateThread(db, key) {
  let t = getThread(db, key);
  if (!t) {
    t = { key, messages: [] };
    db.chats.push(t);
  }
  return t;
}

function lenderScore(db, lenderId) {
  const completed = db.requests.filter((r) => r.lenderId === lenderId && r.status === "completed").length;
  const listed = db.items.filter((i) => i.lenderId === lenderId).length;
  return completed * 10 + listed * 2;
}

function fmtDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}
