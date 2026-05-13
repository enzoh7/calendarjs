import { useState } from "react";

/* ─── Palette dark ─── */
const C = {
    bg:        "#111110",
    sidebar:   "#181816",
    card:      "#1e1e1c",
    cardHover: "#242422",
    border:    "#2a2a28",
    borderSub: "#333330",
    text:      "#e8e5df",
    textMuted: "#888880",
    textFaint: "#555550",
    accent:    "#e8e5df",
};

/* ─── Statuts ─── */
const STATUTS = ["Prospection", "Négociation", "Client", "Inactif", "Perdu"];

const STATUT_STYLE = {
    Prospection: { bg: "#1a2a3d", color: "#7ab3e0", dot: "#378ADD" },
    Négociation: { bg: "#2e2010", color: "#d4a14a", dot: "#EF9F27" },
    Client:      { bg: "#162210", color: "#79b848", dot: "#639922" },
    Inactif:     { bg: "#222220", color: "#777770", dot: "#555550" },
    Perdu:       { bg: "#2e1212", color: "#c96060", dot: "#E24B4A" },
};

const AVATAR_COLORS = [
    { bg: "#2a2045", color: "#b8aeee" },
    { bg: "#0f2a20", color: "#5dcaa5" },
    { bg: "#2e1a10", color: "#e08060" },
    { bg: "#0f2030", color: "#5a9fd4" },
    { bg: "#2a1e08", color: "#d4a14a" },
    { bg: "#162210", color: "#79b848" },
];

const URGENCY = {
    late:  { text: "#e07070", bg: "#2e1212", border: "#6b2020" },
    today: { text: "#d4a14a", bg: "#2a1e08", border: "#6b4a10" },
    soon:  { text: "#7ab3e0", bg: "#1a2a3d", border: "#1a4060" },
    ok:    { text: C.textMuted, bg: "transparent", border: "transparent" },
};

const INITIAL_COMPANIES = [
    { id: 1, nom: "Technomax SAS",   interlocuteur: "Sophie Leblanc",  telephone: "06 12 34 56 78", email: "sophie@technomax.fr",    statut: "Négociation", dateProchaineRelance: "2026-05-10", notes: "Rappeler pour devis final." },
    { id: 2, nom: "Digital Reef",    interlocuteur: "Arnaud Petit",    telephone: "07 65 43 21 09", email: "arnaud@digitalreef.fr",  statut: "Prospection", dateProchaineRelance: "2026-05-13", notes: "Premier contact LinkedIn." },
    { id: 3, nom: "Atelier Lumière", interlocuteur: "Marie Dupont",    telephone: "06 00 11 22 33", email: "marie@atelierlu.fr",     statut: "Prospection", dateProchaineRelance: "2026-05-15", notes: "" },
    { id: 4, nom: "NordBuild",       interlocuteur: "Jean-Marc Faure", telephone: "06 55 66 77 88", email: "jm@nordbuild.fr",        statut: "Négociation", dateProchaineRelance: "2026-05-16", notes: "Contrat en cours de rédaction." },
    { id: 5, nom: "SolarVision",     interlocuteur: "Camille Roux",    telephone: "06 22 33 44 55", email: "camille@solarvision.fr", statut: "Client",      dateProchaineRelance: "2026-06-01", notes: "Client fidèle, upsell possible." },
    { id: 6, nom: "Manufact Pro",    interlocuteur: "Luc Bernard",     telephone: "06 99 88 77 66", email: "luc@manufact.fr",        statut: "Inactif",     dateProchaineRelance: "2026-06-15", notes: "Pas de réponse depuis 2 mois." },
];

const TODAY = new Date("2026-05-13");

function initials(name) {
    return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function relanceUrgency(dateStr) {
    if (!dateStr) return { label: "—", type: "ok" };
    const d = new Date(dateStr);
    const diff = Math.round((d - TODAY) / 86400000);
    if (diff < 0)   return { label: `Il y a ${Math.abs(diff)}j`, type: "late" };
    if (diff === 0) return { label: "Aujourd'hui", type: "today" };
    if (diff <= 3)  return { label: `Dans ${diff}j`, type: "soon" };
    return { label: d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }), type: "ok" };
}

