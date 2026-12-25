// The help message names the page it was copied from.
document.querySelectorAll("[data-here]").forEach((e) => { e.textContent = location.href.split(/[?#]/)[0]; });
// Copy buttons and the Mac / Windows switch. Without JavaScript the Mac steps show and every command can be selected.
const copy = (button, text, node) => {
  const label = (button.dataset.label ||= button.textContent);
  const say = (word) => { button.textContent = word; setTimeout(() => { button.textContent = label; }, 1800); };
  const fail = () => { if (node) getSelection().selectAllChildren(node); say(node ? "Selected" : "Not copied"); };
  try { navigator.clipboard.writeText(text).then(() => say("Copied"), fail); } catch { fail(); }
};
document.querySelectorAll(".more").forEach((b) => b.addEventListener("click", () => { b.textContent = b.parentElement.classList.toggle("all") ? "Show less" : "Show all"; }));
document.querySelectorAll(".cmd button:not(.more)").forEach((b) => b.addEventListener("click", () => {
  const source = b.dataset.full ? document.querySelector(b.dataset.full) : b.previousElementSibling;
  copy(b, source.textContent, b.previousElementSibling);
}));
// On a phone that can share, the button opens the phone's own share menu. Everywhere else it copies the link.
const canShare = Boolean(navigator.share) && matchMedia("(pointer: coarse)").matches;
document.querySelectorAll("[data-copy-page]").forEach((b) => {
  const url = location.href.split(/[?#]/)[0];
  if (canShare) b.textContent = "Send link";
  b.addEventListener("click", () => {
    if (!canShare) return copy(b, url);
    navigator.share({ title: document.title, url }).catch((e) => { if (e.name !== "AbortError") copy(b, url); });
  });
});

const tabs = document.querySelectorAll("[data-set]");
const use = (os) => { document.body.dataset.os = os; tabs.forEach((t) => t.setAttribute("aria-pressed", t.dataset.set === os)); };
tabs.forEach((t) => t.addEventListener("click", () => use(t.dataset.set)));
if (/Win/.test(navigator.userAgent)) use("win");
