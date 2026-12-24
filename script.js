/* refuse d'être affiché dans le cadre d'un autre site (remplace en partie X-Frame-Options) */
if (self !== top && location.hostname.endsWith(".github.io")) {
  document.documentElement.style.display = "none";
  try { top.location = self.location.href; } catch {}
}
const $ = s => document.querySelector(s);
const galerie = $("#galerie"), dlg = $("#visionneuse"), ecran = $("#ecran");
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* hasard reproductible : chaque projet garde toujours les mêmes toiles */
function hasard(graine) {
  return () => (graine = (graine * 16807) % 2147483647) / 2147483647;
}

/* ---------- images de démonstration (t = 0 : la miniature) ---------- */
function dessine(cv, p, t) {
  const c = cv.getContext("2d"), [a, b] = p.demo || ["#4a5548", "#d8d4c2"], r = hasard(p.graine);
  c.fillStyle = a; c.fillRect(0, 0, 640, 360);
  c.fillStyle = b;
  c.beginPath(); c.arc(130 + r() * 380 + Math.sin(t) * 40, 70 + r() * 80, 30 + r() * 55, 0, 7); c.fill();
  c.fillStyle = "#14120e";
  c.beginPath(); c.moveTo(0, 360);
  for (let x = 0; x <= 640; x += 80) c.lineTo(x, 220 + r() * 90);
  c.lineTo(640, 360); c.fill();
  const x = (150 + r() * 300 + t * 35) % 700;           // la silhouette qui marche
  c.fillRect(x, 195, 26, 85);
  c.beginPath(); c.arc(x + 13, 176, 19, 0, 7); c.fill();
  c.fillStyle = "rgba(255,255,255,.13)";                 // grain
  for (let i = 0; i < 900; i++) c.fillRect(r() * 640, (r() * 360 + t * 90) % 360, 2, 2);
}
function toileDemo(p) {
  const cv = document.createElement("canvas");
  cv.width = 640; cv.height = 360; dessine(cv, p, 0);
  return cv;
}

/* ---------- miniature ---------- */
function miniature(p, sansImage) {
  const src = !sansImage && (p.miniature || (p.youtube && `https://i.ytimg.com/vi/${p.youtube}/hqdefault.jpg`));
  if (src) {
    const img = Object.assign(new Image(), { src, alt: "" });
    img.onerror = () => { console.warn("Miniature introuvable : " + src); img.replaceWith(miniature(p, true)); };
    return img;
  }
  if (p.video) return Object.assign(document.createElement("video"),
    { src: p.video + "#t=0.001", preload: "metadata", muted: true, playsInline: true });
  return toileDemo(p);
}

