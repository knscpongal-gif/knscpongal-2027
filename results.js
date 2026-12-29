import {db, events, PLACES} from "./config.js";
import {doc, onSnapshot, collection, getDocs} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const style = document.createElement("style");
style.textContent = ".slide:not(.cover){justify-content:safe center;padding-bottom:80px}.slide>*{flex-shrink:0}.win{text-align:center}.win img{width:min(340px,80vw);height:auto;max-height:none!important;border-radius:12px;border:3px solid #ffd36a;margin:auto;max-width:none!important}";
document.head.append(style);
const loaders = [];
for (const ev of events(document)) {
  const box = document.createElement("div"); box.className = "podium";
  ev.head.parentNode.append(box);
  const render = d => {
    if (!d) return;
    while (ev.head.nextSibling !== box) ev.head.nextSibling.remove();
    box.replaceChildren(...PLACES.flatMap((label, i) => {
      const w = d["p" + i];
      if (!w) return [];
      const el = document.createElement("div"), p = document.createElement("p");
      el.className = "win p" + i; el.dataset.ev = ev.name;
      if (w.photo) { const m = new Image(); m.src = w.photo; el.append(m); }
      p.textContent = label + " இடம்: " + w.name;
      el.append(p);
      return [el];
    }));
  };
  const slide = ev.head.closest(".slide");
  let live = false;
  const watch = () => {
    if (live || !slide.classList.contains("active")) return;
    live = true;
    onSnapshot(doc(db, "results", ev.id), snap => render(snap.data()));
  };
  new MutationObserver(watch).observe(slide, {attributes: true, attributeFilter: ["class"]});
  watch();
  loaders.push({id: ev.id, render});
}

// பொங்கல் பின்னணி: பானை, கரும்பு, மாவிலைத் தோரணம்
const art = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const toran = art(60, 46, "<path d='M0 4H60' stroke='#8a5a12' stroke-width='3'/><path d='M15 4Q28 24 15 44Q2 24 15 4Z' fill='#3f9b2f'/><path d='M45 4Q56 20 45 34Q34 20 45 4Z' fill='#6cbf3a'/><circle cx='30' cy='9' r='7' fill='#ffb000'/><circle cx='0' cy='9' r='6' fill='#ff6a00'/><circle cx='60' cy='9' r='6' fill='#ff6a00'/>");
const cane = art(26, 90, "<rect x='7' width='12' height='90' fill='#5b2a6e'/><rect x='9' width='3' height='90' fill='#8e4fa3'/><path d='M7 30h12M7 75h12' stroke='#e8d27a' stroke-width='4'/><path d='M19 30Q26 20 25 5Q17 16 19 30ZM7 75Q0 66 1 50Q9 62 7 75Z' fill='#4caf3a'/>");
const pot = art(100, 110, "<path d='M35 30Q20 0 38 8Q40 20 45 28ZM65 30Q82 0 62 8Q60 20 55 28Z' fill='#4caf3a'/><path d='M28 36Q30 18 40 28Q50 10 60 28Q72 18 72 36Z' fill='#fff8e1'/><path d='M28 36H72L68 46Q94 58 88 80Q82 102 50 102Q18 102 12 80Q6 58 32 46Z' fill='#c4561f'/><rect x='25' y='34' width='50' height='8' rx='4' fill='#e8772e'/><path d='M15 68Q50 82 85 68' stroke='#fff' stroke-width='4' fill='none'/><path d='M16 78Q50 93 84 78' stroke='#ffd12e' stroke-width='5' fill='none'/><circle cx='50' cy='60' r='7' fill='#ffd12e'/><path d='M25 108L40 92M75 108L60 92' stroke='#7a3b10' stroke-width='6'/>");
const theme = document.createElement("style");
theme.textContent = `
.slide:not(.cover){background:${toran} top left/60px 46px repeat-x, linear-gradient(170deg,#8e1b3a 0%,#b8430f 50%,#1f6b35 100%);padding-top:110px;padding-left:28px;padding-right:28px}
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
  img.src = h2.textContent.includes("பெண்கள்") ? "100m-girls.webp" : "100m-boys.webp";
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
  img.src = "marathon.webp";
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
  img.src = "thanni-lorry.webp";
  img.alt = "தண்ணி லாரி போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  head.before(img);
}

// மேடை, countdown, போட்டி மெனு, வண்ணத்தாள்
{
  const add = (tag, cls, text, parent = document.body) => {
    const e = document.createElement(tag);
    e.className = cls; e.textContent = text; parent.append(e); return e;
  };
  add("style", "", `
