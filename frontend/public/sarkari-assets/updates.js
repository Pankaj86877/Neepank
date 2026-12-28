/* Official Sarkari Updates module — extracted from Neepank-Sarkari-Updates.html (official portals snapshot + sync) */
import "./icons.js";

const initial = {"asOf":"2026-12-23","failed":[],"posts":[{"title":"Advertisement for selection to the post of Assistant Commandant(GD) in CAPFs through Limited Departmental Competitive Examination for the vacancy year-2026.","date":"2026-12-23","type":"Jobs & forms","url":"https://recruitment.ssb.gov.in/#:~:text=Advertisement%20for%20selection%20to%20the%20post%20of%20Assistant%20Commandant%28GD%29%20in%20CAPFs%20through%20Limited%20Departmental%20Competitive%20Examination%20for%20the%20vacancy%20year-2026.","source":"SSB"},{"title":"Biomedical Engineer(Contractual) · Surat (2 posts)","date":"2026-12-23","deadline":"2026-12-31","type":"Jobs & forms","url":"https://www.suratmunicipal.gov.in/Recruitment/","source":"SMC"},{"title":"Details of Candidate whose revised result cleared from SSC for the post of Constable (GD) -2021","date":"2026-12-15","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20Candidate%20whose%20revised%20result%20cleared%20from%20SSC%20for%20the%20post%20of%20Constable%20%28GD%29%20-2021","source":"SSB"},{"title":"North Eastern-Space Applications Centre (NE-SAC) , Shillong · Project Scientist-C, Research Scientist, Junior Research Fellow, Project Assocaite-II and Project Associate-I. (NESAC/RMT-TEMP/WI-03/2026)","date":"2026-12-15","type":"Jobs & forms","url":"https://www.isro.gov.in/NESACRecruitment25.html","deadline":null,"source":"ISRO"},{"title":"Advertisement for the post of Additional Judge Attorney General (Commandant) and Deputy Judge Attorney General (Deputy Commandant) in Sashastra Seema Bal (SSB) on Deputation/Re-employment basis.","date":"2026-12-12","type":"Jobs & forms","url":"https://recruitment.ssb.gov.in/#:~:text=Advertisement%20for%20the%20post%20of%20Additional%20Judge%20Attorney%20General%20%28Commandant%29%20and%20Deputy%20Judge%20Attorney%20General%20%28Deputy%20Commandant%29%20in%20Sashastra%20Seema%20Bal%20%28SSB%29%20on%20Deputation%2FRe-employment%20basis.","source":"SSB"},{"title":"Notice for Documentation, DME and RME for the post of Head Constable (Ministerial) -2020","date":"2026-12-04","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Notice%20for%20Documentation%2C%20DME%20and%20RME%20for%20the%20post%20of%20Head%20Constable%20%28Ministerial%29%20-2020","source":"SSB"},{"title":"List of Candidates declared qualified in Typing/Skill Test and Shortlisted for DV, DME/RME for the post of HC(Min) -2020 in SSB.","date":"2026-12-01","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=List%20of%20Candidates%20declared%20qualified%20in%20Typing%2FSkill%20Test%20and%20Shortlisted%20for%20DV%2C%20DME%2FRME%20for%20the%20post%20of%20HC%28Min%29%20-2020%20in%20SSB.","source":"SSB"},{"title":"E-Admit Card for conducting DV, DME/RME of HC(Min) examination-2020 in SSB.","date":"2026-12-01","type":"Admit cards & dates","url":"https://recruitment.ssb.gov.in/#:~:text=E-Admit%20Card%20for%20conducting%20DV%2C%20DME%2FRME%20of%20HC%28Min%29%20examination-2020%20in%20SSB.","source":"SSB"},{"source":"DSSSB","date":"2026-11-30","title":"Delhi courts recruitment 04/2026 · check the November correction for assistant posts","type":"Other","url":"https://dsssb.delhi.gov.in/dsssb-vacancies"},{"title":"Advertisement for the post of Commandant (Engineer) in SSB on deputation/re-employment basis.","date":"2026-11-30","type":"Jobs & forms","url":"https://recruitment.ssb.gov.in/#:~:text=Advertisement%20for%20the%20post%20of%20Commandant%20%28Engineer%29%20in%20SSB%20on%20deputation%2Fre-employment%20basis.","source":"SSB"},{"title":"Advertisement for the post of Deputy Commandant (Engineer) in SSB on deputation basis.","date":"2026-11-30","type":"Jobs & forms","url":"https://recruitment.ssb.gov.in/#:~:text=Advertisement%20for%20the%20post%20of%20Deputy%20Commandant%20%28Engineer%29%20in%20SSB%20on%20deputation%20basis.","source":"SSB"},{"title":"Notice for Conduct of DV , DME and RME for the post of HC (Min) -2020","date":"2026-11-25","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Notice%20for%20Conduct%20of%20DV%20%2C%20DME%20and%20RME%20for%20the%20post%20of%20HC%20%28Min%29%20-2020","source":"SSB"},{"title":"Details of Candidate whose withheld result cleared after concerned authority for the post of Constable (GD) -2025","date":"2026-11-23","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20Candidate%20whose%20withheld%20result%20cleared%20after%20concerned%20authority%20for%20the%20post%20of%20Constable%20%28GD%29%20-2025","source":"SSB"},{"title":"Final result of selected candidates for the post of Constable (GD) through remusteration for the vacancy year 2026","date":"2026-11-20","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Final%20result%20of%20selected%20candidates%20for%20the%20post%20of%20Constable%20%28GD%29%20through%20remusteration%20for%20the%20vacancy%20year%202026","source":"SSB"},{"title":"Details of candidate whose withheld result cleared after verification from concerned authority for the post of Constable (Non GD)-2023","date":"2026-11-19","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20candidate%20whose%20withheld%20result%20cleared%20after%20verification%20from%20concerned%20authority%20for%20the%20post%20of%20Constable%20%28Non%20GD%29-2023","source":"SSB"},{"title":"Notice for Download e-Admit Card for 2nd Stage recruitment for the Post of Constable (GD) under Sports Quota - 2026","date":"2026-11-16","type":"Admit cards & dates","url":"https://recruitment.ssb.gov.in/#:~:text=Notice%20for%20Download%20e-Admit%20Card%20for%202nd%20Stage%20recruitment%20for%20the%20Post%20of%20Constable%20%28GD%29%20under%20Sports%20Quota%20-%202026","source":"SSB"},{"source":"DSSSB","date":"2026-11-06","title":"Delhi recruitment 06/2026 · electrical junior engineers and multi-tasking staff","type":"Jobs & forms","url":"https://dsssb.delhi.gov.in/dsssb-vacancies"},{"title":"Details of Candidate whose withheld result cleared after deposition of required documents for the post of CT(GD) under sports quota-2026 Stage-I.","date":"2026-11-04","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20Candidate%20whose%20withheld%20result%20cleared%20after%20deposition%20of%20required%20documents%20for%20the%20post%20of%20CT%28GD%29%20under%20sports%20quota-2026%20Stage-I.","source":"SSB"},{"title":"Important Notice: E-Admit Card for the post of HC(Min)-2020 for the Skill Test (Typing Test).","date":"2026-11-03","type":"Admit cards & dates","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%3A%20E-Admit%20Card%20for%20the%20post%20of%20HC%28Min%29-2020%20for%20the%20Skill%20Test%20%28Typing%20Test%29.","source":"SSB"},{"title":"Important Notice : List of Candidates declared qualified in written examination (CBT) and Shortlisted for Typing / Skill Test for the post of HC (Min) -2020.","date":"2026-11-02","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%20%3A%20List%20of%20Candidates%20declared%20qualified%20in%20written%20examination%20%28CBT%29%20and%20Shortlisted%20for%20Typing%20%2F%20Skill%20Test%20for%20the%20post%20of%20HC%20%28Min%29%20-2020.","source":"SSB"},{"title":"Regarding the Skill/Typing Test for Head Constable (Min)-2020 conducted by Sashastra Seema Bal (SSB).","date":"2026-10-30","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Regarding%20the%20Skill%2FTyping%20Test%20for%20Head%20Constable%20%28Min%29-2020%20conducted%20by%20Sashastra%20Seema%20Bal%20%28SSB%29.","source":"SSB"},{"title":"Important Notice : Recruitment for the post of CT (GD) under sports quota exam-2026 (Stage - II) in SSB.","date":"2026-10-28","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%20%3A%20Recruitment%20for%20the%20post%20of%20CT%20%28GD%29%20under%20sports%20quota%20exam-2026%20%28Stage%20-%20II%29%20in%20SSB.","source":"SSB"},{"title":"Department of Space (DOS) · Recruitment to the post of Accounts Officer (Finance) (A.26012/1/2023-I (Vol.II))","date":"2026-10-26","type":"Jobs & forms","url":"https://www.isro.gov.in/DOSRecruitment11.html","deadline":null,"source":"ISRO"},{"title":"U R Rao Satellite Centre,(URSC) · Recruitment to the posts of Technician - B/ Heavy Vehicle Driver - A/ Light Vehicle Driver - A/ Staff Car Driver- A (URSC:04:2026)","date":"2026-10-24","type":"Jobs & forms","url":"https://www.isro.gov.in/URSCRecruitment13.html","deadline":"2026-11-13","source":"ISRO"},{"title":"Final result of selected candidates/ withheld candidates for the post of CT(GD) under Sports Quota - 2026 Stage-I.","date":"2026-10-21","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Final%20result%20of%20selected%20candidates%2F%20withheld%20candidates%20for%20the%20post%20of%20CT%28GD%29%20under%20Sports%20Quota%20-%202026%20Stage-I.","source":"SSB"},{"title":"Details of Candidate whose result cleared from SSC/CRPF in compliance of Court order for the post of Constable (GD)-2025.","date":"2026-10-19","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20Candidate%20whose%20result%20cleared%20from%20SSC%2FCRPF%20in%20compliance%20of%20Court%20order%20for%20the%20post%20of%20Constable%20%28GD%29-2025.","source":"SSB"},{"title":"SatishDhawan Space Centre (SDSC) SHAR , Sriharikota · Recruitment to the position of Technical Assistant, Scientific Assistant, Library Assistant ‘A’, Nurse ‘B’, Technician ‘B’/Draughtsman ‘B’, Fireman ‘A’, LVD ‘A’ & HVD ‘A’, Multi-Tasking Staff (SDSC SHAR/RMT/03/2026)","date":"2026-10-19","type":"Jobs & forms","url":"https://www.isro.gov.in/SDSCRecruitment26.html","deadline":"2026-11-09","source":"ISRO"},{"source":"DSSSB","date":"2026-10-15","title":"Junior laboratory assistant 18/26 · Delhi vacancy revision","type":"Other","url":"https://dsssb.delhi.gov.in/dsssb-vacancies"},{"title":"Department of Space (DOS) · Application for the posts of Group-A and Group-B (A.26011/1/2025-I)","date":"2026-10-15","type":"Jobs & forms","url":"https://www.isro.gov.in/DOSRecruitment10.html","deadline":null,"source":"ISRO"},{"title":"Important Notice - Marks of the candidates in the written examination (CBT) for the post of HC(Min) - 2020 held on 07.07.2026","date":"2026-10-14","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%20-%20Marks%20of%20the%20candidates%20in%20the%20written%20examination%20%28CBT%29%20for%20the%20post%20of%20HC%28Min%29%20-%202020%20held%20on%2007.07.2026","source":"SSB"},{"title":"Human Space Flight Centre (HSFC) · Recruitment to the post of Medical Officer - SD (HSFC:02:RMT:2026)","date":"2026-10-09","type":"Jobs & forms","url":"https://www.isro.gov.in/HSFCRecruitment2026_2.html","deadline":"2026-11-08","source":"ISRO"},{"title":"Important Notice - Recruitment of CAPFs (ACs) Exam - 2026","date":"2026-10-01","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%20-%20Recruitment%20of%20CAPFs%20%28ACs%29%20Exam%20-%202026","source":"SSB"},{"title":"Details of Candidate whose withheld result cleared after verification from concerned authority for the post of Constable (GD) -2025","date":"2026-10-01","type":"Results","url":"https://recruitment.ssb.gov.in/#:~:text=Details%20of%20Candidate%20whose%20withheld%20result%20cleared%20after%20verification%20from%20concerned%20authority%20for%20the%20post%20of%20Constable%20%28GD%29%20-2025","source":"SSB"},{"title":"North Eastern Space Applications Centre (NESAC) · Inviting applications for the post Director. (DS_8C-12012/1/2026-Sec.VIII)","date":"2026-09-30","type":"Jobs & forms","url":"https://www.isro.gov.in/NESACRecruitment24.html","deadline":"2026-10-31","source":"ISRO"},{"title":"Important Notice: e-Admit cards for PST and PET of CAPFs (AC) Exam-2026","date":"2026-09-29","type":"Admit cards & dates","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%3A%20e-Admit%20cards%20for%20PST%20and%20PET%20of%20CAPFs%20%28AC%29%20Exam-2026","source":"SSB"},{"title":"Liquid Propulsion Systems Centre (LPSC) , Valiamala · Recruitment to the post of Scientist / Engineer 'SC' (LPSC/03/2026)","date":"2026-09-29","type":"Jobs & forms","url":"https://www.isro.gov.in/LPSCRecruitment14.html","deadline":"2026-10-13","source":"ISRO"},{"title":"Important Notice: Conduct of PST and PET for CAPFs (ACs) Exam-2026.","date":"2026-09-25","type":"Other","url":"https://recruitment.ssb.gov.in/#:~:text=Important%20Notice%3A%20Conduct%20of%20PST%20and%20PET%20for%20CAPFs%20%28ACs%29%20Exam-2026.","source":"SSB"}]};