/* ---------- toiles d'araignée : age va de 0 (propre) à 1 (oublié) ---------- */
function toiles(age, graine) {
  if (!age) return "";
  const r = hasard(graine + 7);
  const coins = [[0, 0, 1, 1], [320, 0, -1, 1], [320, 180, -1, -1], [0, 180, 1, -1]];
  const trait = (d, l, o) => `<path d="${d}" stroke-width="${l}" opacity="${o}"/>`;
  let s = "";
  const nb = Math.min(4, Math.ceil(age * 4.4));
  for (let k = 0; k < nb; k++) {
    const [x, y, sx, sy] = coins[(k * 2 + graine + (k > 1)) % 4];
    const taille = (24 + age * 66) * (k ? .55 + r() * .35 : 1);
    const fils = [0, 1, 2, 3, 4].map(i => {
      const ang = i / 4 * Math.PI / 2, l = taille * (.85 + r() * .4);
      return [Math.cos(ang) * l * sx, Math.sin(ang) * l * sy];
    });
    s += `<g class="coin" style="transform-origin:${x}px ${y}px">`;
    fils.forEach(f => s += trait(`M${x} ${y}l${f[0]} ${f[1]}`, .7, .8));
    for (let n = .25; n < 1; n += .25 - age * .09) {
      let d = `M${x + fils[0][0] * n} ${y + fils[0][1] * n}`;
      for (let i = 1; i < 5; i++) {
        const [a, b] = [fils[i - 1], fils[i]];
        d += `Q${x + (a[0] + b[0]) * n * .39} ${y + (a[1] + b[1]) * n * .39} ${x + b[0] * n} ${y + b[1] * n}`;
      }
      s += trait(d, .55, .75);
    }
    s += '</g>';
  }
  if (age > .6) {       // fils qui pendent le long des bords
    for (let i = 0; i < age * 9; i++) {
      const x = 15 + r() * 250, l = 25 + r() * 50, bas = i % 2 ? 180 : 0, sens = bas ? -1 : 1;
      s += trait(`M${x} ${bas}q${l / 2} ${sens * (8 + r() * 18)} ${l} 0`, .5, .7);
    }
  }
  if (age > .85) s +=
    '<g class="araignee"><path d="M270 -40v88" stroke-width=".5"/><g stroke="#14120e" stroke-width="1.2"><ellipse cx="270" cy="52" rx="3" ry="4" fill="#14120e"/><path d="M263 47l7 5 7-5M261 53h18M263 60l7-7 7 7"/></g></g>';
  return `<svg class="toiles" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}

/* ---------- galerie, du plus récent au plus ancien ---------- */
const valides = PROJETS.flatMap(p => {
  const m = String(p.date).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) { console.warn("Date invalide, projet ignoré : " + p.titre); return []; }
  return [Object.assign(p, { date: `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` })];
});
valides.forEach(p => {
  if (!p.youtube) return;
  const lien = String(p.youtube).trim();
  if (/shorts\//.test(lien)) p.vertical ??= true;
  p.youtube = lien.match(/(?:youtu\.be\/|shorts\/|embed\/|[?&]v=|^)([\w-]{11})/)?.[1] || lien;
});
/* identifiant du lien de partage : l'ID YouTube, sinon le titre + la date (ou ton propre "id") */
const slug = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
valides.forEach(p => { p.categorie ??= p["catégorie"]; });   // accepte aussi « catégorie » avec accent
valides.forEach(p => { p.id = String(p.id || p.youtube || `${slug(p.titre)}-${p.date}`); });
valides.sort((a, b) => b.date.localeCompare(a.date));
// à la une : le projet marqué une: true (le plus récent s'il y en a plusieurs ou aucun)
const vedette = valides.find(p => p.une === true) || valides[0];
if (vedette && vedette !== valides[0]) $(".fleche").textContent = "à voir ↓";
/* Stade des toiles : 0 = propre, 1 = complètement oublié. Il dépend de l'ANNÉE civile de la vidéo.
   Paliers selon l'écart avec l'année en cours : cette année, l'an dernier, il y a 2 ans, 3 ans (état final), 4 ans et plus.
   Une vidéo de moins de 6 mois n'a jamais de toile. Ajuste les chiffres pour changer l'ambiance. */
const PALIERS = [0.04, 0.14, 0.30, 0.88, 1];
function stadeToiles(annees, ecart, date) {
  if (annees < .5) return 0;
  const palier = PALIERS[Math.min(ecart, PALIERS.length - 1)];
  const mois = (Number(date.slice(5, 7)) - 1) / 12;        // janvier est un peu plus vieux que décembre
  return Math.min(1, palier + .12 * (1 - mois));
}
function carte(p, i, enTete) {
  p.graine = [...p.titre].reduce((n, c) => n + c.charCodeAt(0), 1);
  const annees = (Date.now() - new Date(p.date)) / 31557600000;
  const ecart = new Date().getFullYear() - Number(p.date.slice(0, 4));   // 0 = cette année, 1 = l'an dernier...
  const age = stadeToiles(annees, ecart, p.date);

  const teintes = ["#d6331f", "#e8b21e", "#2f7d5b", "#e2739b", "#3b63a8"];   // une couleur par année
  const el = document.createElement("article");
  el.className = p.favori || p.favorit ? "projet est-favori" : "projet";
  el.style.cssText = `--r:${[0, 0, -1.3, 0, .6, 0, 0][i % 7]}deg;--teinte:${teintes[new Date(p.date).getFullYear() % 5]};--age:${age};--vieux:${ecart >= 3 ? age : 0}`;   // --vieux : image jaunie seulement à partir de 2023
  el.innerHTML = `<button class="vignette"></button><div class="etiquette"><h2></h2><time datetime="${p.date}"></time><p></p></div>`;
  el.querySelector("h2").textContent = p.titre;
  el.querySelector("p").textContent = p.description || "";
  el.querySelector("time").textContent = new Date(p.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/^1 /, "1er ");
  if (p.categorie) el.querySelector("time").append(", " + p.categorie);
  const v = el.querySelector("button");
  v.setAttribute("aria-label", "Lire " + p.titre);
  v.append(miniature(p));
  v.insertAdjacentHTML("beforeend", toiles(enTete ? 0 : age, p.graine));
  if (enTete) { el.style.setProperty("--age", 0); el.style.setProperty("--vieux", 0); }   // ni toile ni image jaunie
  v.projet = p;
  const badge = texte => v.insertAdjacentHTML("beforeend", '<span class="duree"></span>') ?? (v.lastElementChild.textContent = texte);
  if (p.duree) badge(p.duree);
  else if (p.video) {
    const sonde = document.createElement("video");
    sonde.preload = "metadata";
    sonde.onloadedmetadata = () => { const s = Math.round(sonde.duration); if (s) badge(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`); };
    sonde.src = p.video;
  }
  v.onclick = () => ouvrir(p, v);
  v.onpointerenter = e => e.pointerType === "mouse" && apercu(p, v);
  v.onpointerleave = stopApercu;
  const an = p.date.slice(0, 4);
  if (enTete) el.insertAdjacentHTML("afterbegin", `<p class="affiche-tete"><b>à l’affiche</b><span>vidéo n° ${valides.length - i}, ${an}</span></p>`);
  if (ecart >= 3 && !enTete) el.insertAdjacentHTML("beforeend", '<span class="note">ne pas regarder svp</span>');
  if (!enTete) {
    const groupe = (cote, liste) => {
      const l = liste.filter(([oui]) => oui);
      if (l.length) el.insertAdjacentHTML("beforeend", `<p class="marques ${cote}">${l.map(([, c, t]) => `<span class="${c}">${t}</span>`).join("")}</p>`);
    };
    groupe("gauche", [[p === vedette, "une", "vidéo à la une"]]);
    groupe("droite", [[p.favori || p.favorit, "favori", "★ coup de cœur"], [p.first, "premiere", "ma première vidéo"], [p.nul, "nul", "nul"]]);
    el.style.animationDelay = Math.min(i, 4) * 90 + "ms";
  }
  return el;
}
if (vedette) $("#affiche").append(carte(vedette, valides.indexOf(vedette), true));
/* catalogue : une rangée à part pour chaque année, favoris regroupés en tête sur demande */
const estFavori = p => !!(p.favori || p.favorit);
const cartes = new Map(valides.map((p, i) => [p, carte(p, i, false)]));
const categoriesActives = new Set();     // catégories cochées dans le menu (en minuscules) ; vide = tout afficher
function listeCats(p) { return String(p.categorie || "").split(/[,;/]/).map(s => s.trim()).filter(Boolean); }
const MOT_VIDE = "Pas de vidéo cette année… ou alors je n’assume pas de les mettre en public.";
function afficher(favorisDabord) {
  stopApercu();
  if (!valides.length) return;
  const pool = categoriesActives.size ? valides.filter(p => listeCats(p).some(c => categoriesActives.has(c.toLowerCase()))) : valides;
  if (!pool.length) return;
  const groupes = [], favoris = pool.filter(estFavori);
  if (categoriesActives.size) {                   // filtre actif : une seule grille, sans séparation par année
    groupes.push({ titre: null, liste: favorisDabord ? [...favoris, ...pool.filter(p => !estFavori(p))] : pool });
  } else {
  if (favorisDabord && favoris.length) groupes.push({ titre: "coups de cœur", liste: favoris });
  const an = p => Number(p.date.slice(0, 4));
  const haut = Math.max(...pool.map(an)), bas = Math.min(...pool.map(an));
  for (let a = haut; a >= bas; a--) {            // toutes les années entre la première et la dernière, même vides
    const toutes = pool.filter(p => an(p) === a);
    const liste = toutes.filter(p => !(favorisDabord && estFavori(p)));
    if ((!toutes.length && !categoriesActives.size) || liste.length) groupes.push({ titre: String(a), annee: a, liste });
  }
  }
  galerie.replaceChildren(...groupes.map(({ titre, annee, liste }) => {
    const g = document.createElement("section");
    g.className = titre === null ? "groupe groupe-plat" : liste.length ? "groupe" : "groupe groupe-vide";
    if (annee) g.dataset.annee = annee;
    g.innerHTML = titre === null ? "" : `<h3 class="annee">${titre}</h3>`;
    if (liste.length) g.append(...liste.map(p => cartes.get(p)));
    else g.insertAdjacentHTML("beforeend", `<p class="vide">${MOT_VIDE}</p>`);
    return g;
  }));
  verifierHaut();
}

