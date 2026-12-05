/* Shared navbar renderer + toast helper */

function brandHTML(href) {
  return `<a class="brand" href="${href}">
    <span class="brand-wordmark">
      <span class="bw-borrow">B<svg class="bw-cycle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.1l4 4-4 4"/><path d="M3 12.1v-2a4 4 0 0 1 4-4h13.7"/><path d="M7 21.9l-4-4 4-4"/><path d="M21 11.9v2a4 4 0 0 1-4 4H3.3"/></svg>RROW</span>
      <span class="bw-loop">Lo<span class="bw-loop-pill"></span>p</span>
    </span>
  </a>`;
}

function renderNav(active) {
  // fill any static brand slot (used on the sign-in page)
  const slot = document.getElementById("brand-slot");
  if (slot) slot.outerHTML = brandHTML(slot.dataset.href || "index.html");

  const user = currentUser();

  if (!user) {
    // Guest view: brand + login button only; guest can still browse open pages
    const el = document.getElementById("navbar");
    el.innerHTML = `
      <nav class="navbar">
        <div class="nav-inner">
          ${brandHTML("main.html")}
          <div class="nav-user">
            <a class="btn btn-primary btn-sm" href="index.html">Sign In</a>
          </div>
        </div>
      </nav>`;
    return;
  }

  const links = [
    ["main.html", "Browse"],
    ["add-item.html", "Add Item"],
    ["wishlist.html", "Wishlist"],
    ["history.html", "Borrow History"],
    ["sharing.html", "Sharing Score"],
    ["guide.html", "Guide"],
  ];
  const linksHTML = links
    .map(
      ([href, label]) =>
        `<a href="${href}" class="${active === href ? "active" : ""}">${label}</a>`
    )
    .join("");

  const el = document.getElementById("navbar");
  el.innerHTML = `
    <nav class="navbar">
      <div class="nav-inner">
        ${brandHTML("main.html")}
        <div class="nav-links">${linksHTML}</div>
        <div class="nav-user nav-tools">
          <a href="chats.html" title="My chats" class="tool-icon ${active === "chats.html" ? "active" : ""}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          </a>
          <a href="saves.html" title="Saved items" class="tool-icon ${active === "saves.html" ? "active" : ""}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          </a>
          <a href="settings.html" title="Settings" class="tool-icon ${active === "settings.html" ? "active" : ""}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </a>
          <div class="nav-user" style="position:relative">
            ${avatarHTML(user, 38)}
            <div class="profile-popover">
              <div class="pf-top">
                ${avatarHTML(user, 46)}
                <div>
                  <div class="pf-name">${user.fullName}</div>
                  <div class="pf-username">${user.email}</div>
                </div>
              </div>
              <div class="pf-faculty">${user.faculty}</div>
              <button class="btn btn-outline btn-sm btn-block pf-logout" onclick="logout()">Log Out</button>
            </div>
          </div>
        </div>
      </div>
    </nav>`;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

/* Read an image File into a data URL (compressed to keep localStorage small) */
function fileToDataUrl(file, maxDim, cb) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, (maxDim || 640) / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      cb(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