const day = 86400000;
const interval = 15 * 60000;
const localFile = typeof location !== "undefined" && location.protocol === "file:";
const $ = (s) => document.querySelector(s);
const icons = (typeof window !== "undefined" && window.icons) ? window.icons : {};

const agencies = {
  SSB: ["Sashastra Seema Bal", "Central", "recruitment.ssb.gov.in"],
  SMC: ["Surat Municipal Corporation", "Gujarat", "www.suratmunicipal.gov.in"],
  ISRO: ["ISRO · Department of Space", "Central", "www.isro.gov.in"],
  DSSSB: ["DSSSB · reviewed manually", "Delhi", "dsssb.delhi.gov.in"]
};

const kinds = ["Jobs & forms", "Admit cards & dates", "Results", "Answer keys", "Admissions", "Other"];

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll("\"", "&quot;");

function parse(p) {
  if (!p || !Object.hasOwn(agencies, p.source) || !kinds.includes(p.type) || typeof p.title !== "string" || !p.title.trim() || p.title.length > 1200) return;
  const [source, region, host] = agencies[p.source];
  let link;
  try { link = new URL(p.url); } catch { return; }
  if (link.origin !== "https://" + host || link.username || link.password) return;
  const stamp = Date.parse(p.date + "T00:00:00+05:30");
  if (!Number.isFinite(stamp) || stamp > Date.now()) return;
  const deadline = p.deadline && Date.parse(p.deadline + "T23:59:59+05:30");
  const id = encodeURIComponent([p.source, p.date, p.title].join("|"));
  return {
    id,
    version: id + "-" + (deadline || 0),
    source,
    region,
    name: p.title,
    stamp,
    deadline,
    link: link.href,
    type: kinds.indexOf(p.type)
  };
}