const dates = valides.map(p => p.date.slice(0, 4)).sort();
if (dates.length) $("#compte").textContent = `${dates.length} vidéo${dates.length > 1 ? "s" : ""}, de ${dates[0]} à ${dates.at(-1)}`;

/* ---------- aperçu au survol : la miniature se met à vivre (muette) ---------- */
let apercuActif = null;
function apercu(p, v) {
  stopApercu();
  if (calme || actif) return;
  const m = v.firstElementChild, a = apercuActif = { m, p, t: 0 };
  if (m.tagName === "IMG" && p.video) {
    a.film = Object.assign(document.createElement("video"), { src: p.video, muted: true, loop: true, playsInline: true, className: "film" });
    m.after(a.film);
    a.film.play().catch(() => {});
  } else if (m.tagName === "VIDEO") m.play().catch(() => {});
  else if (m.tagName === "CANVAS") {
    const debut = performance.now();
    const image = n => { a.t = Math.max(0, n - debut) / 1000; dessine(m, p, a.t); a.id = requestAnimationFrame(image); };
    a.id = requestAnimationFrame(image);
  }
}
function stopApercu() {
  if (!apercuActif) return;
  const { m, p, id, film } = apercuActif;
  film?.remove();
  cancelAnimationFrame(id);
  if (m.tagName === "VIDEO") { m.pause(); m.currentTime = .001; }
  else if (m.tagName === "CANVAS") dessine(m, p, 0);
  apercuActif = null;
}