/* ─── Composants utilitaires ─── */
function Badge({ statut }) {
    const s = STATUT_STYLE[statut] || STATUT_STYLE["Inactif"];
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            background: s.bg, color: s.color,
            fontSize: 11, fontWeight: 500, padding: "3px 9px",
            borderRadius: 99, whiteSpace: "nowrap",
        }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot }} />
            {statut}
        </span>
    );
}

function Avatar({ id, nom, size = 36 }) {
    const av = AVATAR_COLORS[(id - 1) % AVATAR_COLORS.length];
    return (
        <div style={{
            width: size, height: size, borderRadius: "50%",
            background: av.bg, color: av.color,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 600, fontSize: Math.round(size * 0.35), flexShrink: 0,
        }}>
            {initials(nom)}
        </div>
    );
}

function UrgencyPill({ type, label }) {
    const u = URGENCY[type];
    return (
        <span style={{
            fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99,
            background: u.bg, color: u.text,
            border: `1px solid ${u.border}`,
            whiteSpace: "nowrap",
        }}>
            {type === "late" ? "⚠ " : type === "today" ? "⏰ " : ""}{label}
        </span>
    );
}

const inputStyle = {
    width: "100%", padding: "8px 10px", fontSize: 13,
    border: `1px solid #2a2a28`, borderRadius: 8, outline: "none",
    fontFamily: "inherit", background: "#0d0d0c", color: "#e8e5df",
};

/* ─── Modal ─── */
function Modal({ onClose, onSave, initial }) {
    const blank = { nom: "", interlocuteur: "", telephone: "", email: "", statut: "Prospection", dateProchaineRelance: "", notes: "" };
    const [form, setForm] = useState(initial || blank);
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.65)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, backdropFilter: "blur(4px)",
        }} onClick={onClose}>
            <div style={{
                background: C.card, borderRadius: 16, width: 500, maxWidth: "95vw",
                border: `1px solid ${C.borderSub}`,
                boxShadow: "0 32px 80px rgba(0,0,0,.7)",
                animation: "modalIn .18s cubic-bezier(.34,1.4,.64,1)",
            }} onClick={e => e.stopPropagation()}>

                <div style={{ padding: "18px 22px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: 18, color: C.text }}>
                        {initial ? "Modifier l'entreprise" : "Nouvelle entreprise"}
                    </span>
                    <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: C.textFaint }}>✕</button>
                </div>

                <div style={{ padding: "18px 22px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        {[
                            ["nom",                  "Nom de l'entreprise", "text",  true],
                            ["interlocuteur",        "Interlocuteur",       "text",  false],
                            ["telephone",            "Téléphone",           "tel",   false],
                            ["email",                "Email",               "email", false],
                            ["dateProchaineRelance", "Prochaine relance",   "date",  false],
                        ].map(([key, label, type, full]) => (
                            <div key={key} style={{ gridColumn: full ? "1 / -1" : undefined }}>
                                <label style={{ display: "block", fontSize: 10, fontWeight: 600, color: C.textFaint, marginBottom: 4, letterSpacing: ".06em" }}>
                                    {label.toUpperCase()}
                                </label>
                                <input type={type} value={form[key]} onChange={e => set(key, e.target.value)} style={inputStyle} />
                            </div>
                        ))}
                        <div>
                            <label style={{ display: "block", fontSize: 10, fontWeight: 600, color: C.textFaint, marginBottom: 4, letterSpacing: ".06em" }}>STATUT</label>
                            <select value={form.statut} onChange={e => set("statut", e.target.value)} style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
                                {STATUTS.map(s => <option key={s} style={{ background: "#1a1a18" }}>{s}</option>)}
                            </select>
                        </div>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: 10, fontWeight: 600, color: C.textFaint, marginBottom: 4, letterSpacing: ".06em" }}>NOTES</label>
                            <textarea value={form.notes} onChange={e => set("notes", e.target.value)} rows={2}
                                style={{ ...inputStyle, resize: "vertical" }} />
                        </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
                        <button onClick={onClose} style={{
                            padding: "8px 16px", borderRadius: 8, border: `1px solid ${C.border}`,
                            background: "none", fontSize: 13, cursor: "pointer", color: C.textMuted, fontFamily: "inherit",
                        }}>Annuler</button>
                        <button onClick={() => onSave(form)} style={{
                            padding: "8px 20px", borderRadius: 8, border: "none",
                            background: C.accent, color: "#111", fontSize: 13, fontWeight: 600,
                            cursor: "pointer", fontFamily: "inherit",
                        }}>Enregistrer</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── Panneau détail ─── */