try {
  for (const key of ["feed", "synced"]) localStorage.removeItem("nk." + key);
} catch {}

function read(k, def) {
  try {
    return JSON.parse(localStorage.getItem("nk.official." + k)) ?? def;
  } catch {
    return def;
  }
}

function save(k, v) {
  try {
    localStorage.setItem("nk.official." + k, JSON.stringify(v));
  } catch {}
}

function valid(data) {
  return (
    typeof data?.asOf === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(data.asOf) &&
    Array.isArray(data.posts) &&
    data.posts.length > 0 &&
    data.posts.length <= 2000 &&
    data.posts.every((p) => parse(p)) &&
    Array.isArray(data.failed) &&
    data.failed.every((k) => Object.hasOwn(agencies, k))
  );
}

let cache = read("feed", initial);
let seen = new Set(read("seen", []));
let saved = new Map(read("saved", []));
let auto = read("auto", true);
let loading = false;
let failed = false;
let attempt = 0;
let limit = 20;
let maxTeaserItems = 1;
let filtered = [];
let navigateHandler = null;
let listenersBound = false;
let pollTimer = null;
let teaserSyncTimer = null;

if (!valid(cache) || cache.asOf < initial.asOf) cache = initial;

const dateFmt = (t) =>
  new Date(t).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