/* ---------- ouverture / fermeture ---------- */
let actif = null, boucle = 0;
history.scrollRestoration = "manual";

/* photo instantanée de ce qui est à l'écran : aucun rechargement, donc aucun saut */
function cliche(m) {
  const w = m?.videoWidth || m?.naturalWidth || (m?.tagName === "CANVAS" && m.width);
  if (!w || (m.tagName === "VIDEO" && m.readyState < 2)) return null;
  const cv = Object.assign(document.createElement("canvas"), { width: w, height: m.videoHeight || m.naturalHeight || m.height });
  cv.getContext("2d").drawImage(m, 0, 0);
  return cv;
}
/* place le lecteur à sa taille finale ; l'animation ne fait ensuite que des transform */
function placer() {
  const l = dlg.clientWidth, h = dlg.clientHeight;
  const court = h < 500;
  const R = actif.p.vertical ? 9 / 16 : 16 / 9;
  const w = Math.min(court ? l - 176 : l * .96, (h - (court ? 16 : 128)) * R), ht = w / R;
  Object.assign(ecran.style, { width: w + "px", height: ht + "px", left: (l - w) / 2 + "px", top: (h - ht) / 2 + "px" });
}
/* le cadre du lecteur quand il est exactement posé sur la miniature (inclinaison comprise) */
function versVignette(v) {
  const r = v.getBoundingClientRect(), W = v.offsetWidth, H = v.offsetHeight;
  const m = new DOMMatrix(getComputedStyle(v.closest(".projet")).transform);
  return { left: r.left + r.width / 2 - W / 2 + "px", top: r.top + r.height / 2 - H / 2 + "px",
    width: W + "px", height: H + "px", transform: `rotate(${Math.atan2(m.b, m.a)}rad)` };
}
const cadre = () => {
  const s = getComputedStyle(ecran);
  return { left: s.left, top: s.top, width: s.width, height: s.height, transform: s.transform };
};
const duree = ms => calme ? 1 : ms;
const fondu = (el, de, a, ms, delai = 0) =>
  el.animate({ opacity: [de, a] }, { duration: duree(ms), delay: calme ? 0 : delai, fill: "both" });

