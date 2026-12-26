import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export const app = initializeApp({
  apiKey: "AIzaSyB_AWPPJsm0UId2JZfW2QkdNWlc6wx04KA",
  authDomain: "knscpongal-2d32d.firebaseapp.com",
  projectId: "knscpongal-2d32d",
  appId: "1:61477850616:web:8a52b7db75b4b5513e1a0d",
  measurementId: "G-0KXBLZP1SE"
});
export const db = getFirestore(app);
export const PLACES = ["🥇 முதல்", "🥈 இரண்டாம்", "🥉 மூன்றாம்"];
// index.html-ல் "போட்டி முடிவுகள்" உள்ள ஒவ்வொரு பக்கமும் ஒரு போட்டி
export function events(doc) {
  return [...doc.querySelectorAll(".slide")].flatMap(s => {
    const head = [...s.querySelectorAll("h3")].find(h => h.textContent.includes("போட்டி முடிவுகள்"));
    if (!head) return [];
    const name = [s.querySelector("h1"), s.querySelector("h2")].map(e => e ? e.textContent.trim() : "").join(" - ");
    return [{id: name.replaceAll("/", " "), name, head}];
  });
}