function rows() {
  return cache.posts.map(parse).filter(Boolean).sort((a, b) => b.stamp - a.stamp);
}

const fresh = (r) => r.stamp > Date.now() - 7 * day && !seen.has(r.version);

function mark(list) {
  for (const r of list) seen.add(r.version);
  save("seen", [...seen].slice(-1200));
}

function eligible() {
  if (localFile || typeof document === "undefined" || document.hidden || !navigator.onLine) return false;
  if (!$("#sarkari-topbar") || $("#session")) return false;
  const p = location.pathname.replace(/\/+$/, "");
  const h = location.hash;
  if (h && !["", "#home", "#dashboard", "#updates"].includes(h)) return false;
  return p === "/sarkari-toolbox" || p === "/sarkari-toolbox/dashboard" || p === "/sarkari-toolbox/updates";
}

function openUpdatesRoute(e, viewPreset) {
  if (typeof navigateHandler === "function") {
    navigateHandler(e, viewPreset);
  }
}

function accept(data) {
  if (!valid(data) || data.asOf < cache.asOf) throw Error("Invalid or outdated snapshot");
  const previous = new Set(rows().map((r) => r.version));
  cache = data;
  save("feed", data);
  failed = false;
  const arrivals = rows().filter((r) => fresh(r) && !previous.has(r.version)).length;
  if (arrivals) {
    const toast = document.createElement("a");
    toast.href = "/sarkari-toolbox/updates";
    toast.className = "news-toast";
    toast.setAttribute("role", "status");
    toast.textContent = arrivals + " new Sarkari update" + (arrivals === 1 ? "" : "s") + " · View →";
    toast.onclick = (e) => {
      toast.remove();
      openUpdatesRoute(e);
    };
    document.body.append(toast);
    setTimeout(() => toast.remove(), 6500);
  }
}