async function ouvrir(p, v) {
  if (actif) return;
  const vu = apercuActif;
  const image = cliche(v.firstElementChild) || miniature(p);
  const t = vu?.p === p ? vu.t : 0, filtre = getComputedStyle(v.firstElementChild).filter;
  stopApercu();
  const moi = actif = { p, v, y: scrollY, filtre };
  history.pushState({ video: true }, "");
  ecran.replaceChildren(image);
  $("#legende").textContent = p.titre;
  document.documentElement.style.overflow = "hidden";
  dlg.showModal();
  placer();
  const depart = versVignette(v);
  const toile = v.querySelector(".toiles")?.cloneNode(true);
  if (toile) {                      // entrer dans le projet balaie la poussière
    const bord = 14;
    Object.assign(toile.style, { inset: -bord + "px", width: `calc(100% + ${2 * bord}px)`, height: `calc(100% + ${2 * bord}px)` });
    ecran.append(toile);
    toile.animate({ opacity: [1, 0], transform: ["scale(1)", "scale(1.14)"] },
      { duration: duree(520), delay: calme ? 0 : 120, easing: "ease-in", fill: "forwards" }).onfinish = () => toile.remove();
  }
  v.style.visibility = "hidden";    // la miniature "quitte" son boîtier
  dlg.classList.add("ouverte");
  moi.anim = ecran.animate([{ ...depart, filter: filtre }, { ...cadre(), transform: "none", filter: "none" }],
    { duration: duree(720), easing: "cubic-bezier(.65,0,.15,1)" });
  try { await moi.anim.finished; } catch { return; }
  if (actif === moi && !moi.ferme) { moi.pret = true; lancer(p, image, t); }
}

function message(texte) {
  ecran.append(Object.assign(document.createElement("p"), { className: "panne", textContent: texte }));
}
function lancer(p, image, t) {
  const reveler = () => fondu(image, 1, 0, 350).finished.then(() => image.remove());
  if (p.youtube) {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${p.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
    f.allow = "autoplay; fullscreen; encrypted-media"; f.title = p.titre;
    f.onload = () => {
      reveler();   // redemande la lecture (utile pour les Shorts)
      f.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "https://www.youtube-nocookie.com");
    };
    image.style.pointerEvents = "none";
    ecran.prepend(f);
  } else if (p.video) {
    const v = document.createElement("video");
    Object.assign(v, { src: p.video, controls: true, playsInline: true });
    image.style.pointerEvents = "none";
    ecran.prepend(v);
    v.addEventListener("error", () => message("Vidéo introuvable ou illisible : " + p.video));
    v.addEventListener("playing", reveler, { once: true });
    v.play().catch(reveler);
  } else if (!p.demo) {
    message("Vidéo pas encore en ligne.");
  } else {
    let avant, pause = false;
    image.onclick = () => pause = !pause;
    const suite = n => {
      if (!pause && avant) t += (n - avant) / 1000;
      avant = n;
      dessine(image, p, t);
      boucle = requestAnimationFrame(suite);
    };
    boucle = requestAnimationFrame(suite);
  }
}

async function fermer() {
  if (!actif || actif.ferme) return;
  const moi = actif, { p, v } = moi;
  moi.ferme = true;
  cancelAnimationFrame(boucle);
  const ici = cadre();       // marche aussi si on ferme en plein élan
  moi.anim.cancel();
  const lu = ecran.querySelector("video") || ecran.querySelector("canvas");
  const dernier = cliche(lu), premier = cliche(v.firstElementChild) || miniature(p);
  ecran.replaceChildren(...[dernier, premier].filter(Boolean));
  if (dernier) fondu(premier, 0, 1, 450);              // la première image revient en fondu
  dlg.classList.remove("ouverte");
  scrollTo({ top: moi.y, behavior: "instant" });
  if (moi.redim) v.scrollIntoView({ block: "nearest", behavior: "instant" });
  const retour = ecran.animate([{ ...ici, filter: "none" }, { ...versVignette(v), filter: moi.filtre }],
    { duration: duree(580), easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" });
  await retour.finished;
  v.style.visibility = "";
  const toile = v.querySelector(".toiles");
  if (toile) fondu(toile, 0, 1, 1600, 150);            // la poussière se redépose
  const y = scrollY;
  dlg.close();
  retour.cancel();
  ecran.replaceChildren();
  document.documentElement.style.overflow = "";
  v.focus({ preventScroll: true });
  scrollTo({ top: y, behavior: "instant" });
  actif = null;
}

let retourDemande = false;
function demandeRetour() {
  if (!actif || actif.ferme || retourDemande) return;
  if (history.state?.video) { retourDemande = true; history.back(); } else fermer();
}
addEventListener("keydown", e => { if (e.key === "Escape" && actif) { e.preventDefault(); demandeRetour(); } });
dlg.addEventListener("close", demandeRetour);
$("#retour").onclick = demandeRetour;
dlg.addEventListener("cancel", e => { e.preventDefault(); demandeRetour(); });
addEventListener("popstate", () => { retourDemande = false; fermer(); });
addEventListener("resize", () => { if (actif && !actif.ferme) { actif.redim = true; actif.anim.finish(); placer(); } });


afficher(false);
if (valides.some(estFavori)) {
  const tri = Object.assign(document.createElement("button"), { id: "tri", type: "button", textContent: "★ coups de cœur d’abord" });
  tri.setAttribute("aria-pressed", "false");
  tri.onclick = () => {
    const actifTri = tri.getAttribute("aria-pressed") !== "true";
    tri.setAttribute("aria-pressed", actifTri);
    afficher(actifTri);
  };
  $("#compte").before(tri);
}

/* bulle de contact : s'ouvre au clic, se ferme au second clic, à côté ou avec Échap */
const boutonContact = $("#contact-btn");
if (boutonContact) {
  const bulle = $("#bulle");
  let minuteurBulle;
  bulle.hidden = true;                 // fermée : retirée de l'affichage (elle ne peut plus faire déborder la page)
  const basculer = ouvert => {
    clearTimeout(minuteurBulle);
    if (ouvert) { bulle.hidden = false; void bulle.offsetWidth; requestAnimationFrame(() => bulle.scrollIntoView({ block: "nearest", behavior: calme ? "auto" : "smooth" })); }
    else minuteurBulle = setTimeout(() => bulle.hidden = true, 500);
    bulle.classList.toggle("ouverte-bulle", ouvert);
    boutonContact.setAttribute("aria-expanded", ouvert);
  };
  boutonContact.onclick = () => basculer(boutonContact.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", e => { if (!e.target.closest(".contact")) basculer(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") basculer(false); });
}