function DetailPanel({ company, onClose, onEdit, onDelete }) {
    const urg = relanceUrgency(company.dateProchaineRelance);
    const u = URGENCY[urg.type];
    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.45)",
            display: "flex", justifyContent: "flex-end", zIndex: 150,
        }} onClick={onClose}>
            <div style={{
                background: C.sidebar, width: 360, height: "100%",
                borderLeft: `1px solid ${C.border}`,
                boxShadow: "-8px 0 40px rgba(0,0,0,.5)",
                display: "flex", flexDirection: "column",
                animation: "slideIn .2s ease",
            }} onClick={e => e.stopPropagation()}>

                <div style={{ padding: "20px", borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                            <Avatar id={company.id} nom={company.nom} size={44} />
                            <div>
                                <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 17, color: C.text, marginBottom: 5 }}>{company.nom}</div>
                                <Badge statut={company.statut} />
                            </div>
                        </div>
                        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: C.textFaint }}>✕</button>
                    </div>
                </div>

                <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>
                    {[
                        ["👤", "Interlocuteur", company.interlocuteur],
                        ["📞", "Téléphone",     company.telephone],
                        ["📧", "Email",         company.email],
                        ["📅", "Relance",       company.dateProchaineRelance
                            ? new Date(company.dateProchaineRelance).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
                            : "—"],
                    ].map(([icon, label, val]) => (
                        <div key={label} style={{ marginBottom: 18 }}>
                            <div style={{ fontSize: 10, fontWeight: 600, color: C.textFaint, letterSpacing: ".06em", marginBottom: 3 }}>{label.toUpperCase()}</div>
                            <div style={{ fontSize: 13, color: C.text, display: "flex", alignItems: "center", gap: 6 }}>
                                <span>{icon}</span>{val || "—"}
                            </div>
                        </div>
                    ))}

                    <div style={{
                        background: u.bg, border: `1px solid ${u.border}`,
                        borderRadius: 10, padding: "12px 14px",
                        display: "flex", alignItems: "center", gap: 10, marginBottom: 18,
                    }}>
                        <span style={{ fontSize: 22 }}>
                            {urg.type === "late" ? "🚨" : urg.type === "today" ? "⏰" : "📅"}
                        </span>
                        <div>
                            <div style={{ fontSize: 10, color: C.textFaint, fontWeight: 600, letterSpacing: ".06em" }}>PROCHAINE RELANCE</div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: u.text }}>{urg.label}</div>
                        </div>
                    </div>

                    {company.notes && (
                        <div style={{ background: "#0d0d0c", border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 14px" }}>
                            <div style={{ fontSize: 10, color: C.textFaint, fontWeight: 600, letterSpacing: ".06em", marginBottom: 6 }}>NOTES</div>
                            <div style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.6 }}>{company.notes}</div>
                        </div>
                    )}
                </div>

                <div style={{ padding: "14px 20px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
                    <button onClick={onEdit} style={{
                        flex: 1, padding: "9px 0", borderRadius: 8,
                        border: `1px solid ${C.border}`, background: "none",
                        fontSize: 13, fontWeight: 500, cursor: "pointer", color: C.text, fontFamily: "inherit",
                    }}>✏️ Modifier</button>
                    <button onClick={onDelete} style={{
                        padding: "9px 14px", borderRadius: 8,
                        border: "1px solid #6b2020", background: "#2e1212",
                        fontSize: 13, color: "#e07070", cursor: "pointer", fontWeight: 500, fontFamily: "inherit",
                    }}>🗑</button>
                </div>
            </div>
        </div>
    );
}