async function sync(manual = false) {
  if (loading || !eligible() || (!manual && (!auto || Date.now() - attempt < interval))) return;
  attempt = Date.now();
  loading = true;
  render();
  try {
    const signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined;
    const res = await fetch("/sarkari-assets/updates.json", {
      mode: "same-origin",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal
    });
    if (!res.ok) throw Error("HTTP " + res.status);
    accept(await res.json());
  } catch {
    failed = true;
  }
  loading = false;
  render();
}

function statusText() {
  const msg = failed
    ? "Refresh failed · using saved notices"
    : localFile
      ? "Local snapshot"
      : !navigator.onLine
        ? "Offline copy"
        : loading
          ? "Checking for updates…"
          : !auto
            ? "Auto-refresh off"
            : "Official sources";
  return msg + " · Snapshot " + dateFmt(cache.asOf) + (cache.failed.length ? " · Check failed: " + cache.failed.join(", ") : "");
}

function noticeLink(r) {
  return `<a class="notice-link" href="${esc(r.link)}" target="_blank" rel="noopener noreferrer" data-id="${r.id}">${esc(r.name)} ${icons["arrow-up-right"] || "↗"}</a>`;
}

export function getUnreadCount() {
  return rows().filter(fresh).length;
}

function updateBell() {
  const bell = $("#bell");
  if (!bell) return;
  const n = getUnreadCount();
  bell.innerHTML = (icons.bell || "") + (n ? "<b>" + n + "</b>" : "");
  bell.setAttribute("aria-label", "Sarkari Naukri update · " + n + " unread this week");
}

function bind(el, list) {
  if (!el) return;
  el.querySelectorAll("[data-id]").forEach((a) => {
    a.onclick = () => {
      mark(list.filter((r) => r.id === a.dataset.id));
      setTimeout(render, 0);
    };
  });
  el.querySelectorAll("[data-save]").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.save;
      if (saved.has(id)) saved.delete(id);
      else saved.set(id, cache.posts.find((p) => parse(p)?.id === id));
      save("saved", [...saved]);
      render();
    };
  });
}