/* un clic sur le numéro le copie dans le presse-papier (le lien WhatsApp ne change pas) */
const numero = $('#bulle a[href^="tel:"]');
if (numero) {
  const texte = numero.textContent;
  let retourTexte;
  numero.addEventListener("click", async e => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(texte);
      numero.textContent = "numéro copié ✓";
    } catch {
      numero.textContent = texte + " (copie impossible)";
    }
    clearTimeout(retourTexte);
    retourTexte = setTimeout(() => numero.textContent = texte, 1800);
  });
}

/* vidéo précédente / suivante, dans l'ordre affiché par le catalogue */
function changer(sens) {
  if (!actif?.pret || actif.ferme) return;
  const liste = [...galerie.querySelectorAll(".vignette")];
  if (liste.length < 2) return;
  const i = liste.findIndex(x => x.projet === actif.p);
  const v = liste[(i + sens + liste.length) % liste.length];
  cancelAnimationFrame(boucle);
  actif.v.style.visibility = "";
  Object.assign(actif, { p: v.projet, v, filtre: getComputedStyle(v.firstElementChild).filter });
  const image = cliche(v.firstElementChild) || miniature(v.projet);
  ecran.replaceChildren(image);
  placer();
  $("#legende").textContent = v.projet.titre;
  v.style.visibility = "hidden";
  v.scrollIntoView({ block: "center", behavior: "instant" });   // à la fermeture, on revient sur cette vidéo
  actif.y = scrollY;
  fondu(ecran, 0, 1, 300).finished.then(a => a.cancel());
  lancer(v.projet, image, 0);
}
[[-1, "precedente", "‹", "Vidéo précédente"], [1, "suivante", "›", "Vidéo suivante"]].forEach(([sens, id, signe, nom]) => {
  const b = Object.assign(document.createElement("button"), { type: "button", id, className: "fleche-video", textContent: signe });
  b.setAttribute("aria-label", nom);
  b.onclick = () => changer(sens);
  dlg.append(b);
});
addEventListener("keydown", e => {
  if (e.target.tagName === "VIDEO") return;   // les flèches servent déjà à avancer dans la vidéo
  if (e.key === "ArrowLeft") changer(-1);
  if (e.key === "ArrowRight") changer(1);
});

/* durée des vidéos YouTube, lue automatiquement : un lecteur invisible et MUET démarre,
   annonce la durée, puis disparaît. Une vidéo à la fois, et le résultat est gardé en mémoire. */
