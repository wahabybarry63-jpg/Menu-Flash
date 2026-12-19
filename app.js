const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toFixed(2).replace(".", ",") + " €";
const cart = {};
let filter = "all";

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function renderMenu() {
  const box = $("menu");
  box.replaceChildren();
  MENU.filter((i) => filter === "all" || i.cat === filter).forEach((i) => {
    const row = el("div", "item");
    const info = el("div");
    info.append(el("h3", "", i.name), el("p", "", i.desc), el("span", "price", fmt(i.price)));
    const b = el("button", "btn-add", "Ajouter");
    b.onclick = () => { cart[i.id] = (cart[i.id] || 0) + 1; update(); };
    row.append(info, b);
    box.append(row);
  });
}

function totals() {
  let n = 0, t = 0;
  for (const id in cart) {
    const it = MENU.find((m) => m.id == id);
    n += cart[id];
    t += cart[id] * it.price;
  }
  return { n, t };
}

function renderCart() {
  const box = $("lines");
  box.replaceChildren();
  for (const id in cart) {
    const it = MENU.find((m) => m.id == id);
    const row = el("div", "line");
    row.append(el("span", "", cart[id] + " × " + it.name), el("span", "", fmt(cart[id] * it.price)));
    const b = el("button", "btn-minus", "−");
    b.onclick = () => { if (cart[id] > 1) cart[id]--; else delete cart[id]; update(); };
    row.append(b);
    box.append(row);
  }
  $("mtotal").textContent = fmt(totals().t);
}

function update() {
  const { n, t } = totals();
  $("count").textContent = n + (n > 1 ? " articles" : " article");
  $("total").textContent = fmt(t);
  $("bar").classList.toggle("hidden", n === 0);
  if (n === 0) $("modal").classList.add("hidden");
  renderCart();
}

document.querySelectorAll(".cat-btn").forEach((b) => {
  b.onclick = () => {
    filter = b.dataset.cat;
    document.querySelectorAll(".cat-btn").forEach((x) => x.classList.toggle("active", x === b));
    renderMenu();
  };
});

$("open").onclick = () => $("modal").classList.remove("hidden");
$("close").onclick = () => $("modal").classList.add("hidden");
$("modal").onclick = (e) => { if (e.target === $("modal")) $("modal").classList.add("hidden"); };
$("num").value = WHATSAPP;

$("send").onclick = () => {
  const num = $("num").value.replace(/\D/g, "");
  if (num.length < 8) { $("err").textContent = "Entre un numéro WhatsApp valide."; return; }
  $("err").textContent = "";
  let msg = "Bonjour, je souhaite commander :\n";
  for (const id in cart) {
    const it = MENU.find((m) => m.id == id);
    msg += "- " + cart[id] + " × " + it.name + " (" + fmt(cart[id] * it.price) + ")\n";
  }
  msg += "Total : " + fmt(totals().t);
  window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(msg), "_blank");
};

renderMenu();
update();