export function render() {
  const list = rows();
  const unread = list.filter(fresh);
  const n = unread.length;

  updateBell();

  const teaser = $("#latest");
  if (teaser) {
    teaser.innerHTML = `<div class="row spread"><b>${icons.bell || ""} Sarkari Naukri update</b><a href="/sarkari-toolbox/updates" data-sarkari-route="updates" data-latest-viewall="1">${n ? n + " unread · " : ""}View all →</a></div>${list
      .slice(0, maxTeaserItems)
      .map((r) => `<div class="headline"><span>${esc(r.source)} · ${dateFmt(r.stamp)}</span>${noticeLink(r)}</div>`)
      .join("")}<div class="feed-note">Neepank · ${esc(statusText())}</div>`;
    const viewAll = teaser.querySelector("[data-latest-viewall]");
    if (viewAll) {
      viewAll.onclick = (e) => openUpdatesRoute(e);
    }
    bind(teaser, list);
  }

  if (!$("#notices")) return;

  $("#syncState").textContent = statusText();
  $("#refresh").disabled = !localFile && (loading || !navigator.onLine);
  const flag = $("#viewMode").value;
  const pool = flag === "Saved" ? [...saved.values()].map(parse).filter(Boolean) : flag === "Unread" ? unread : list;
  const query = $("#findNotice").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matched = pool.filter((r) => query.every((w) => (r.name + " " + r.region + " " + r.source).toLowerCase().includes(w)));
  const matchType = (r) => $("#category").value === "All" || kinds[r.type] === $("#category").value;
  const matchArea = (r) => $("#area").value === "All" || r.region === $("#area").value;

  for (const [selector, scope, key, allLabel] of [
    ["#area", matched.filter(matchType), (r) => r.region, "All regions"],
    ["#category", matched.filter(matchArea), (r) => kinds[r.type], "All types"]
  ]) {
    const sel = $(selector);
    if (!sel) continue;
    for (const o of sel.options) {
      o.textContent = o.value === "All" ? allLabel + " (" + scope.length + ")" : o.value + " (" + scope.filter((r) => key(r) === o.value).length + ")";
    }
  }

  for (const b of document.querySelectorAll("[data-area]")) {
    const value = b.dataset.area;
    b.textContent = (value === "All" ? "All regions" : value) + " · " + matched.filter((r) => matchType(r) && (value === "All" || r.region === value)).length;
    b.setAttribute("aria-pressed", String($("#area").value === value));
  }

  filtered = matched.filter(matchArea).filter(matchType);
  $("#noticeCount").textContent = filtered.length + " notice" + (filtered.length === 1 ? "" : "s");
  $("#markRead").disabled = !filtered.some(fresh);
  $("#notices").innerHTML =
    filtered
      .slice(0, limit)
      .map(
        (r) =>
          `<div class="notice-item"><div><div class="tags"><span>${esc(kinds[r.type])}</span> ${esc(r.region)} · ${dateFmt(r.stamp)} ${fresh(r) ? "<b>New</b>" : ""}</div>${noticeLink(r)}<div class="feed-note">Source · ${esc(r.source)}${r.deadline ? " · " + (Date.now() > r.deadline ? "Closed " : "Deadline ") + dateFmt(r.deadline) : ""}</div></div><button type="button" data-save="${r.id}" aria-label="Save notice" aria-pressed="${saved.has(r.id)}">${icons.bookmark || ""}</button></div>`
      )
      .join("") || "<p>No matching notices. Try another region or clear your filters.</p>";
  $("#more").hidden = filtered.length <= limit;
  bind($("#notices"), filtered);
}

function ensureGlobalListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  pollTimer = setInterval(() => {
    if (eligible()) sync();
  }, 60000);
  document.addEventListener("visibilitychange", onDocVisible);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", render);
}

function onDocVisible() {
  if (eligible()) {
    render();
    sync();
  }
}

function onOnline() {
  render();
  sync();
}

export function cleanupUpdatesSync() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  if (teaserSyncTimer) {
    clearTimeout(teaserSyncTimer);
    teaserSyncTimer = null;
  }
  if (listenersBound && typeof window !== "undefined") {
    document.removeEventListener("visibilitychange", onDocVisible);
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", render);
    listenersBound = false;
  }
}

export function initBell(onOpenUpdates) {
  navigateHandler = onOpenUpdates;
  ensureGlobalListeners();
  updateBell();
}

export function mountLatestCard(slotEl, opts = {}) {
  maxTeaserItems = opts.maxItems || 1;
  if (opts.onOpenUpdates) navigateHandler = opts.onOpenUpdates;
  ensureGlobalListeners();
  render();
  if (teaserSyncTimer) clearTimeout(teaserSyncTimer);
  teaserSyncTimer = setTimeout(() => {
    teaserSyncTimer = null;
    sync();
  }, 2500);
}