.podium{width:100%;max-width:620px;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:14px}
.podium .p0{width:100%}.podium .p0 img{border:6px solid #ffd12e;box-shadow:0 0 28px #ffd12e}
.podium .p1,.podium .p2{width:47%}.podium .p1 img,.podium .p2 img{width:100%}
.podium .p1 img{border:4px solid #e3e6ea}.podium .p2 img{border:4px solid #e09350}
.dots{display:none}
.cd,.menubtn{position:fixed;z-index:12;background:#7a1030;color:#ffe27a;border:2px solid #ffd12e;border-radius:30px;font-weight:bold}
.cd{display:none;left:50%;transform:translateX(-50%);bottom:80px;padding:12px 22px;font-size:22px;white-space:nowrap}
body:has(.cover.active) .cd{display:block}
.menubtn{top:52px;left:30px;padding:8px 16px;font-size:18px}
.menu{position:fixed;inset:0;z-index:30;background:#3b0b1c;overflow-y:auto;padding:16px}
.menu[hidden]{display:none}
.menu button{display:block;width:100%;margin:8px 0;padding:14px;text-align:left;font-size:20px;border-radius:12px;border:1px solid #ffd12e;background:#5c1530;color:#fff}
.confetti{position:fixed;top:-20px;width:10px;height:16px;z-index:20;pointer-events:none;animation:fall 3s linear forwards}
@keyframes fall{to{transform:translateY(110vh) rotate(720deg)}}`, document.head);

  const days = Math.ceil((new Date("2027-01-15T00:00:00+05:30") - Date.now()) / 86400000);
  const today = new Date().toLocaleDateString("en-CA", {timeZone: "Asia/Kolkata"});
  if (days > 0) add("div", "cd", `🌾 பொங்கல் விழாவுக்கு இன்னும் ${days} நாள்`);
  else if (today === "2027-01-15" || today === "2027-01-16") add("div", "cd", "🎉 இன்று பொங்கல் விழா!");

  const slides = [...document.querySelectorAll(".slide")];
  const menu = add("div", "menu", "");
  menu.hidden = true;
  add("button", "", "✕ மூடு", menu).onclick = () => menu.hidden = true;
  slides.forEach((s, i) => {
    const name = [s.querySelector("h1"), s.querySelector("h2")].map(e => e?.textContent.trim()).filter(Boolean).join(" - ") || "முகப்பு";
    add("button", "", name, menu).onclick = () => { menu.hidden = true; window.showSlide(i); };
  });
  add("button", "menubtn", "☰ போட்டிகள்").onclick = () => menu.hidden = false;

  const party = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 70; i++) {
      const c = add("i", "confetti", "");
      c.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 90% 55%);animation-delay:${Math.random()}s`;
      setTimeout(() => c.remove(), 4200);
    }
  };
  for (const s of slides) {
    let was = false;
    new MutationObserver(() => {
      const on = s.classList.contains("active");
      if (on && !was && s.querySelector(".win")) party();
      was = on && !!s.querySelector(".win");
    }).observe(s, {attributes: true, attributeFilter: ["class"], childList: true, subtree: true});
  }
}

// பானை intro, பட்டாசு, வெற்றியாளர் சுவர்
{
  const add = (cls, text, parent = document.body, tag = "div") => {
    const e = document.createElement(tag);
    e.className = cls; e.textContent = text; parent.append(e); return e;
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  add("", `
.intro{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(#ffb52e,#8e1b3a 75%);transition:opacity .6s}
.intro .pot{width:60vw;max-width:380px;aspect-ratio:10/11;background:${pot} center/contain no-repeat;animation:shake .3s ease-in-out infinite alternate}
.intro h1{color:#fff3b0;font-size:54px;text-align:center;text-shadow:0 4px 8px #000a;animation:pop .8s 1s both}
.intro i{position:absolute;width:26px;height:26px;border-radius:50%;background:#fff8e1;top:44%;animation:boil 1.2s ease-out infinite}
@keyframes shake{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes pop{from{transform:scale(0)}70%{transform:scale(1.2)}to{transform:scale(1)}}
@keyframes boil{to{transform:translate(var(--x),-190px) scale(.3);opacity:0}}
.spark{position:fixed;width:9px;height:9px;border-radius:50%;z-index:4;pointer-events:none;animation:burst 1.3s ease-out forwards}
@keyframes burst{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
.wallbtn{position:fixed;z-index:12;bottom:150px;right:16px;background:#7a1030;color:#ffe27a;border:2px solid #ffd12e;border-radius:30px;padding:8px 16px;font-size:18px;font-weight:bold}
.wall .win{display:inline-block;width:47%;margin:1%;vertical-align:top;color:#fff}
.wall .win img{width:100%;height:auto;border-radius:12px;border:3px solid #ffd12e}
.wall h3{color:#ffe27a;text-align:center}`, document.head, "style");

  if (!calm) {
    const intro = add("intro", "");
    add("", "பொங்கலோ பொங்கல்!", intro, "h1");
    const close = () => { intro.style.opacity = 0; setTimeout(() => intro.remove(), 600); };
    intro.onclick = close;
    setTimeout(close, 3200);


    setInterval(() => {
      if (document.hidden || !document.querySelector(".cover.active")) return;
      const x = 10 + Math.random() * 80, y = 8 + Math.random() * 45, hue = Math.random() * 360;
      for (let i = 0; i < 36; i++) {
        const p = add("spark", "", document.body, "i"), a = i / 36 * 2 * Math.PI, r = i % 2 ? 150 : 90;
        p.style.cssText = `left:${x}vw;top:${y}vh;background:hsl(${hue} 100% 65%);box-shadow:0 0 10px hsl(${hue} 100% 60%);--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px`;
        setTimeout(() => p.remove(), 1400);
      }
    }, 900);
  }

  const wall = add("menu wall", "");
  wall.hidden = true;
  add("wallbtn", "🏆 வெற்றியாளர்கள்", document.body, "button").onclick = async () => {
    try {
      const all = await getDocs(collection(db, "results"));
      const data = new Map(all.docs.map(d => [d.id, d.data()]));
      loaders.forEach(l => l.render(data.get(l.id)));
    } catch (e) { console.error(e); }
    wall.replaceChildren();
    add("", "✕ மூடு", wall, "button").onclick = () => wall.hidden = true;
    let found = false;
    for (const s of document.querySelectorAll(".slide")) {
      const wins = s.querySelectorAll(".win");
      if (!wins.length) continue;
      found = true;
      add("", [s.querySelector("h1"), s.querySelector("h2")].map(e => e?.textContent.trim()).filter(Boolean).join(" - "), wall, "h3");
      wins.forEach(w => wall.append(w.cloneNode(true)));
    }
    if (!found) add("", "வெற்றியாளர்கள் விரைவில்...", wall, "h3");
    wall.hidden = false;
  };
}

// intro வந்ததும் ஆரம்பத் திரையை எடு
document.getElementById("splash")?.remove();

// அட்மின் on/off: வெற்றியாளர்கள் பொத்தான்
{
  const btn = document.querySelector(".wallbtn");
  btn.style.display = "none";
  onSnapshot(doc(db, "results", "_settings"), snap => {
    const on = snap.data()?.wall !== false;
    btn.style.display = on ? "" : "none";
    if (!on) document.querySelector(".wall").hidden = true;
  });
}

// பார்வையாளர் எண்ணிக்கை (Google Analytics); தடுக்கப்பட்டாலும் பக்கம் ஓடும்
Promise.all([import("https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js"), import("./config.js")])
  .then(([a, c]) => a.getAnalytics(c.app))
  .catch(() => {});

// சீரான தோற்றம்: எழுத்துரு, தேதி·நேரப் பட்டை, விதிமுறைப் பெட்டி, தமிழ் நடை
{
  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;600;800&display=swap";
  const css = document.createElement("style");
  css.textContent = `
body,button,input,select{font-family:"Noto Sans Tamil",Arial,sans-serif}
.slide .when{background:#0005;border:1px solid #ffd12e;border-radius:30px;padding:6px 20px;margin:6px 0;font-weight:600}
.slide .rules{width:100%;max-width:600px;text-align:left;background:#0004;border-left:5px solid #ffd12e;border-radius:12px;padding:14px 18px;line-height:1.9}`;
  document.head.append(font, css);

  const tamilTime = text => text.replace(/(\d{1,2}):(\d\d)\s*(AM|PM)/g, (_, h, m, ap) => {
    const t = (+h % 12) + (ap === "PM" ? 12 : 0);
    const part = t < 12 ? "காலை" : t < 15 ? "மதியம்" : t < 19 ? "மாலை" : "இரவு";
    return `${part} ${h}:${m}`;
  });

  for (const s of document.querySelectorAll(".slide")) {
    s.querySelectorAll("p > b").forEach(b => b.textContent = tamilTime(b.textContent));
    const when = [...s.querySelectorAll(":scope > p")].find(p => !p.querySelector("b") && /\d:\d\d/.test(p.textContent) && p.textContent.trim().length < 40);
    if (when) {
      let time = tamilTime(when.textContent.trim()).replace(/ஜனவரி \d+\s*·\s*/, "").replace(/\s*மணி$/, "");
      const day = when.textContent.includes("ஜனவரி 16") ? 16 : 15;
      when.textContent = `ஜனவரி ${day} · ${time}`;
      when.className = "when";
    }
    const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
    const body = head?.nextElementSibling;
    if (!body) continue;
    if (body.textContent.trim().startsWith("விரைவில்")) { head.remove(); body.remove(); continue; }
    body.innerHTML = body.innerHTML
      .replace(/Start Line-ல்/g, "தொடக்கக் கோட்டில்")
      .replace(/Finish Line-ஐ/g, "முடிவுக் கோட்டை");
    body.className = "rules";
  }
}

// 📸 பழைய நினைவுகள் (Google Drive)
{
  const FOLDER = "1NsNZxqk15P-Sa9tXpv0AmyPwUxHXF2sI";
  const KEY = "AIzaSyB3WtVNSCXvJbSQGoKD5Qkhs4aA6iwtYLM";
  const add = (tag, cls, text, parent) => {
    const e = document.createElement(tag);
    e.className = cls; e.textContent = text; parent.append(e); return e;
  };
  add("style", "", `
.gal .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gal .grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}
.gal iframe{width:100%;height:80vh;border:0;border-radius:12px;background:#fff}
.view{position:fixed;inset:0;z-index:40;background:#000;display:flex;align-items:center;justify-content:center}
.view[hidden]{display:none}.view img{max-width:100%;max-height:100%}
.view button{position:absolute;background:#0009;color:#fff;border:1px solid #ffd12e;border-radius:30px;padding:12px 20px;font-size:22px}`, document.head);

  const gal = add("div", "menu gal", "", document.body); gal.hidden = true;
  const view = add("div", "view", "", document.body); view.hidden = true;
  const big = add("img", "", "", view); big.alt = "பழைய பொங்கல் நினைவு";
  let files = [], at = 0, x0 = 0;
  const show = i => { at = (i + files.length) % files.length; big.src = `https://drive.google.com/thumbnail?id=${files[at].id}&sz=w1600`; view.hidden = false; };
  const button = (text, style, run) => { const b = add("button", "", text, view); b.style.cssText = style; b.onclick = run; };
  button("✕", "top:16px;right:16px", () => view.hidden = true);
  button("❮", "left:10px;bottom:30px", () => show(at - 1));
  button("❯", "right:10px;bottom:30px", () => show(at + 1));
  view.addEventListener("touchstart", e => x0 = e.changedTouches[0].screenX, {passive: true});
  view.addEventListener("touchend", e => { const d = e.changedTouches[0].screenX - x0; if (Math.abs(d) > 60) show(at + (d < 0 ? 1 : -1)); }, {passive: true});

  const open = async () => {
    gal.hidden = false;
    gal.replaceChildren();
    add("button", "", "✕ மூடு", gal).onclick = () => gal.hidden = true;
    const embed = () => { add("iframe", "", "", gal).src = `https://drive.google.com/embeddedfolderview?id=${FOLDER}#grid`; };
    if (!KEY) return embed();
    const status = add("p", "", "ஏற்றுகிறது...", gal);
    try {
      const q = encodeURIComponent(`'${FOLDER}' in parents and mimeType contains 'image/' and trashed=false`);
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&key=${KEY}&pageSize=300&orderBy=name&fields=files(id)`);
      if (!res.ok) throw new Error(res.status);
      files = (await res.json()).files;
      status.textContent = files.length ? "" : "படங்கள் விரைவில்...";
      const grid = add("div", "grid", "", gal);
      files.forEach((f, i) => {
        const img = add("img", "", "", grid);
        img.loading = "lazy"; img.alt = "நினைவுப் படம் " + (i + 1);
        img.src = `https://drive.google.com/thumbnail?id=${f.id}&sz=w400`;
        img.onclick = () => show(i);
      });
    } catch { status.remove(); embed(); }
  };

  const entry = add("button", "oldbtn", "📸 பழைய நினைவுகள்", document.body);
  add("style", "", ".oldbtn{position:fixed;z-index:12;left:16px;bottom:150px;background:#7a1030;color:#ffe27a;border:2px solid #ffd12e;border-radius:30px;padding:8px 16px;font-size:18px;font-weight:bold}", document.head);
  entry.onclick = open;
}

// வர்ணனை இங்கே வாலி எங்கே: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("வர்ணனை")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const make = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
  const img = document.createElement("img");
  img.src = "varnanai.webp";
  img.alt = "வர்ணனை இங்கே வாலி எங்கே போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  const rules = make("p", "");
  rules.className = "rules";
  rules.innerHTML = "1. ஒருவரின் கண்கள் கட்டப்படும்.<br>2. மற்றொருவர் மைக்கில் சொல்லும் வழிமுறைகளைக் கேட்டு விளையாட வேண்டும்.<br>3. ஒரு வாளியிலிருந்து ஜக்கில் தண்ணீர் எடுத்துச் சென்று, குறிப்பிட்ட தூரத்தில் உள்ள இன்னொரு வாளியை (அல்லது சிறிய பாத்திரத்தை) நிரப்ப வேண்டும்.<br>4. நேரம் கணக்கிடப்படும். குறைந்த நேரத்தில் நிரப்புபவருக்குப் பரிசு.";
  h3.before(img, make("h3", "போட்டி விதிமுறைகள்"), rules);
}