/* ─── Nav ─── */
const NAV = [
    { id: "dashboard", emoji: "⊞",  label: "Tableau de bord" },
    { id: "companies", emoji: "🏢", label: "Entreprises" },
    { id: "calendar",  emoji: "📅", label: "Calendrier" },
    { id: "relances",  emoji: "🔔", label: "Relances", badge: true },
    { id: "settings",  emoji: "⚙️", label: "Paramètres" },
];

/* ─── App ─── */
export default function App() {
    const [companies,    setCompanies]    = useState(INITIAL_COMPANIES);
    const [search,       setSearch]       = useState("");
    const [filterStatut, setFilterStatut] = useState("Tous");
    const [activeNav,    setActiveNav]    = useState("dashboard");
    const [modal,        setModal]        = useState(false);
    const [editTarget,   setEditTarget]   = useState(null);
    const [detail,       setDetail]       = useState(null);

    const filtered = companies.filter(c => {
        const q = search.toLowerCase();
        return (
            (c.nom.toLowerCase().includes(q) || c.interlocuteur.toLowerCase().includes(q)) &&
            (filterStatut === "Tous" || c.statut === filterStatut)
        );
    });

    const retardCount = companies.filter(c => new Date(c.dateProchaineRelance) < TODAY).length;
    const todayCount  = companies.filter(c => Math.round((new Date(c.dateProchaineRelance) - TODAY) / 86400000) === 0).length;
    const tauxConv    = Math.round((companies.filter(c => c.statut === "Client" || c.statut === "Négociation").length / companies.length) * 100);

    const sections = activeNav === "companies"
        ? [["Toutes les entreprises", filtered]]
        : [
                ["🚨 En retard",     filtered.filter(c => new Date(c.dateProchaineRelance) < TODAY)],
                ["⏰ Aujourd'hui",   filtered.filter(c => Math.round((new Date(c.dateProchaineRelance) - TODAY) / 86400000) === 0)],
                ["📆 Cette semaine", filtered.filter(c => { const d = Math.round((new Date(c.dateProchaineRelance) - TODAY) / 86400000); return d > 0 && d <= 7; })],
                ["📌 Plus tard",     filtered.filter(c => Math.round((new Date(c.dateProchaineRelance) - TODAY) / 86400000) > 7)],
            ];

    function handleSave(form) {
        if (editTarget) {
            setCompanies(cs => cs.map(c => c.id === editTarget.id ? { ...c, ...form } : c));
            setDetail(d => d ? { ...d, ...form } : null);
        } else {
            setCompanies(cs => [...cs, { ...form, id: Date.now() }]);
        }
        setModal(false);
        setEditTarget(null);
    }

    function openEdit(c) {
        setEditTarget(c);
        setDetail(null);
        setModal(true);
    }

    function handleDelete(id) {
        setCompanies(cs => cs.filter(c => c.id !== id));
        setDetail(null);
    }

    return (
        <>
            <style>{`\n        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');\n        *{box-sizing:border-box;margin:0;padding:0}\n        html,body,#root{height:100%;background:${C.bg}}\n        body{font-family:'DM Sans',sans-serif;color:${C.text}}\n        @keyframes modalIn{from{opacity:0;transform:scale(.95) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}\n        @keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}\n        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}\n        ::-webkit-scrollbar{width:4px}\n        ::-webkit-scrollbar-track{background:transparent}\n        ::-webkit-scrollbar-thumb{background:${C.border};border-radius:99px}\n        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(.4)}\n        ::placeholder{color:${C.textFaint}}\n      `}</style>

            <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: C.bg }}>

                {/* ── Sidebar ── */}
                <aside style={{
                    width: 220, background: C.sidebar,
                    borderRight: `1px solid ${C.border}`,
                    display: "flex", flexDirection: "column",
                    padding: "20px 0", flexShrink: 0,
                }}>
                    {/* Logo */}
                    <div style={{ padding: "0 18px 18px", borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                            <span style={{ fontSize: 15 }}>📋</span>
                            <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: 16, color: C.text }}>Suivi Relance</span>
                        </div>
                        <div style={{ fontSize: 10, color: C.textFaint, letterSpacing: ".06em" }}>V2 — MAQUETTE</div>
                    </div>

                    {/* Nav items */}
                    {NAV.map(item => (
                        <button key={item.id} onClick={() => setActiveNav(item.id)} style={{
                            display: "flex", alignItems: "center", gap: 10,
                            padding: "10px 18px", fontSize: 13,
                            fontWeight: activeNav === item.id ? 500 : 400,
                            color: activeNav === item.id ? C.text : C.textMuted,
                            background: activeNav === item.id ? "rgba(255,255,255,.04)" : "none",
                            border: "none",
                            borderLeft: activeNav === item.id ? `2px solid ${C.accent}` : "2px solid transparent",
                            cursor: "pointer", textAlign: "left", width: "100%",
                            transition: "all .15s", fontFamily: "inherit",
                        }}>
                            <span style={{ fontSize: 15 }}>{item.emoji}</span>
                            {item.label}
                            {item.badge && retardCount > 0 && (
                                <span style={{ marginLeft: "auto", background: "#2e1212", color: "#e07070", fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 99, border: "1px solid #6b2020" }}>
                                    {retardCount}
                                </span>
                            )}
                        </button>
                    ))}

                    {/* Profil */}
                    <div style={{ marginTop: "auto", padding: "14px 18px", borderTop: `1px solid ${C.border}` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#2a2a28", border: `1px solid ${C.borderSub}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: C.textMuted, fontWeight: 600 }}>
                                MO
                            </div>
                            <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>Mon Compte</div>
                                <div style={{ fontSize: 10, color: C.textFaint }}>Admin</div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ── Main ── */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

                    {/* Topbar */}
                    <div style={{
                        background: C.sidebar, borderBottom: `1px solid ${C.border}`,
                        padding: "14px 24px", display: "flex", alignItems: "center", gap: 12,
                    }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 20, color: C.text }}>
                                {NAV.find(n => n.id === activeNav)?.label ?? "Tableau de bord"}
                            </div>
                        </div>

                        {/* Filtres statut */}
                        <div style={{ display: "flex", gap: 4 }}>
                            {["Tous", ...STATUTS].map(s => (
                                <button key={s} onClick={() => setFilterStatut(s)} style={{
                                    padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 500,
                                    border: filterStatut === s ? `1.5px solid ${C.accent}` : `1px solid ${C.border}`,
                                    background: filterStatut === s ? C.accent : "none",
                                    color: filterStatut === s ? "#111" : C.textMuted,
                                    cursor: "pointer", transition: "all .15s", fontFamily: "inherit",
                                }}>{s}</button>
                            ))}
                        </div>

                        {/* Search */}
                        <div style={{
                            display: "flex", alignItems: "center", gap: 6,
                            background: C.card, border: `1px solid ${C.border}`,
                            borderRadius: 8, padding: "6px 12px", width: 180,
                        }}>
                            <span style={{ color: C.textFaint }}>🔍</span>
                            <input
                                value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Rechercher…"
                                style={{ border: "none", background: "none", outline: "none", fontSize: 13, color: C.text, width: "100%", fontFamily: "inherit" }}
                            />
                        </div>

                        {/* CTA */}
                        <button onClick={() => { setEditTarget(null); setModal(true); }} style={{
                            display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
                            background: C.accent, color: "#111", border: "none", borderRadius: 8,
                            fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                        }}>+ Nouvelle entreprise</button>
                    </div>

                    {/* Stats */}
                    {activeNav === "dashboard" && (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, padding: "16px 24px 0" }}>
                            {[
                                { label: "Entreprises",        value: companies.length,           sub: `+${companies.filter(c => c.statut !== "Perdu").length} actives`, subColor: "#79b848", delay: 0 },
                                { label: "Relances à faire",   value: retardCount + todayCount,   sub: retardCount > 0 ? `dont ${retardCount} en retard` : "Tout à jour ✓", subColor: retardCount > 0 ? "#e07070" : "#79b848", delay: .05 },
                                { label: "Taux de réponse",    value: tauxConv + "%",             sub: "+5% vs mois dernier", subColor: "#79b848", delay: .1 },
                                { label: "Prochaine relance",  value: todayCount > 0 ? "Aujourd'hui" : "À venir", sub: `${todayCount} entreprise${todayCount > 1 ? "s" : ""}`, subColor: "#d4a14a", delay: .15 },
                            ].map((s, i) => (
                                <div key={i} style={{
                                    background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
                                    padding: "14px 16px", animation: `fadeUp .3s ease ${s.delay}s both`,
                                }}>
                                    <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 500, letterSpacing: ".04em", marginBottom: 6 }}>{s.label}</div>
                                    <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 26, color: C.text, lineHeight: 1.1 }}>{s.value}</div>
                                    <div style={{ fontSize: 11, color: s.subColor, marginTop: 5, fontWeight: 500 }}>{s.sub}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Liste entreprises */}
                    <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 24px" }}>
                        {sections.map(([label, items]) => items.length === 0 ? null : (
                            <div key={label} style={{ marginBottom: 24 }}>
                                <div style={{ fontSize: 11, fontWeight: 600, color: C.textFaint, letterSpacing: ".06em", marginBottom: 10 }}>
                                    {label.toUpperCase()}
                                    <span style={{ fontWeight: 400, marginLeft: 6 }}>· {items.length}</span>
                                </div>

                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    {items.map((c, idx) => {
                                        const urg = relanceUrgency(c.dateProchaineRelance);
                                        const isLate  = urg.type === "late";
                                        const isToday = urg.type === "today";
                                        return (
                                            <div
                                                key={c.id}
                                                onClick={() => setDetail(c)}
                                                style={{
                                                    background: C.card,
                                                    borderRadius: 10,
                                                    border: isLate  ? "1px solid #6b2020"
                                                                : isToday ? "1px solid #6b4a10"
                                                                :           `1px solid ${C.border}`,
                                                    borderLeft: isLate  ? "3px solid #E24B4A"
                                                                        : isToday ? "3px solid #EF9F27"
                                                                        :           "3px solid transparent",
                                                    padding: "12px 14px",
                                                    display: "flex", alignItems: "center", gap: 12,
                                                    cursor: "pointer", transition: "background .12s",
                                                    animation: `fadeUp .22s ease ${idx * .04}s both`,
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = C.cardHover}
                                                onMouseLeave={e => e.currentTarget.style.background = C.card}
                                            >
                                                <Avatar id={c.id} nom={c.nom} size={38} />

                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: 13, fontWeight: 600, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.nom}</div>
                                                    <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>{c.interlocuteur} · {c.email}</div>
                                                </div>

                                                <Badge statut={c.statut} />
                                                <UrgencyPill type={urg.type} label={urg.label} />

                                                <div style={{ display: "flex", gap: 4 }} onClick={e => e.stopPropagation()}>
                                                    <button
                                                        onClick={() => openEdit(c)}
                                                        style={{ width: 30, height: 30, borderRadius: 7, border: `1px solid ${C.border}`, background: "none", cursor: "pointer", fontSize: 13 }}
                                                        onMouseEnter={e => e.currentTarget.style.background = C.borderSub}
                                                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                                                    >✏️</button>
                                                    <button
                                                        onClick={() => handleDelete(c.id)}
                                                        style={{ width: 30, height: 30, borderRadius: 7, border: "1px solid #6b2020", background: "#2e1212", cursor: "pointer", fontSize: 13, color: "#e07070" }}
                                                    >🗑</button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        {filtered.length === 0 && (
                            <div style={{ textAlign: "center", padding: "80px 0", color: C.textFaint }}>
                                <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                                <div style={{ fontSize: 14 }}>Aucune entreprise trouvée</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {detail && (
                <DetailPanel
                    company={detail}
                    onClose={() => setDetail(null)}
                    onEdit={() => openEdit(detail)}
                    onDelete={() => handleDelete(detail.id)}
                />
            )}

            {modal && (
                <Modal
                    initial={editTarget}
                    onClose={() => { setModal(false); setEditTarget(null); }}
                    onSave={handleSave}
                />
            )}
        </>
    );
}