export function toggleBellAction(isCurrentlyOnUpdates, onOpenUpdates) {
  if (onOpenUpdates) navigateHandler = onOpenUpdates;
  if (isCurrentlyOnUpdates && $("#viewMode")) {
    const v = $("#viewMode");
    v.value = v.value === "Unread" ? "All" : "Unread";
    $("#findNotice").value = "";
    $("#area").value = $("#category").value = "All";
    limit = 20;
    render();
    window.scrollTo(0, 0);
  } else {
    openUpdatesRoute(null, "Unread");
  }
}

export function updatesPage(show, onOpenUpdates, initialViewMode) {
  if (onOpenUpdates) navigateHandler = onOpenUpdates;
  ensureGlobalListeners();

  const opts = (a) => ["All", ...a].map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
  const portals = [
    ["SSB", "https://recruitment.ssb.gov.in/"],
    ["ISRO", "https://www.isro.gov.in/ISRO_EN/ViewAllOpportunities.html"],
    ["Surat", "https://www.suratmunicipal.gov.in/Recruitment/"],
    ["Delhi vacancies", "https://dsssb.delhi.gov.in/dsssb-vacancies"],
    ["Delhi results", "https://dsssb.delhi.gov.in/doit/dsssb/latest-result"],
    ["UPSC", "https://www.upsc.gov.in/"],
    ["SSC", "https://ssc.gov.in/"],
    ["NTA", "https://nta.ac.in/"]
  ];

  show(`<small>RECRUITMENT &amp; EXAMS</small><div class="row spread"><h1>Sarkari Naukri update</h1><button type="button" id="refresh">${icons["refresh-cw"] || ""} Refresh</button></div>
  <div class="row spread"><span class="feed-note" id="syncState" role="status"></span><label class="sarkari-auto-chk"><input type="checkbox" id="auto" ${auto ? "checked" : ""}> Check every 15 minutes</label></div>
  <section class="card filters"><label>Search<input id="findNotice" type="search" placeholder="SSB, ISRO, Delhi…"></label>
  <label>Region / authority<select id="area">${opts(["Central", "Delhi", "Gujarat"])}</select></label>
  <label>Notice type<select id="category">${opts(kinds)}</select></label>
  <label>Show<select id="viewMode"><option value="All">All</option><option value="Unread">Unread</option><option value="Saved">Saved</option></select></label></section>
  <div class="row quick-areas"><button type="button" data-area="All"></button><button type="button" data-area="Delhi"></button><button type="button" data-area="Central"></button></div>
  <p class="feed-note">Selected government notices from SSB, ISRO and Surat Municipal Corporation. Delhi entries are manually reviewed. Dates show publication or opening, not current availability. Check deadlines and eligibility with the authority.</p>
  <details class="directory"><summary>Official portals &amp; coverage</summary><p>Open the authority’s website for the full notice. SSB links open the news list. Search for the title there if it is not highlighted.</p><div class="row">${portals.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join("")}</div></details>
  <div class="row spread"><b id="noticeCount"></b><button type="button" id="markRead">Mark filtered as read</button></div>
  <section class="card" id="notices"></section><button type="button" id="more">Show more</button>
  <p class="feed-note">Recent listings only. The bell counts unread notices published in the last 7 days. ${localFile ? "Open updates.json with Import JSON to refresh this local file." : "Checks run while Home, Dashboard or Updates is open and visible."} Bookmarks and read status stay in this browser.</p>`);

  if (initialViewMode === "Unread" && $("#viewMode")) {
    $("#viewMode").value = "Unread";
  }

  const change = () => {
    limit = 20;
    render();
  };
  for (const id of ["#area", "#category", "#viewMode", "#findNotice"]) {
    if ($(id)) $(id).oninput = change;
  }
  document.querySelectorAll("[data-area]").forEach((b) => {
    b.onclick = () => {
      $("#area").value = b.dataset.area;
      change();
    };
  });
  $("#markRead").onclick = () => {
    mark(filtered.filter(fresh));
    render();
  };
  $("#auto").onchange = (e) => {
    auto = e.target.checked;
    save("auto", auto);
    render();
    if (auto) sync();
  };
  $("#refresh").onclick = () => sync(true);
  $("#more").onclick = () => {
    limit += 20;
    render();
  };
  limit = 20;
  render();
  sync();
}