// கபாடி (3 பிரிவுகள்): எளிய விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || h1.textContent.trim() !== "கபாடி") continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const title = document.createElement("h3"), rules = document.createElement("p");
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒரு அணிக்கு 7 பேர் விளையாட வேண்டும்.<br>2. ரைடு செல்பவர் மூச்சு விடாமல் “கபடி கபடி” என்று பாட வேண்டும்.<br>3. எதிரணியினரைத் தொட்டுவிட்டுத் தன் பக்கம் திரும்பினால் புள்ளி.<br>4. ரைடரைப் பிடித்து நிறுத்தினால் அவர் அவுட்.<br>5. கோட்டுக்கு வெளியே சென்றால் அவுட்.<br>6. அதிக புள்ளி பெறும் அணி வெற்றி.<br>7. நடுவர் தீர்ப்பே இறுதியானது.";
  h3.before(title, rules);
}

// கபாடி கிஃப்: 18 வயதுக்குட்பட்டோர் ஒன்று, மற்ற இரண்டுக்கும் ஒன்று
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1"), h2 = s.querySelector("h2");
  if (!h1 || !h2 || h1.textContent.trim() !== "கபாடி") continue;
  const img = document.createElement("img");
  img.src = h2.textContent.includes("18 வயதுக்குட்பட்டோர்") ? "kabaddi-kids.webp" : "kabaddi-adults.webp";
  img.alt = "கபாடி " + h2.textContent;
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
  head?.before(img);
}

