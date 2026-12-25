import {db, events, PLACES} from "./config.js";
import {doc, onSnapshot} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const style = document.createElement("style");
style.textContent = ".slide:not(.cover){justify-content:safe center;padding-bottom:80px}.slide>*{flex-shrink:0}.win{text-align:center}.win img{width:min(280px,75vw);height:auto;aspect-ratio:1;max-height:none!important;object-fit:cover;border-radius:50%;border:3px solid #ffd36a;margin:auto;max-width:none!important}";
document.head.append(style);
for (const ev of events(document)) {
  const box = document.createElement("div");
  ev.head.parentNode.append(box);
  onSnapshot(doc(db, "results", ev.id), snap => {
    const d = snap.data();
    if (!d) return;
    while (ev.head.nextSibling !== box) ev.head.nextSibling.remove();
    box.replaceChildren(...PLACES.flatMap((label, i) => {
      const w = d["p" + i];
      if (!w) return [];
      const el = document.createElement("div"), p = document.createElement("p");
      el.className = "win";
      if (w.photo) { const m = new Image(); m.src = w.photo; el.append(m); }
      p.textContent = label + " இடம்: " + w.name;
      el.append(p);
      return [el];
    }));
  });
}
