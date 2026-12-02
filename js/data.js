/* BorrowLoop shared data layer (localStorage-backed) */

const DB_KEY = "borrowloop_db_v1";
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
      username: u.name.toLowerCase().split(" ")[0] + "_" + u.name.toLowerCase().split(" ")[1].slice(0, 3),
      fullName: u.name,
      faculty: u.faculty,
      profileColor: u.color,
      joinedAt: Date.now(),
    });
  });

  const items = [
    { name: "Scientific Calculator", qty: 2, lenderId: 1, cat: "Electronics", ps: "Please handle with care. Return with the cover on." },
    { name: "Lab Coat", qty: 3, lenderId: 4, cat: "Attire", ps: "Washed weekly. Return it folded." },
    { name: "Engineering Drawing Set", qty: 1, lenderId: 1, cat: "Stationery", ps: "Missing pieces must be replaced." },
    { name: "Laptop Charger (USB-C)", qty: 1, lenderId: 3, cat: "Electronics", ps: "Borrow only for emergency charging. Do not bend the cable." },
    { name: "Umbrella", qty: 2, lenderId: 5, cat: "Daily", ps: "" },
    { name: "Whiteboard Marker Set", qty: 4, lenderId: 2, cat: "Stationery", ps: "Please cap them back tightly." },
    { name: "Stethoscope", qty: 1, lenderId: 2, cat: "Academic", ps: "Sanitize before and after use." },
    { name: "Casio Keyboard (61-key)", qty: 1, lenderId: 6, cat: "Instruments", ps: "Only for campus events. Carry it with the case." },
    { name: "Presentation Clicker", qty: 1, lenderId: 3, cat: "Electronics", ps: "Batteries included, please return them too." },
    { name: "Programming Textbooks Bundle", qty: 5, lenderId: 4, cat: "Academic", ps: "No highlighting or notes inside." },
    { name: "Instant Camera", qty: 1, lenderId: 6, cat: "Electronics", ps: "Fragile. Must meet at DKH to hand over." },
    { name: "Dumbbell Set (5kg x2)", qty: 1, lenderId: 5, cat: "Sports", ps: "Pick up at Mahallah Bilal only." },
    { name: "Badminton Racket", qty: 2, lenderId: 3, cat: "Sports", ps: "Strings just replaced, be gentle." },
    { name: "Printer (Portable)", qty: 1, lenderId: 1, cat: "Electronics", ps: "Provide your own A4 paper and ink." },
    { name: "Microscope Slides Kit", qty: 1, lenderId: 2, cat: "Academic", ps: "Handle slides one by one, they break easily." },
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
  return `<span class="avatar" style="width:${s}px;height:${s}px;background:${user.profileColor};font-size:${Math.round(s / 2.6)}px">${initials(user.fullName)}</span>`;
}

function lenderScore(db, lenderId) {
  // score = completed lends *10 + items listed *2
  const completed = db.requests.filter((r) => r.lenderId === lenderId && r.status === "completed").length;
  const listed = db.items.filter((i) => i.lenderId === lenderId).length;
  return completed * 10 + listed * 2;
}

function fmtDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}
