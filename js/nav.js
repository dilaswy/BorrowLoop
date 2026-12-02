/* Shared navbar renderer + toast helper */

function renderNav(active) {
  const user = currentUser();
  const links = [
    ["main.html", "Browse"],
    ["add-item.html", "Add Item"],
    ["history.html", "Borrow History"],
    ["leaderboard.html", "Sharing Score"],
    ["appreciation.html", "Appreciation"],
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
        <a class="brand" href="main.html"><span class="logo">BL</span>BorrowLoop</a>
        <div class="nav-links">${linksHTML}</div>
        <div class="nav-user">
          ${avatarHTML(user, 38)}
          <div class="profile-popover">
            <div class="pf-top">
              ${avatarHTML(user, 46)}
              <div>
                <div class="pf-name">${user.fullName}</div>
                <div class="pf-username">@${user.username}</div>
              </div>
            </div>
            <div class="pf-faculty">${user.faculty}</div>
            <button class="btn btn-outline btn-sm btn-block pf-logout" onclick="logout()">Log Out</button>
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