// எண்ணோடும் இசையோடும்: படம் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("எண்ணோடும்")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = s.querySelector("h2")?.textContent.includes("பெண்கள்") ? "ennodum-girls.webp" : "ennodum.jpg";
  img.alt = "எண்ணோடும் இசையோடும் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. வட்டத்தில் 1 முதல் 8 வரை எண்கள் பிரித்து வைக்கப்படும்.<br>2. இசை ஒலிக்கும்போது அனைவரும் வட்டத்தைச் சுற்றி நடக்க வேண்டும்.<br>3. இசை நின்றதும் ஏதேனும் ஒரு எண்ணில் நிற்க வேண்டும்.<br>4. சீட்டு குலுக்கி ஒரு எண் எடுக்கப்படும். அந்த எண்ணில் நிற்பவர்கள் அவுட், வெளியே வர வேண்டும்.<br>5. கடைசி வரை இருப்பவருக்கு முதல் பரிசு.";
  h3.before(img, title, rules);
}

// Backpack: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || h1.textContent.trim() !== "Backpack") continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "backpack.webp";
  img.alt = "Backpack பலூன் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. முதுகில் வாளி கட்டப்பட்டிருக்கும்.<br>2. பலூனைக் கையால் மேலே தட்டி விட மட்டுமே வேண்டும்.<br>3. பலூனுக்குக் கீழே நகர்ந்து சென்று, அதை வாளியில் விழ வைக்க வேண்டும்.<br>4. பலூனைக் கையால் பிடித்து வாளியில் போடக் கூடாது.<br>5. நேரம் கணக்கிடப்படும். குறைந்த நேரத்தில் போடுபவருக்குப் பரிசு.";
  h3.before(img, title, rules);
}

