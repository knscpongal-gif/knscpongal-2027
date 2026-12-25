import {db, events, PLACES} from "./config.js";
import {doc, onSnapshot} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const style = document.createElement("style");
style.textContent = ".slide:not(.cover){justify-content:safe center;padding-bottom:80px}.slide>*{flex-shrink:0}.win{text-align:center}.win img{width:min(340px,80vw);height:auto;max-height:none!important;border-radius:12px;border:3px solid #ffd36a;margin:auto;max-width:none!important}";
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

// பொங்கல் பின்னணி: பானை, கரும்பு, மாவிலைத் தோரணம்
const art = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const toran = art(60, 46, "<path d='M0 4H60' stroke='#8a5a12' stroke-width='3'/><path d='M15 4Q28 24 15 44Q2 24 15 4Z' fill='#3f9b2f'/><path d='M45 4Q56 20 45 34Q34 20 45 4Z' fill='#6cbf3a'/><circle cx='30' cy='9' r='7' fill='#ffb000'/><circle cx='0' cy='9' r='6' fill='#ff6a00'/><circle cx='60' cy='9' r='6' fill='#ff6a00'/>");
const cane = art(26, 90, "<rect x='7' width='12' height='90' fill='#5b2a6e'/><rect x='9' width='3' height='90' fill='#8e4fa3'/><path d='M7 30h12M7 75h12' stroke='#e8d27a' stroke-width='4'/><path d='M19 30Q26 20 25 5Q17 16 19 30ZM7 75Q0 66 1 50Q9 62 7 75Z' fill='#4caf3a'/>");
const pot = art(100, 110, "<path d='M35 30Q20 0 38 8Q40 20 45 28ZM65 30Q82 0 62 8Q60 20 55 28Z' fill='#4caf3a'/><path d='M28 36Q30 18 40 28Q50 10 60 28Q72 18 72 36Z' fill='#fff8e1'/><path d='M28 36H72L68 46Q94 58 88 80Q82 102 50 102Q18 102 12 80Q6 58 32 46Z' fill='#c4561f'/><rect x='25' y='34' width='50' height='8' rx='4' fill='#e8772e'/><path d='M15 68Q50 82 85 68' stroke='#fff' stroke-width='4' fill='none'/><path d='M16 78Q50 93 84 78' stroke='#ffd12e' stroke-width='5' fill='none'/><circle cx='50' cy='60' r='7' fill='#ffd12e'/><path d='M25 108L40 92M75 108L60 92' stroke='#7a3b10' stroke-width='6'/>");
const theme = document.createElement("style");
theme.textContent = `
.slide:not(.cover){background:${toran} top left/60px 46px repeat-x, linear-gradient(170deg,#8e1b3a 0%,#b8430f 50%,#1f6b35 100%);padding-top:56px;padding-left:28px;padding-right:28px}
.presentation::before,.presentation::after{content:"";position:absolute;top:46px;bottom:0;width:22px;background:${cane} repeat-y;background-size:22px;z-index:5;pointer-events:none}
.presentation::before{left:0}.presentation::after{right:0;transform:scaleX(-1)}
body::before,body::after{content:"";z-index:6;position:fixed;bottom:4px;width:min(15vw,90px);aspect-ratio:10/11;background:${pot} center/contain no-repeat;pointer-events:none}
body::before{left:24px}body::after{right:24px}
body:has(.cover.active)::before,body:has(.cover.active)::after,body:has(.cover.active) .presentation::before,body:has(.cover.active) .presentation::after{display:none}
.slide h1,.slide h2,.slide h3{color:#ffe27a;text-shadow:0 2px 4px #0008}
.slide p{text-shadow:0 1px 3px #0008}
.counter{top:52px;right:28px}`;
document.head.append(theme);

// 100 மீட்டர் (8–12): கிஃப்பும் விதிமுறைகளும்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1"), h2 = s.querySelector("h2");
  if (!h1 || !h2 || !h1.textContent.includes("100 மீட்டர்")) continue;
  const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
  if (!head) continue;
  head.nextElementSibling.innerHTML = "1. தொடக்கக் கோட்டில் தயாராக நிற்க வேண்டும்.<br>2. விசில் அடித்ததும் ஓடத் தொடங்க வேண்டும்.<br>3. முடிவுக் கோட்டை முதலில் கடப்பவர் முதல் பரிசு.<br>4. நடுவர் தீர்ப்பே இறுதியானது.";
  const img = document.createElement("img");
  img.src = h2.textContent.includes("பெண்கள்") ? "100m-girls.gif" : "100m-boys.gif";
  img.alt = h1.textContent + " " + h2.textContent;
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  head.before(img);
}

// மாரத்தான்: கிஃப், விதிமுறைகள், வழித்தடம்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("மாரத்தான்")) continue;
  const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
  if (!head) continue;
  head.nextElementSibling.innerHTML = "1. விசில் அடித்ததும் ஓடத் தொடங்க வேண்டும்.<br>2. பைக் போன்ற வாகனங்களில் ஏறி வந்து ஏமாற்றக் கூடாது.<br>3. கூரனூர் விநாயகர் கோவிலில் தொடங்கி, அங்கேயே முடிக்க வேண்டும்.<br><br><b>வழித்தடம்:</b><br>கூரனூர் விநாயகர் கோவில் → கூரனூர் நால்ரோடு → தேவணாபுரம் KVK → சுள்ளிபாளையம் → கூரனூர் விநாயகர் கோவில்";
  const img = document.createElement("img");
  img.src = "marathon.gif";
  img.alt = "5 கி.மீ மாரத்தான்";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  head.before(img);
}

// போன்லயும் Desktop site மாதிரி நீட்டாக (சற்று சிறிதாக) தெரிய
document.querySelector('meta[name="viewport"]')?.setAttribute("content", "width=700");

// தண்ணி லாரி: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("தண்ணி லாரி")) continue;
  const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
  if (!head) continue;
  head.nextElementSibling.innerHTML = "1. குனிந்த நிலையில், முதுகில் தண்ணீர் டம்ளருடன் தொடக்கக் கோட்டில் ஆரம்பிக்க வேண்டும்.<br>2. தண்ணீர் சிந்தக் கூடாது.<br>3. டம்ளரைக் கையால் பிடிக்கக் கூடாது.<br>4. முடிவுக் கோடு வரை சென்று, U-turn அடித்து, மீண்டும் தொடக்கக் கோட்டுக்கே வர வேண்டும்.";
  const img = document.createElement("img");
  img.src = "thanni-lorry.gif";
  img.alt = "தண்ணி லாரி போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  head.before(img);
}
