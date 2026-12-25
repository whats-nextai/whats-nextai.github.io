// Search by the commented word (typos allowed) and filter by device. Without JavaScript the full list still works.
const rows = [...document.querySelectorAll(".guide")];
const field = document.querySelector("#q");
const heading = document.querySelector("#all");
const form = document.querySelector(".find");
const none = document.querySelector(".none");
const devices = [...document.querySelectorAll(".devices button")];
const intro = heading.textContent;
let device = "";

const plain = (s) => s.toLowerCase().normalize("NFKC").replace(/^[\s"'“”‘’#/]+|[\s"'“”‘’.!?]+$/g, "");

function distance(a, b) {
  let last = [...b, 0].map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, last[j] + 1, last[j - 1] + (a[i - 1] !== b[j - 1]));
    last = now;
  }
  return last[b.length];
}

// Closest kind of match wins, so "clean" never also shows guides that only mention it.
function match(query) {
  const words = (row) => row.dataset.words.split("|");
  const tests = [
    (row) => words(row).includes(query),
    (row) => words(row).some((w) => w.startsWith(query)),
    (row) => query.length > 2 && row.querySelector(".about").textContent.toLowerCase().includes(query),
    (row) => query.length > 2 && words(row).some((w) => distance(w, query) <= (w.length > 4 ? 2 : 1)),
  ];
  for (const test of tests) {
    const found = rows.filter(test);
    if (found.length) return found;
  }
  return [];
}

function show() {
  const query = plain(field.value);
  const found = query ? match(query) : rows.filter((row) => !device || row.dataset.on.split(" ").includes(device));
  rows.forEach((row) => { row.hidden = !found.includes(row); });
  none.hidden = found.length > 0;
  const count = `${found.length} ${found.length === 1 ? "guide" : "guides"}`;
  const place = { windows: " for Windows", mac: " for Mac", phone: " for your phone" }[device] ?? "";
  heading.textContent = !found.length ? "No guide found" : query ? `${count} found` : device ? count + place : intro;
  none.querySelector("p").textContent = `Nothing called “${field.value.trim()}”. Check the spelling, or look through all the guides.`;
}

function pick(on) {
  device = on;
  devices.forEach((b) => b.setAttribute("aria-pressed", b.dataset.on === on));
}

// A commented word always wins: searching looks through every guide, whatever device was picked.
field.addEventListener("input", () => { pick(""); show(); });
form.addEventListener("submit", (event) => {
  event.preventDefault();
  show();
  field.blur();
  if (plain(field.value)) heading.parentElement.scrollIntoView({ block: "start" });
});
devices.forEach((button) => button.addEventListener("click", () => { field.value = ""; pick(button.dataset.on); show(); }));
none.querySelector("button").addEventListener("click", () => devices[0].click());

// Links like ?word=clean open with the guide already found.
const word = new URLSearchParams(location.search).get("word");
if (word) { field.value = word; show(); }

// A line under the search bar once it sticks to the top.
new IntersectionObserver(([entry]) => form.classList.toggle("stuck", entry.boundingClientRect.top < 0 && !entry.isIntersecting)).observe(document.querySelector("#hint"));

// An address like /?word=clean searches for that word, and opens the guide when only one fits.
const asked = new URLSearchParams(location.search).get("word");
if (asked) {
  field.value = asked;
  show();
  const found = match(plain(asked)), link = found.length === 1 && found[0].querySelector(".go a:not([target])");
  if (link) location.replace(link.href);
}