// 📢 இப்போ என்ன நடக்குது (அட்மின் குறிப்பதை வைத்து)
{
  const add = (tag, cls, text, parent) => {
    const e = document.createElement(tag);
    e.className = cls; e.textContent = text; parent.append(e); return e;
  };
  add("style", "", `
.live{position:fixed;z-index:11;left:30px;right:30px;top:160px;max-height:45vh;overflow-y:auto;display:none;background:#3b0b1cee;border:2px solid #ffd12e;border-radius:16px;padding:10px 14px}
body:has(.cover.active) .live.on{display:block}
.live button{display:block;width:100%;text-align:left;background:none;border:0;color:#fff;font-size:19px;padding:6px 0}
.live summary{color:#ffe27a;font-size:18px;padding:6px 0}`, document.head);
  const box = add("div", "live", "", document.body);
  const slides = [...document.querySelectorAll(".slide")];
  const list = events(document).map(e => {
    const slide = e.head.closest(".slide");
    return {id: e.id, name: e.name, i: slides.indexOf(slide), when: slide.querySelector(".when")?.textContent || ""};
  });
  const row = (label, ev, parent) => add("button", "", `${label}${ev.name} – ${ev.when}`, parent).onclick = () => window.showSlide(ev.i);
  const group = (title, items) => {
    if (!items.length) return;
    const d = add("details", "", "", box);
    add("summary", "", `${title} (${items.length})`, d);
    items.forEach(ev => row("", ev, d));
  };
  onSnapshot(doc(db, "results", "_settings"), snap => {
    const d = snap.data() || {}, st = d.st || {};
    const cur = list.find(e => e.id === d.now);
    const from = cur ? list.indexOf(cur) + 1 : 0;
    const next = list.slice(from).find(e => !st[e.id]);
    box.classList.toggle("on", !!cur || Object.keys(st).length > 0);
    box.replaceChildren();
    if (cur) row("🔴 இப்போ: ", cur, box);
    if (next) row("⏭ அடுத்தது: ", next, box);
    group("⏳ தாமதம்", list.filter(e => st[e.id] === "late"));
    group("✅ முடிந்தவை", list.filter(e => st[e.id] === "done"));
  });
}

// வேகம்: பார்க்கும் பக்கம் + பக்கத்துப் பக்கங்களின் படங்கள் மட்டும் இறங்கும்
{
  const slides = [...document.querySelectorAll(".slide")];
  const sync = () => {
    const at = slides.findIndex(s => s.classList.contains("active"));
    slides.forEach((s, i) => s.querySelectorAll("img").forEach(img => {
      if (Math.abs(i - at) <= 1) {
        if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
      } else if (!img.complete && img.getAttribute("src") && !img.src.startsWith("data:")) {
        img.dataset.src = img.getAttribute("src");
        img.removeAttribute("src");
      }
    }));
  };
  slides.forEach(s => new MutationObserver(sync).observe(s, {attributes: true, attributeFilter: ["class"]}));
  sync();
}