const enDuree = s => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
function lireDuree(id) {
  try { const gardee = localStorage.getItem("duree-" + id); if (gardee) return Promise.resolve(+gardee); } catch {}
  return new Promise(fini => {
    const origine = "https://www.youtube-nocookie.com";
    const f = document.createElement("iframe");
    f.allow = "autoplay"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0;pointer-events:none;z-index:-1;border:0";
    f.src = `${origine}/embed/${id}?autoplay=1&mute=1&playsinline=1&controls=0&enablejsapi=1`;
    const terminer = s => {
      clearInterval(appel); clearTimeout(limite); removeEventListener("message", recevoir); f.remove();
      if (s) try { localStorage.setItem("duree-" + id, s); } catch {}
      fini(s);
    };
    const recevoir = e => {
      if (e.origin !== origine || e.source !== f.contentWindow) return;
      try { const s = Math.round(JSON.parse(e.data).info?.duration); if (s > 0) terminer(s); } catch {}
    };
    addEventListener("message", recevoir);
    const appel = setInterval(() => f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id }), origine), 400);
    const limite = setTimeout(() => terminer(0), 10000);
    document.body.append(f);
  });
}
(async () => {
  const vignettes = [...document.querySelectorAll(".vignette"), ...[...cartes.values()].map(c => c.querySelector(".vignette"))];
  const uniques = [...new Set(vignettes)].filter(v => v.projet.youtube && !v.projet.duree);
  for (const id of new Set(uniques.map(v => v.projet.youtube))) {
    const s = await lireDuree(id);
    if (!s) continue;
    uniques.filter(v => v.projet.youtube === id).forEach(v => {
      v.insertAdjacentHTML("beforeend", '<span class="duree"></span>');
      v.lastElementChild.textContent = enDuree(s);
    });
  }
})();


/* ---------- bouton « remonter » : il apparaît quand on est descendu sous 2025 (2025 n'est plus visible) ---------- */
const ANNEE_BOUTON_HAUT = 2024;   // à partir de cette année (ou plus ancienne), on propose de remonter
function verifierHaut() {
  const bas = document.getElementById("bas");     // flèche « descends » : seulement tout en haut, et jamais par-dessus le bouton de contact
  if (bas) {
    let gene = false;
    const c = document.getElementById("contact-btn");
    if (c) { const a = bas.getBoundingClientRect(), r = c.getBoundingClientRect(); gene = a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; }
    bas.classList.toggle("visible", scrollY < 40 && !gene);
  }
  const b = document.getElementById("haut");
  if (!b) return;
  const groupes = [...galerie.querySelectorAll(".groupe[data-annee]")];
  const cible = groupes.find(g => Number(g.dataset.annee) <= ANNEE_BOUTON_HAUT);
  let voir;
  if (!cible) voir = scrollY > innerHeight * 2.5;     // pas d'année concernée : après quelques écrans
  else {
    const avant = groupes[groupes.indexOf(cible) - 1];
    voir = avant ? avant.getBoundingClientRect().bottom <= 0 : cible.getBoundingClientRect().top <= 0;
  }
  b.classList.toggle("visible", voir);
}
const btnHaut = Object.assign(document.createElement("button"), { id: "haut", type: "button", textContent: "↑" });
btnHaut.setAttribute("aria-label", "Remonter en haut de la page");
btnHaut.onclick = () => scrollTo({ top: 0, behavior: calme ? "auto" : "smooth" });
document.body.append(btnHaut);
let attenteHaut = 0;
addEventListener("scroll", () => { attenteHaut ||= requestAnimationFrame(() => { attenteHaut = 0; verifierHaut(); }); }, { passive: true });
addEventListener("resize", verifierHaut);
verifierHaut();

/* ---------- partager : le lien rouvre le site directement sur la vidéo ---------- */
const lienDe = p => new URL("?video=" + encodeURIComponent(p.id), location.href).href;
const boutonPartage = Object.assign(document.createElement("button"), { type: "button", id: "partager", textContent: "partager" });
boutonPartage.setAttribute("aria-label", "Partager cette vidéo");
let retourPartage;
boutonPartage.onclick = async () => {
  if (!actif) return;
  const p = actif.p, url = lienDe(p);
  const dit = t => {
    boutonPartage.textContent = t;
    boutonPartage.toggleAttribute("data-fait", t.includes("✓"));
    clearTimeout(retourPartage);
    retourPartage = setTimeout(() => { boutonPartage.textContent = "partager"; boutonPartage.removeAttribute("data-fait"); }, 2000);
  };
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {      // téléphone : menu de partage du système
    try { await navigator.share({ title: p.titre, text: `${p.titre}, une vidéo de Marius Giraud Delaplace`, url }); }
    catch (e) { if (e.name !== "AbortError") dit("échec"); }
    return;
  }
  try { await navigator.clipboard.writeText(url); dit("lien copié ✓"); } catch { dit("échec"); }
};
dlg.append(boutonPartage);