// 🏅 சான்றிதழ் கார்டு & 🔗 போட்டி பகிர்
{
  const make = (cls, text) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; return b; };
  const css = document.createElement("style");
  css.textContent = ".certbtn,.sharebtn{display:block;margin:6px auto;background:#ffd12e;color:#3b0b1c;border:0;border-radius:30px;padding:10px 18px;font-size:16px;font-weight:bold}";
  document.head.append(css);
  const base = location.origin + location.pathname;

  const decorate = () => document.querySelectorAll(".win").forEach(w => {
    if (!w.querySelector(".certbtn")) w.append(make("certbtn", "🏅 சான்றிதழ் பகிர்"));
  });
  new MutationObserver(decorate).observe(document.body, {childList: true, subtree: true});
  decorate();

  async function certificate(win) {
    await document.fonts.load('800 60px "Noto Sans Tamil"', "பொங்கல்").catch(() => {});
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, "#4a0620"); g.addColorStop(.55, "#a3152f"); g.addColorStop(1, "#4a0620");
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    const poly = (color, ...pts) => { x.fillStyle = color; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.fill(); };
    for (let i = 0; i < 28; i++) {
      const a = i * Math.PI / 14;
      poly("#ffd12e22", [540, 670], [540 + 1200 * Math.cos(a), 670 + 1200 * Math.sin(a)], [540 + 1200 * Math.cos(a + .1), 670 + 1200 * Math.sin(a + .1)]);
    }
    for (let i = 0; i < 170; i++) {
      x.fillStyle = ["#ffd12e", "#2fbf71", "#ff5d8f", "#4aa8ff", "#fff"][i % 5];
      x.fillRect((i % 2 ? 62 : 990) + (i * 17) % 18, 130 + (i * 631) % 1140, 14, 7);
    }
    for (let i = 0; i < 12; i++) poly(["#2fbf71", "#ffd12e", "#4aa8ff", "#ff5d8f"][i % 4], [60 + i * 80, 60], [140 + i * 80, 60], [100 + i * 80, 112]);
    const gold = x.createLinearGradient(0, 0, 1080, 1350);
    ["#b77b07", "#fff2a8", "#d99a12", "#fff2a8", "#b77b07"].forEach((col, i) => gold.addColorStop(i / 4, col));
    x.strokeStyle = gold; x.lineWidth = 22; x.strokeRect(30, 30, 1020, 1290); x.lineWidth = 4; x.strokeRect(54, 54, 972, 1242);
    x.textAlign = "center";
    const line = (text, y, size, color = "#fff") => { x.fillStyle = color; x.font = `800 ${size}px "Noto Sans Tamil", sans-serif`; x.fillText(text, 540, y, 920); };
    line("நேதாஜி சுபாஷ் சந்திரபோஸ் இளைஞர் மன்றம், கூரனூர்", 158, 34);
    line("28ஆம் ஆண்டு பொங்கல் விழா 2027", 228, 52, "#ffe27a");
    x.shadowColor = "#000a"; x.shadowBlur = 16;
    line("🏆 வெற்றிச் சான்றிதழ் 🏆", 320, 68, gold);
    x.shadowBlur = 0;
    const img = win.querySelector("img");
    if (img) {
      await img.decode().catch(() => {});
      const k = Math.min(860 / img.naturalWidth, 620 / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
      const left = 540 - w / 2, top = 360 + (620 - h) / 2;
      x.shadowColor = "#ffd12e"; x.shadowBlur = 45; x.fillStyle = gold; x.fillRect(left, top, w, h); x.shadowBlur = 0;
      x.drawImage(img, left, top, w, h);
      x.lineWidth = 14; x.strokeRect(left, top, w, h);
    }
    const text = win.querySelector("p").textContent, cut = text.indexOf(":");
    poly(gold, [90, 1005], [990, 1005], [945, 1055], [990, 1105], [90, 1105], [135, 1055]);
    line(text.slice(cut + 1).trim(), 1080, 68, "#4a0620");
    line(text.slice(0, cut).trim(), 1170, 50);
    line(win.dataset.ev, 1230, 40);
    line("வாழ்த்துகள்! 🌾", 1285, 34, "#ffe27a");
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const file = new File([blob], "pongal-certificate.png", {type: "image/png"});
    if (navigator.canShare?.({files: [file]})) {
      await navigator.share({files: [file], text: "28ஆம் ஆண்டு பொங்கல் விழா 🌾 " + base}).catch(() => {});
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".certbtn");
    if (b) certificate(b.closest(".win"));
  });

  const slides = [...document.querySelectorAll(".slide")];
  for (const ev of events(document)) {
    const slide = ev.head.closest(".slide");
    const b = make("sharebtn", "🔗 இந்தப் போட்டியைப் பகிர்");
    ev.head.before(b);
    b.onclick = () => {
      const url = base + "?e=" + encodeURIComponent(ev.id), text = `${ev.name} 🌾 28ஆம் ஆண்டு பொங்கல் விழா`;
      if (navigator.share) navigator.share({text, url}).catch(() => {});
      else location.href = "https://wa.me/?text=" + encodeURIComponent(text + " " + url);
    };
    if (new URLSearchParams(location.search).get("e") === ev.id) window.showSlide(slides.indexOf(slide));
  }
}

// குடிமகனே(ளே): கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !/குடிமகனே|குடிப்பதற்கு/.test(h1.textContent)) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "kudimagane.webp";
  img.alt = "தண்ணீர் குடிக்கும் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒரு லிட்டர் பாட்டில் தண்ணீரைக் குடிக்க வேண்டும்.<br>2. தண்ணீர் வெளியே சிந்தக் கூடாது.<br>3. முழுவதும் குடித்தால் மட்டுமே கணக்கில் எடுத்துக்கொள்ளப்படும்.<br>4. தண்ணீர் சிந்தினால் கணக்கில் எடுத்துக்கொள்ளப்பட மாட்டாது.<br>5. குறைந்த நேரத்தில் குடிப்பவருக்குப் பரிசு.";
  h3.before(img, title, rules);
}