/* ---------- lien reçu (?video=...) : la vidéo s'ouvre toute seule à l'arrivée ---------- */
const demandee = new URLSearchParams(location.search).get("video");
const cibleLien = demandee && valides.find(p => p.id === demandee);
if (cibleLien) {
  document.documentElement.classList.add("lien-direct");        // pas d'animation d'arrivée : on ouvre tout de suite
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(() => {
    history.replaceState(null, "", location.pathname + location.hash);    // adresse propre
    const v = cartes.get(cibleLien).querySelector(".vignette");
    v.scrollIntoView({ block: "center", behavior: "instant" });
    ouvrir(cibleLien, v);
  }, 60));
}


/* ---------- petite flèche en bas de l'écran, tout en haut de la page : elle invite à descendre ---------- */
const btnBas = Object.assign(document.createElement("button"), { id: "bas", type: "button", textContent: "↓" });
btnBas.setAttribute("aria-label", "Descendre voir les vidéos");
btnBas.onclick = () => $(".selection").scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" });
document.body.append(btnBas);
verifierHaut();



/* ---------- filtre par catégorie : un bouton, un menu déroulant avec des cases à cocher ---------- */
const categories = new Map();
valides.forEach(p => listeCats(p).forEach(c => {
  const cle = c.toLowerCase();
  if (!categories.has(cle)) categories.set(cle, { label: c, n: 0 });
  categories.get(cle).n++;
}));
if (categories.size >= 2) {                       // inutile avec une seule catégorie
  const bloc = document.createElement("div");
  bloc.className = "filtre-cat";
  const bouton = Object.assign(document.createElement("button"), { type: "button", id: "cat-btn", textContent: "catégories" });
  bouton.setAttribute("aria-expanded", "false");
  bouton.setAttribute("aria-controls", "cat-menu");
  const menu = Object.assign(document.createElement("div"), { id: "cat-menu" });
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", "Filtrer par catégorie");
  const reset = Object.assign(document.createElement("button"), { type: "button", id: "cat-reset", textContent: "reset", disabled: true });
  const cases = [...categories].map(([cle, c]) => {
    const l = document.createElement("label"), i = Object.assign(document.createElement("input"), { type: "checkbox", value: cle });
    l.append(i, Object.assign(document.createElement("span"), { textContent: c.label }), Object.assign(document.createElement("small"), { textContent: c.n }));
    i.onchange = () => { i.checked ? categoriesActives.add(cle) : categoriesActives.delete(cle); appliquer(); };
    return i;
  });
  const appliquer = () => {
    const n = categoriesActives.size;
    bouton.textContent = n ? `catégories (${n})` : "catégories";
    bouton.setAttribute("aria-pressed", n > 0);
    reset.disabled = n === 0;
    placerMenu();
    afficher($("#tri")?.getAttribute("aria-pressed") === "true");
  };
  reset.onclick = () => { categoriesActives.clear(); cases.forEach(i => i.checked = false); appliquer(); };
  menu.append(...cases.map(i => i.parentNode), reset);
  bloc.append(bouton, menu);
  $("#compte").before(bloc);                       // juste à droite du bouton « coups de cœur »
  /* si le menu dépasserait de l'écran à droite, il s'aligne sur le bord droit du bouton */
  const placerMenu = () => {
    menu.classList.remove("a-droite");
    menu.classList.toggle("a-droite", bloc.getBoundingClientRect().left + menu.offsetWidth > innerWidth - 12);
  };
  placerMenu();
  addEventListener("resize", placerMenu);
  let minuteurMenu;
  menu.hidden = true;                  // fermé : retiré de l'affichage ; sa place se calcule à chaque ouverture
  const basculer = ouvert => {
    clearTimeout(minuteurMenu);
    if (ouvert) { menu.hidden = false; placerMenu(); void menu.offsetWidth; }
    else minuteurMenu = setTimeout(() => menu.hidden = true, 320);
    bouton.setAttribute("aria-expanded", ouvert);
  };
  bouton.onclick = () => basculer(bouton.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", e => { if (!e.target.closest(".filtre-cat")) basculer(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && bouton.getAttribute("aria-expanded") === "true") { basculer(false); bouton.focus(); } });
}