// ஊதி தள்ளு: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("ஊதி தள்ளு")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "oothi-thallu.webp";
  img.alt = "ஊதி தள்ளு போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. நூலில் கோர்க்கப்பட்ட பேப்பர் கப் பயன்படுத்தப்படும்.<br>2. தொடக்கக் கோட்டில் ஆரம்பிக்க வேண்டும்.<br>3. கப்பை வாயால் ஊதியே முடிவுக் கோடு வரை கொண்டு செல்ல வேண்டும்.<br>4. குறைந்த நேரத்தில் கொண்டு செல்பவருக்குப் பரிசு.";
  h3.before(img, title, rules);
}

// தலைக்கு வந்தது: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("தலைக்கு வந்தது")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "thalai-bucket.webp";
  img.alt = "தலையில் வாளி பலூன் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. தலையில் ஒரு வாளியை வைத்துக்கொள்ள வேண்டும்.<br>2. வாளியை எடுக்கக் கூடாது.<br>3. குச்சியால் பலூனைத் தட்டித் தட்டி வாளிக்குள் போட வேண்டும்.<br>4. குறைந்த நேரத்தில் போடுபவர் வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// பறக்கும் கம்பளம்: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("பறக்கும் கம்பளம்")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "parakkum-kambalam.webp";
  img.alt = "பறக்கும் கம்பளம் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒரு சாக்கின் மீது உட்கார வேண்டும்.<br>2. உட்கார்ந்த நிலையிலேயே சாக்கோடு இழுத்துக்கொண்டு சென்று, முடிவுக் கோட்டைக் கடக்க வேண்டும்.<br>3. எழுந்திருக்கக் கூடாது.";
  h3.before(img, title, rules);
}

// ஒற்றைக் கால் குதிரை: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("ஒற்றைக் கால் குதிரை")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "ottrai-kaal.webp";
  img.alt = "ஒற்றைக் கால் குதிரை போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. தொடக்கக் கோட்டிலிருந்து நொண்டி அடித்துக்கொண்டு வர வேண்டும்.<br>2. முடிவுக் கோட்டில் உள்ள குர்குரே பாக்கெட்டை வாயால் கடித்து எடுக்க வேண்டும்.<br>3. இரண்டு கால்களையும் கீழே வைத்தால் அவுட்.<br>4. கையைக் கீழே வைத்தால் அவுட்.<br>5. முதலில் எடுக்கும் மூன்று பேருக்கு 1, 2, 3 ஆம் இடங்கள்.";
  h3.before(img, title, rules);
}

// புடிச்சுக்கோ கடிச்சுக்கோ: விதிமுறைகள் (pudichuko.gif ஏற்றினால் படமும் வரும்)
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("புடிச்சுக்கோ")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "pudichuko.webp";
  img.alt = "புடிச்சுக்கோ கடிச்சுக்கோ போட்டி";
  img.onerror = () => { if (img.getAttribute("src")) img.style.display = "none"; };
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. கைகள் பின்னால் கட்டப்படும்.<br>2. இடுப்பில் கயிறு கட்டித் தொங்கவிடப்படும். கயிற்றின் நுனியில் முறுக்கு கட்டப்படும்.<br>3. கயிற்றை ஆட்டி, முறுக்கை வாயால் கடித்துச் சாப்பிட வேண்டும்.<br>4. முதலில் சாப்பிட்டு முடிப்பவர் வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// நீதானா அந்த குயில்: விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("அந்த குயில்")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const title = document.createElement("h3"), rules = document.createElement("p");
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒரு பாடலைப் பாட வேண்டும்.<br>2. நன்றாகப் பாடுபவருக்குப் பரிசு.";
  h3.before(title, rules);
}

// நீதானா அந்த குயில்: கிஃப்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("அந்த குயில்")) continue;
  const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("விதிமுறைகள்"));
  const img = document.createElement("img");
  img.src = "kuyil.webp";
  img.alt = "குயில்";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  head?.before(img);
}

// பாட்டுக்குப் பாட்டு: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("பாட்டுக்குப் பாட்டு")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "paattu.webp";
  img.alt = "பாட்டுக்குப் பாட்டு போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. நடுவர் சொல்லும் தமிழ் எழுத்தில் தொடங்கும் பாடலைப் பாட வேண்டும்.<br>2. இரண்டு வரிகள் பாட வேண்டும்.<br>3. எழுத்தைச் சொன்ன பிறகு 1 நிமிடத்துக்கு மேல் பாடாமல் இருந்தால் அவுட்.<br>4. அதிகப் பாடல்கள் பாடுபவர் வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// மௌனம் பேசியதே: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("மௌனம் பேசியதே")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "mounam.webp";
  img.alt = "மௌனம் பேசியதே போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒருவர் ஒரு சீட்டு எடுக்க வேண்டும். அதில் ஒரு சொல் எழுதப்பட்டிருக்கும்.<br>2. அவர் வாயால் சொல்லாமல், நடித்துக் காட்ட வேண்டும்.<br>3. மற்றொருவர் அந்தச் சொல்லைக் கண்டுபிடித்துச் சொல்ல வேண்டும்.<br>4. குறைந்த நேரத்தில் கண்டுபிடிப்பவர்கள் வெற்றியாளர்கள்.";
  h3.before(img, title, rules);
}

// 200 மீட்டர்: index.html-ல் உள்ள கிஃப்களுக்குப் பதிலாகச் சிறிய WebP
document.querySelectorAll(".slide img").forEach(img => {
  for (const attr of ["src", "data-src"]) {
    const v = img.getAttribute(attr);
    if (v === "200m-boys.gif") img.setAttribute(attr, v.replace(".gif", ".webp"));
  }
});

// அரும்புகளின் அலங்காரம்: படம் & அன்பான குறிப்பு
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("அரும்புகளின்")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "arumbugal.webp";
  img.alt = "அரும்புகளின் அலங்காரம்";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "🌸 செல்லக் குழந்தைகளுக்கு";
  rules.className = "rules";
  rules.innerHTML = "உங்களுக்குப் பிடித்த வேஷம் போட்டுக்கொண்டு வாங்க.<br>மேடையில் அழகாக நடந்து, ஆசையாக நடித்துக் காட்டுங்க.<br>நன்றாக நடிக்கும் செல்லங்களுக்குப் பரிசு! 🎁";
  h3.before(img, title, rules);
}

// முயலாமை (மெதுவான பைக் பந்தயம்): படம் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || h1.textContent.trim() !== "முயலாமை") continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "muyal-aamai.webp";
  img.alt = "மெதுவான பைக் பந்தயம்";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. தொடக்கக் கோட்டில் பைக்குடன் தயாராக நிற்க வேண்டும்.<br>2. விசில் அடித்ததும் காலை எடுத்து பைக்கில் வைத்துக்கொள்ள வேண்டும்.<br>3. நடுவில் காலைக் கீழே வைத்தால் அவுட்.<br>4. முடிவுக் கோட்டைக் கடைசியாகக் கடப்பவர் வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// தட்டி தட்டி சேர்த்தேன்: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("தட்டி தட்டி")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "thatti.webp";
  img.alt = "தட்டி தட்டி சேர்த்தேன் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:55vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. ஒரு பெரிய வட்டத்துக்குள் கிளாஸ்கள் வைக்கப்பட்டிருக்கும்.<br>2. பலூனைக் கீழே விழாமல் தட்டிக்கொண்டே இருக்க வேண்டும்.<br>3. அதே நேரத்தில் கிளாஸ்களை எடுத்துச் சிறிய வட்டத்துக்குள் வைக்க வேண்டும்.<br>4. பலூனைத் தட்டும்போது பெரிய வட்டத்தைத் தாண்டி வெளியே சென்றால் அவுட்.<br>5. குறைந்த நேரத்தில் முடிப்பவர் வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// மூச்ச புடி கப்ப முடி: கிஃப் & விதிமுறைகள்
for (const s of document.querySelectorAll(".slide")) {
  const h1 = s.querySelector("h1");
  if (!h1 || !h1.textContent.includes("மூச்ச புடி")) continue;
  const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
  if (!h3) continue;
  const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
  img.src = "mavu.webp";
  img.alt = "அரிசி மாவு கடத்தும் போட்டி";
  img.loading = "lazy";
  img.style.cssText = "width:100%;max-width:600px;max-height:55vh;object-fit:contain";
  title.textContent = "போட்டி விதிமுறைகள்";
  rules.className = "rules";
  rules.innerHTML = "1. கைகள் பின்னால் கட்டப்பட்டிருக்கும்.<br>2. தட்டில் உள்ள அரிசி மாவை, வாயில் அட்டையைப் பிடித்து எடுக்க வேண்டும்.<br>3. அதை இன்னொருவருக்குக் கடத்த வேண்டும்.<br>4. அவர் சிறிது தூரம் நடந்து சென்று, அடுத்த தட்டில் போட வேண்டும்.<br>5. யார் சீக்கிரம் போடுகிறார்களோ அவர்களே வெற்றியாளர்.";
  h3.before(img, title, rules);
}

// தூக்குடா கைப்புள்ள & வலையில் விழுந்த பந்து
for (const [key, src, html] of [
  ["தூக்குடா", "sengal.webp", "1. ஒரு செங்கலைக் கையில் தூக்கிப் பிடித்து நிற்க வேண்டும்.<br>2. கையைக் கீழே இறக்கினால் அவுட்.<br>3. அதிக நேரம் பிடித்து நிற்பவர் வெற்றியாளர்."],
  ["வலையில் விழுந்த", "valai-panthu.jpg", "1. ஒரு குச்சியில் சற்று உயரத்தில் கூடை கட்டப்பட்டிருக்கும்.<br>2. சிறிது தூரத்தில் போடப்பட்ட கோட்டிலிருந்து பந்தைக் கூடைக்குள் போட வேண்டும்.<br>3. அதிக முறை போடும் குழந்தை வெற்றியாளர்."]
]) {
  for (const s of document.querySelectorAll(".slide")) {
    const h1 = s.querySelector("h1");
    if (!h1 || !h1.textContent.includes(key)) continue;
    const h3 = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("முடிவுகள்"));
    if (!h3) continue;
    const img = document.createElement("img"), title = document.createElement("h3"), rules = document.createElement("p");
    img.src = src;
    img.alt = h1.textContent;
    img.loading = "lazy";
    img.style.cssText = "width:100%;max-width:600px;max-height:45vh;object-fit:contain";
    title.textContent = "போட்டி விதிமுறைகள்";
    rules.className = "rules";
    rules.innerHTML = html;
    h3.before(img, title, rules);
  }
}
