// ===== v13.5 · Arreglos desde la simulación del mercado =====
try { const r0 = new URLSearchParams(location.search).get("ref"); if (r0 && /^[A-Za-z0-9_-]{2,60}$/.test(r0)) localStorage.setItem("gs_ref", r0); } catch (e) {}
const refField = () => { try { const r = localStorage.getItem("gs_ref"); return r ? { refBy: r } : {}; } catch (e) { return {}; } };
const refLink = u => "https://getsponzo.com/?ref=" + encodeURIComponent(u.id);
const REF_DAYS = 30, REF_MAX = 6;
const myRefs = u => DB.users().filter(x => u && x.refBy === u.id && x.id !== u.id && !x.suspended);
function refPro(u) {
  if (!u) return null;
  const rs = myRefs(u).filter(x => x.role === "patrocinador" && rutValidated(x)).sort((a, b) => (a.created || "").localeCompare(b.created || "")).slice(0, REF_MAX);
  if (!rs.length) return null;
  let until = 0;
  for (const r of rs) { const st = Math.max(new Date(r.created || Date.now()).getTime(), until); until = st + REF_DAYS * 864e5; }
  return until > Date.now() ? { until: new Date(until).toISOString(), n: rs.length } : null;
}
function respHoursOf(uid) {
  const hs = [];
  for (const ch of DB.chats()) {
    if (!ch.participants || !ch.participants.includes(uid)) continue;
    const ms = ch.messages || [];
    for (let i = 1; i < ms.length; i++) {
      const a = ms[i - 1], b = ms[i];
      if (b.from === uid && a.from !== uid && a.from !== "sys" && a.ts && b.ts) {
        const d = (new Date(b.ts) - new Date(a.ts)) / 36e5;
        if (d >= 0 && d < 720) hs.push(d);
      }
    }
  }
  if (hs.length < 2) return null;
  hs.sort((x, y) => x - y);
  return Math.round(hs[Math.floor(hs.length / 2)] * 10) / 10;
}
const fmtResp = h => h < 1 ? "menos de 1 h" : "~" + (h < 24 ? Math.round(h) + " h" : Math.round(h / 24) + (Math.round(h / 24) === 1 ? " día" : " días"));
function pendingReplies(uid) {
  return DB.chats().filter(ch => ch.participants && ch.participants.includes(uid)).map(ch => {
    const ms = ch.messages || [];
    const l = ms[ms.length - 1];
    return l && l.from !== uid && l.from !== "sys" && l.ts ? { ch, l, h: (Date.now() - new Date(l.ts)) / 36e5 } : null;
  }).filter(Boolean);
}
const FACT_OPTS = [["factura", "🧾 Factura"], ["exenta", "🧾 Factura exenta"], ["boleta", "📄 Boleta de honorarios"], ["no", "Todavía ninguno"]];
const ADV_OPTS = [0, 20, 30, 50];
function TrustPills({ u }) {
  if (!u || u.role !== "patrocinado") return null;
  const P = (t, k) => <span key={k} className="pill" style={{ background: "rgba(23,212,160,.1)", color: "var(--teal)" }}>{t}</span>;
  const out = [];
  if (u.fact === "factura" || u.fact === "exenta") out.push(P("🧾 Emite factura", "f"));
  else if (u.fact === "boleta") out.push(P("📄 Boleta de honorarios", "b"));
  if (u.adv > 0) out.push(<span key="a" className="pill" style={{ background: "rgba(245,200,66,.12)", color: "var(--warn)" }}>{"💵 Pide anticipo " + u.adv + "%"}</span>);
  if (u.respH != null) out.push(P("⚡ Responde en " + fmtResp(u.respH), "r"));
  return out.length ? <React.Fragment>{out}</React.Fragment> : null;
}
function FactGuide({ onClose }) {
  const { user, toast } = useApp();
  const [sent, setSent] = useState(false);
  const want = async () => {
    try { await addPublic("support", { type: "factura_mandato", msg: "Quiero que GetSponzo facture por mí", name: user ? dispName(user) : "", uid: user ? user.id : "" }); } catch (e) {}
    if (REAL) mailNotify(MAIL_CONTACTO, "🧾 Interés: GetSponzo facture por mí", { "Quién": user ? dispName(user) : "", "Rol": user ? user.role : "" });
    setSent(true); toast("Anotamos tu interés", "🧾", "Te avisamos cuando esté disponible");
  };
  const S = (n, t, d) => <div className="row mb12" style={{ gap: 10, alignItems: "flex-start" }}><div className="fw7 cte" style={{ minWidth: 22 }}>{n}</div><div><div className="fw7 tsm">{t}</div><div className="txs cmu" style={{ lineHeight: 1.5 }}>{d}</div></div></div>;
  return <Sheet title="Cómo entregar factura o boleta" icon="🧾" onClose={onClose}>
    <p className="tsm cmu mb12" style={{ lineHeight: 1.55 }}>Las empresas medianas y grandes casi siempre piden factura. Sin ella, muchos acuerdos se caen en compras. Estos trámites son gratis.</p>
    <div className="fw7 mb8">Si eres un club u organización</div>
    {S("1", "Personalidad jurídica", "En tu municipalidad o en el registro de organizaciones deportivas del IND.")}
    {S("2", "RUT de la organización", "Se obtiene en el SII con la escritura o el certificado de la personalidad jurídica.")}
    {S("3", "Inicio de actividades", "En sii.cl, en línea y sin costo.")}
    {S("4", "Emitir la factura", "Con el sistema de facturación gratuito del SII. Pregunta a un contador si tu patrocinio va con IVA o exento.")}
    <div className="fw7 mb8 mt8">Si eres deportista o creador</div>
    {S("•", "Boleta de honorarios electrónica", "Se emite gratis en sii.cl. La empresa retiene el impuesto. Algunas grandes empresas solo aceptan factura: en ese caso puedes iniciar actividades como persona.")}
    <div className="hint mt12">💡 <div>¿Prefieres no hacer trámites? Estamos evaluando que GetSponzo facture por cuenta tuya.{sent ? <b> ✅ Te anotamos.</b> : <button className="txs cte fw7" style={{ textDecoration: "underline", marginLeft: 6 }} onClick={want}>Me interesa</button>}</div></div>
    <div className="txs cmu mt12">Información general, no es asesoría tributaria.</div>
  </Sheet>;
}
function SupplierBasics({ compact }) {
  const { user, setUser, toast } = useApp();
  const [guide, setGuide] = useState(false);
  if (!user || user.role !== "patrocinado") return null;
  const set = patch => { setUser({ ...user, ...patch }); toast("Guardado", "✅", "Las marcas lo ven en tu ficha"); };
  if (compact && user.fact && user.adv != null) return null;
  return <div className="card mt16" style={{ borderColor: "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">🏷️ Lo primero que preguntan las marcas</div>
    <div className="tsm cmu mb8">¿Qué documento puedes entregar?</div>
    <div className="chips mb8">{FACT_OPTS.map(([k, l]) => <button key={k} className={"chip" + (user.fact === k ? " on" : "")} onClick={() => set({ fact: k })}>{l}</button>)}</div>
    {(user.fact === "no" || user.fact === "boleta") && <div className="hint mb8">⚠️ <div>Las empresas medianas y grandes suelen exigir factura. <button className="txs cte fw7" style={{ textDecoration: "underline" }} onClick={() => setGuide(true)}>Cómo sacarla gratis →</button></div></div>}
    <div className="tsm cmu mb8 mt8">¿Necesitas anticipo para producir?</div>
    <PctPicker value={user.adv == null ? -1 : user.adv} presets={ADV_OPTS} onSet={p => set({ adv: p })} />
    <div className="txs cmu mt8">Si pides anticipo, la propuesta de la marca parte con ese porcentaje.</div>
    {guide && <FactGuide onClose={() => setGuide(false)} />}
  </div>;
}
function InviteCard() {
  const { user, toast } = useApp();
  if (!user || (user.role !== "patrocinado" && user.role !== "patrocinador")) return null;
  const link = refLink(user), refs = myRefs(user).filter(x => x.role === "patrocinador"), rp = refPro(user);
  const isP = user.role === "patrocinado";
  const msg = isP ? "Hola, estoy en GetSponzo, una plataforma para cerrar patrocinios con contrato y pago por entregas. Si quieres patrocinarnos, regístrate aquí: " : "Hola, estoy usando GetSponzo para encontrar eventos y creadores para patrocinar, con contrato y pago por entregas. Te lo recomiendo: ";
  const copy = async () => { try { await navigator.clipboard.writeText(link); toast("Link copiado", "🔗", "Pégalo en WhatsApp o por correo"); } catch (e) { toast("Copia este link", "🔗", link); } };
  return <div className="card mt16">
    <div className="fw7 mb8">{isP ? "🤝 Trae a una marca y gana 1 mes de Pro" : "🤝 Invita a otra marca y gana 1 mes de Pro Marca"}</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>{EN() ? (isP ? "Know a brand that sponsors you or could? Send them your link. " : "With your link another brand joins and you get Brand Pro (lower fee). ") + "For each brand that signs up and verifies its tax ID, you add 30 days of Pro (up to 6 months)." : (isP ? "¿Conoces una marca que ya te auspicia o que podría hacerlo? Mándale tu link. " : "Con tu link, otra marca entra y tú ganas Pro Marca (comisión rebajada). ") + "Por cada marca que se registre y verifique su RUT, sumas 30 días de Pro (hasta 6 meses)."}</div>
    <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
      <button className="btn btn-g btn-sm" onClick={copy}>🔗 Copiar mi link</button>
      <a className="btn btn-p btn-sm" href={"https://wa.me/?text=" + encodeURIComponent(msg + link)} target="_blank" rel="noopener">💬 Enviar por WhatsApp</a>
    </div>
    <div className="txs cmu mt12">{refs.length ? (EN() ? "Brands that joined with your link: " : "Marcas que entraron con tu link: ") + refs.length + (rp ? " · Pro hasta " + fdate(rp.until) : " · se activa cuando verifiquen su RUT") : "Todavía ninguna marca entró con tu link."}</div>
  </div>;
}
function ReplyNudge() {
  const { user, setUser, go } = useApp();
  const pend = pendingReplies(user.id).filter(x => x.h >= 6);
  const h = respHoursOf(user.id);
  useEffect(() => { if (h != null && h !== user.respH) setUser({ ...user, respH: h }); }, [h]);
  if (!pend.length) return null;
  return <div className="card mt16" style={{ borderColor: "rgba(245,200,66,.45)" }}>
    <div className="fw7 mb8">💬 {EN() ? (pend.length === 1 ? "1 message is waiting for your reply" : pend.length + " messages are waiting for your reply") : pend.length === 1 ? "Tienes 1 mensaje esperando respuesta" : "Tienes " + pend.length + " mensajes esperando respuesta"}</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>{EN() ? (user.role === "patrocinado" ? "Brands choose those who reply fast." : "Sponsees also choose who to work with.") + " Turn on notifications in Profile so you never miss one." : (user.role === "patrocinado" ? "Las marcas eligen a quien responde rápido." : "Los patrocinados también eligen con quién trabajar.") + (h != null ? " Hoy respondes en " + fmtResp(h) + "." : "") + " Activa los avisos en Perfil para no perderte ninguno."}</div>
    <button className="btn btn-p btn-sm" onClick={() => go("mensajes", {})}>Responder ahora</button>
  </div>;
}
function RenewCard() {
  const { user, go } = useApp();
  if (!user || user.role !== "patrocinador") return null;
  const done = myContracts(user.id).filter(c => c.sponsorId === user.id && cStatus(c) === "done");
  const seen = {}, L = [];
  for (const c of done) if (!seen[c.sponsoredId]) { seen[c.sponsoredId] = 1; L.push(c); }
  if (!L.length) return null;
  return <div className="card mt16">
    <div className="fw7 mb8">🔁 Vuelve a patrocinar a quien ya cumplió</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>{EN() ? (renewOn() ? "Repeating with the same sponsee lowers the fee to 7% on the 2nd deal and 5% from the 3rd." : "From January 2027, repeating with the same sponsee lowers the fee to 7% and then 5%.") + " You keep the contract, deliverables and reputation." : (renewOn() ? "Al repetir con el mismo patrocinado, la comisión baja a 7% en el 2º acuerdo y a 5% desde el 3º." : "Desde enero 2027, al repetir con el mismo patrocinado la comisión baja a 7% y luego a 5%.") + " Y mantienes contrato, entregas y reputación."}</div>
    {L.slice(0, 4).map(c => <div key={c.id} className="lrow"><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6 ellip">{c.sponsoredName}</div><div className="txs cmu ellip">{c.eventName || ""}</div></div><button className="btn btn-g btn-sm" onClick={() => go("nuevo", c.eventId ? { ev: c.eventId } : {})}>Renovar</button></div>)}
  </div>;
}
function GrowthCards() {
  const { user } = useApp();
  if (!user || (user.role !== "patrocinado" && user.role !== "patrocinador")) return null;
  const isP = user.role === "patrocinado";
  const pend = pendingReplies(user.id).filter(x => x.h >= 6).length > 0;
  const big = isP && DB.events().some(e => e.ownerId === user.id && !isCo(e) && (Number(e.budgetMax) || 0) >= conv(3e6, "CLP", curOf(e)));
  const renew = !isP && myContracts(user.id).some(c => c.sponsorId === user.id && cStatus(c) === "done");
  const briefsP = isP && allBriefs().length > 0;
  let push = false; try { push = "Notification" in window && Notification.permission === "default" && localStorage.getItem("gs_pushnudge") !== "0"; } catch (e) {}
  const C = isP ? [
    [pend, <ReplyNudge key="r" />], [briefsP, <OpenBriefsCard key="ob" />], [!user.fact || user.adv == null, <SupplierBasics key="sb" compact />],
    [big, <CoNudge key="co" />], [!big, <SeasonNudge key="se" />], [push, <PushNudge key="pn" />], [true, <InviteCard key="iv" />]
  ] : [
    [pend, <ReplyNudge key="r" />], [true, <BriefsCard key="bc" />], [renew, <RenewCard key="rn" />], [push, <PushNudge key="pn" />], [true, <InviteCard key="iv" />]
  ];
  return <React.Fragment>{C.filter(x => x[0]).slice(0, 3).map(x => x[1])}</React.Fragment>;
}
function DealAfter({ c, isS }) {
  const { user, go, toast, bump } = useApp();
  const [q, setQ] = useState(((c && c.showQuote) || {})[user.id] || "");
  if (!c || cStatus(c) !== "done") return null;
  const mine = !!((c.showOk || {})[user.id]), other = !!((c.showOk || {})[isS ? c.sponsoredId : c.sponsorId]);
  const save = patch => { DB.setContracts(DB.contracts().map(x => x.id !== c.id ? x : { ...x, ...patch })); bump && bump(); };
  return <div className="card mb12">
    <div className="fw7 mb8">🔁 ¿Repetimos?</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>{isS ? (renewOn() ? "Si vuelves a patrocinar a " + c.sponsoredName + ", tu comisión baja a 7% (y a 5% desde el 3º acuerdo)." : "Desde enero 2027, si vuelves a patrocinar a " + c.sponsoredName + ", tu comisión baja a 7% y luego a 5%.") : "Propón el próximo acuerdo a " + c.sponsorName + " desde aquí: mantienes contrato, pagos por entrega y tu reputación."}</div>
    <button className="btn btn-p btn-sm mb12" style={{ width: "100%" }} onClick={() => go("nuevo", isS ? (c.eventId ? { ev: c.eventId } : {}) : { to: c.sponsorId, ev: c.eventId })}>{isS ? "Renovar con " + c.sponsoredName : "Proponer otro acuerdo"}</button>
    <label className="row" style={{ gap: 8, alignItems: "flex-start", cursor: "pointer" }}>
      <input type="checkbox" checked={mine} onChange={e => { save({ showOk: { ...(c.showOk || {}), [user.id]: e.target.checked } }); toast(e.target.checked ? "Gracias por autorizar" : "Autorización retirada", "🏆"); }} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#17d4a0", appearance: "auto", flexShrink: 0 }} />
      <span className="txs cmu" style={{ lineHeight: 1.5 }}>Acepto que GetSponzo muestre este acuerdo como caso en su portada: nombres, tipo de patrocinio y un rango de monto, nunca la cifra exacta. {other ? "La otra parte ya aceptó." : "Se publica solo si ambos aceptan."}</span>
    </label>
    {mine && <div className="mt8"><input className="inp" value={q} maxLength={160} onChange={e => setQ(e.target.value)} onBlur={() => save({ showQuote: { ...(c.showQuote || {}), [user.id]: q.trim() } })} placeholder="Tu frase para la portada (opcional)" /></div>}
  </div>;
}
const amtRange = (v, cur) => { const u = conv(v, cur || "CLP", "USD"); return u < 1000 ? "Menos de US$1.000" : u < 5000 ? "US$1.000 a 5.000" : u < 20000 ? "US$5.000 a 20.000" : "Más de US$20.000"; };
function CasesStrip() {
  const L = (CFG.cases || []).filter(x => x && x.a && x.b);
  if (!L.length) return null;
  return <section style={{ padding: "26px 0 6px" }}><div className="container">
    <h2 className="fw7" style={{ fontSize: 22, marginBottom: 14 }}>Ya confían en GetSponzo</h2>
    <div className="g4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 }}>{L.slice(0, 6).map((x, i) => <div key={i} className="card" style={{ borderColor: "rgba(255,255,255,.08)" }}>
      <div className="fw7" style={{ fontSize: 15 }}>{x.b} <span className="cmu">patrocinó a</span> {x.a}</div>
      <div className="txs cmu mt8">{(x.kind || "Patrocinio")} · {x.range}</div>
      {x.quote ? <div className="tsm mt12" style={{ lineHeight: 1.5 }}>“{x.quote}”<div className="txs cmu mt8">— {x.qBy}</div></div> : null}
    </div>)}</div>
  </div></section>;
}
const VS_ROWS = [["Contrato con cada entrega detallada", "No", "Sí, firmado en línea"], ["Pago", "Cuando se acuerde (o no)", "Por entrega, con anticipo o factura a 30 días"], ["Si algo sale mal", "Discutir por chat", "Resolución neutral en 7 días"], ["Ficha de proveedor y documentos", "Mandar papeles a mano", "Lista y compartida al firmar"], ["Reputación", "Se pierde en el chat", "Reseñas y pagos a tiempo que cuentan"], ["Métricas para la marca", "Capturas sueltas", "Reporte de retorno"], ["Renovar el año siguiente", "Empezar de cero", "Un clic y comisión más baja"]];
function WhatsAppVs() {
  return <section style={{ padding: "26px 0 6px" }}><div className="container">
    <h2 className="fw7" style={{ fontSize: 22, marginBottom: 6 }}>¿Por qué no hacerlo por WhatsApp?</h2>
    <p className="tsm cmu mb12">Puedes, pero esto es lo que pierdes.</p>
    <div className="card" style={{ padding: "4px 14px", overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead><tr><th style={{ textAlign: "left", padding: "10px 6px", color: "var(--muted)", fontWeight: 600 }}></th><th style={{ textAlign: "left", padding: "10px 6px", color: "var(--muted)", fontWeight: 600 }}>WhatsApp</th><th style={{ textAlign: "left", padding: "10px 6px", color: "var(--teal)", fontWeight: 700 }}>GetSponzo</th></tr></thead>
        <tbody>{VS_ROWS.map(([a, b, c]) => <tr key={a} style={{ borderTop: "1px solid rgba(255,255,255,.07)" }}><td style={{ padding: "9px 6px", fontWeight: 600 }}>{a}</td><td style={{ padding: "9px 6px", color: "var(--muted)" }}>{b}</td><td style={{ padding: "9px 6px" }}>{c}</td></tr>)}</tbody>
      </table>
    </div>
  </div></section>;
}
function AdminCases({ D }) {
  const { toast } = useApp();
  const [, setN] = useState(0);
  const C = (D && D.contracts || []).filter(c => c.milestones && cStatus(c) === "done" && c.showOk && c.showOk[c.sponsorId] && c.showOk[c.sponsoredId]);
  const pub = CFG.cases || [];
  const isPub = c => pub.some(x => x.cid === (c._id || c.id));
  const toggle = async c => {
    const id = c._id || c.id;
    const ev = DB.events().find(e => e.id === c.eventId);
    const q = (c.showQuote || {})[c.sponsoredId] || (c.showQuote || {})[c.sponsorId] || "";
    const qBy = (c.showQuote || {})[c.sponsoredId] ? c.sponsoredName : c.sponsorName;
    const next = isPub(c) ? pub.filter(x => x.cid !== id) : [...pub, { cid: id, a: c.sponsoredName, b: c.sponsorName, kind: ev ? ev.cat || "" : "", range: amtRange(c.amount, c.cur), quote: q, qBy }];
    try { if (REAL) await saveConfig({ cases: next }); else CFG = { ...CFG, cases: next }; toast(isPub(c) ? "Caso publicado" : "Caso quitado", "🏆"); } catch (e) { toast("No se pudo guardar", "⚠️"); }
    setN(n => n + 1);
  };
  return <div>
    <div className="hint mb12">🏆 <div>Acuerdos terminados en que <b>ambas partes</b> aceptaron aparecer en la portada. Al publicar se muestran nombres, tipo y rango de monto.</div></div>
    {C.length === 0 ? <div className="tsm cmu">Todavía no hay acuerdos con permiso de ambas partes.</div> : C.map(c => <div key={c._id || c.id} className="lrow"><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6 ellip">{c.sponsorName} → {c.sponsoredName}</div><div className="txs cmu ellip">{amtRange(c.amount, c.cur)}{((c.showQuote || {})[c.sponsoredId] || (c.showQuote || {})[c.sponsorId]) ? " · con frase" : ""}</div></div><button className={"btn btn-sm " + (isPub(c) ? "btn-g" : "btn-p")} onClick={() => toggle(c)}>{isPub(c) ? "Quitar" : "Publicar"}</button></div>)}
  </div>;
}
function MarketBalance({ U }) {
  const p = U.filter(u => u.role === "patrocinado" && !u.suspended).length, m = U.filter(u => u.role === "patrocinador" && !u.suspended).length;
  const r = m ? p / m : p;
  const bad = r > 3;
  return <div className="card mb12" style={{ borderColor: bad ? "rgba(240,96,74,.5)" : "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">⚖️ Equilibrio del mercado</div>
    <div className="tsm"><b style={{ fontSize: 22 }}>{m ? (Math.round(r * 10) / 10).toLocaleString("es-CL") : "—"}</b> patrocinados por cada marca ({p} / {m})</div>
    <div className="txs cmu mt8" style={{ lineHeight: 1.5 }}>{bad ? "Hay demasiados patrocinados por marca: la mayoría no recibirá mensajes y se irá. Prioriza captar marcas (link de invitación, José, Captación) antes de sumar más eventos." : "Sano: hasta 3 patrocinados por marca, casi todos reciben propuestas."}</div>
  </div>;
}
// ===== v13.6 · Co-patrocinio =====
const LIVE_C = c => c.status !== "rejected" && c.status !== "cancelled" && c.status !== "expired";
const slotsOf = p => Math.max(1, Number(p && p.slots) || 1);
const pkgTaken = (ev, p) => DB.contracts().filter(c => c.eventId === ev.id && c.pkg === p.name && LIVE_C(c));
const isCo = ev => (ev.packages || []).some(p => slotsOf(p) > 1);
const coFrom = ev => Math.min(...(ev.packages || []).filter(p => slotsOf(p) > 1).map(p => Number(p.price) || 0));
function slotState(ev, p, u) {
  const t = pkgTaken(ev, p), n = slotsOf(p), left = Math.max(0, n - t.length);
  const sectors = t.map(c => c.pkgSector || (userById(c.sponsorId) || {}).sector).filter(Boolean);
  const mine = !!(u && t.some(c => c.sponsorId === u.id));
  const clash = !!(p.excl && u && u.sector && sectors.includes(u.sector));
  return { n, left, sectors, mine, clash, ok: left > 0 && !clash && !mine };
}
function SlotInfo({ ev, p }) {
  const { user } = useApp();
  if (slotsOf(p) <= 1) return null;
  const s = slotState(ev, p, user);
  return <div className="txs mt8" style={{ lineHeight: 1.5 }}>
    <div className="fw7" style={{ color: s.left > 0 ? "var(--teal)" : "var(--muted)" }}>🤝 Co-patrocinio · {s.left > 0 ? s.left + " de " + s.n + " cupos disponibles" : "cupos agotados"}{p.excl ? " · un rubro por cupo" : ""}</div>
    <div className="cmu">Precio por marca. Compartes el evento con otras marcas.</div>
    {s.sectors.length ? <div className="cmu">Ya están: {s.sectors.join(", ")}</div> : null}
    {s.clash ? <div style={{ color: "var(--warn)" }}>Ya hay una marca de tu rubro en este paquete.</div> : null}
    {s.mine ? <div className="cmu">Ya tomaste un cupo de este paquete.</div> : null}
  </div>;
}
function SlotEditor({ p, set }) {
  const n = slotsOf(p);
  return <div className="mt8">
    <div className="txs cmu mb8">¿Cuántas marcas pueden tomar este paquete?</div>
    <div className="chips" style={{ flexWrap: "wrap" }}>{[1, 2, 3, 4, 6, 10].map(k => <button key={k} type="button" className={"chip" + (n === k ? " on" : "")} onClick={() => set("slots", k)}>{k === 1 ? "1 (exclusivo)" : k + " marcas"}</button>)}</div>
    {n > 1 && <label className="row txs mt8" style={{ gap: 6, cursor: "pointer" }}><input type="checkbox" checked={!!p.excl} onChange={e => set("excl", e.target.checked)} style={{ width: 16, height: 16, accentColor: "#17d4a0", appearance: "auto" }} />Un solo rubro por cupo (dos marcas de bebidas no comparten paquete)</label>}
  </div>;
}
function CoSponsorBtn({ f, set }) {
  const top = Number(f.budgetMax) || 0;
  const has = (f.packages || []).some(p => slotsOf(p) > 1);
  const r = n => Math.max(100, Math.round(n / 100) * 100);
  const build = () => set("packages", [
    { name: "Auspiciador principal", price: r(top * .4), slots: 1, items: ["Marca principal del evento (nombre y logo destacado)", "Stand premium", "10 posts dedicados", "Informe de resultados"] },
    { name: "Co-auspiciador", price: r(top * .12), slots: 3, excl: true, items: ["Logo en el material del evento", "Stand o espacio de marca", "4 posts dedicados"] },
    { name: "Apoyo local", price: r(top * .04), slots: 6, excl: false, items: ["Logo en las redes del evento", "1 post dedicado", "Mención en el evento"] }
  ]);
  return <div className="hint mb12">🤝 <div><b>Co-patrocinio:</b> divide tu evento en cupos para varias marcas. Es más fácil juntar varias marcas chicas que encontrar una que pague todo.{!has && top > 0 && <button type="button" className="txs cte fw7" style={{ textDecoration: "underline", marginLeft: 6 }} onClick={build}>Armar cupos sugeridos →</button>}</div></div>;
}
const coClause = c => c.pkg && c.slots > 1 ? `<p><b>Co-patrocinio.</b> Las Entregas corresponden al paquete “${esc(c.pkg)}”, que el Patrocinado ofrece hasta a ${c.slots} patrocinadores para el mismo evento. El Patrocinador acepta compartir el evento con otros co-patrocinadores${c.excl ? ", y el Patrocinado se obliga a no aceptar dentro de este paquete a otro patrocinador del mismo rubro" + (c.pkgSector ? " (" + esc(c.pkgSector) + ")" : "") : ""}. La presencia de otros co-patrocinadores no da derecho a rebajar el precio.</p>` : "";
function CoNudge() {
  const { user, go } = useApp();
  if (!user || user.role !== "patrocinado") return null;
  const big = DB.events().filter(e => e.ownerId === user.id && !isCo(e) && (Number(e.budgetMax) || 0) >= conv(3e6, "CLP", curOf(e)));
  if (!big.length) return null;
  return <div className="card mt16" style={{ borderColor: "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">🤝 Divide “{big[0].name}” en cupos</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>Pocas marcas pueden pagar un evento completo. Con co-patrocinio ofreces un cupo principal y varios cupos más chicos, y entran más marcas. Edita el evento y toca “Armar cupos sugeridos”.</div>
    <button className="btn btn-p btn-sm" onClick={() => go("eventos", {})}>Ir a mis eventos</button>
  </div>;
}
// ===== v13.7 · Opción "Otro" en montos y anticipos =====
const numOnly = s => Number(String(s || "").replace(/[^\d]/g, "")) || 0;
function PctPicker({ value, presets, onSet, zeroLabel }) {
  const v = Number(value);
  const isPreset = presets.includes(v);
  const [open, setOpen] = useState(!isPreset && v > 0);
  const [txt, setTxt] = useState(!isPreset && v > 0 ? String(v) : "");
  const apply = t => { const n = Math.max(1, Math.min(90, numOnly(t))); setTxt(t); if (numOnly(t)) onSet(n); };
  return <div>
    <div className="chips" style={{ flexWrap: "wrap" }}>
      {presets.map(n => <button key={n} type="button" className={"chip" + (v === n && !open ? " on" : "")} onClick={() => { setOpen(false); onSet(n); }}>{n === 0 ? (zeroLabel || "No") : n + "%"}</button>)}
      <button type="button" className={"chip" + (open ? " on" : "")} onClick={() => setOpen(true)}>✏️ Otro</button>
    </div>
    {open && <div className="row mt8" style={{ gap: 8, alignItems: "center", maxWidth: 220 }}>
      <input className="inp" inputMode="numeric" value={txt} autoFocus onChange={e => apply(e.target.value)} placeholder="Ej: 40" aria-label="Porcentaje de anticipo" />
      <span className="fw7">%</span>
    </div>}
    {open && <div className="txs cmu mt8">Entre 1% y 90%.</div>}
  </div>;
}
const BAND_CUTS = { patrocinado: [500e3, 2e6, 5e6, 20e6], patrocinador: [1, 2e6, 10e6, 50e6] };
const bandOf = (role, amt) => { const c = BAND_CUTS[role] || []; let i = 0; while (i < c.length && amt >= c[i]) i++; return i; };
function BandOther({ role, onPick, compact }) {
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState("");
  const n = numOnly(txt);
  const lbl = role === "patrocinador" ? "Monto al año en pesos" : "Monto por evento en pesos";
  if (!open) return <button type="button" className="chip" onClick={() => setOpen(true)}>✏️ Otro monto</button>;
  return <div style={{ flexBasis: "100%", marginTop: 6 }}>
    <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <span className="fw7">$</span>
      <input className="inp" style={{ maxWidth: 200 }} inputMode="numeric" autoFocus value={n ? n.toLocaleString("es-CL") : txt} onChange={e => setTxt(e.target.value)} placeholder="Ej: 3.500.000" aria-label={lbl} />
      <button type="button" className="btn btn-p btn-sm" disabled={!n} onClick={() => onPick(bandOf(role, n), n)}>Listo</button>
    </div>
    <div className="txs cmu mt8">{lbl}. Puedes escribirlo con o sin puntos.</div>
  </div>;
}
function BudgetRangeOther({ f, set }) {
  const presets = (BUDGETS_BY[f.cur] || []);
  const isPreset = presets.some(([a, b]) => f.budgetMin === a && f.budgetMax === b);
  const [open, setOpen] = useState(!isPreset);
  const [mn, setMn] = useState(isPreset ? "" : String(f.budgetMin || ""));
  const [mx, setMx] = useState(isPreset ? "" : String(f.budgetMax || ""));
  const fmtN = s => { const n = numOnly(s); return n ? n.toLocaleString("es-CL") : ""; };
  const push = (a, b) => { const x = numOnly(a), y = numOnly(b); if (x) set("budgetMin", x); if (y) set("budgetMax", Math.max(y, x || 0)); };
  return <React.Fragment>
    <button type="button" className={"chip" + (open && !isPreset ? " on" : "")} onClick={() => setOpen(true)}>✏️ Otro monto</button>
    {open && <div style={{ flexBasis: "100%", marginTop: 6 }}>
      <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input className="inp" style={{ maxWidth: 160 }} inputMode="numeric" value={fmtN(mn)} onChange={e => { setMn(e.target.value); push(e.target.value, mx || e.target.value); }} placeholder="Desde" aria-label="Monto desde" />
        <span className="cmu">–</span>
        <input className="inp" style={{ maxWidth: 160 }} inputMode="numeric" value={fmtN(mx)} onChange={e => { setMx(e.target.value); push(mn || e.target.value, e.target.value); }} placeholder="Hasta" aria-label="Monto hasta" />
        <span className="txs cmu">{f.cur}</span>
      </div>
      <div className="txs cmu mt8">Escribe el rango que buscas. Si pones uno solo, desde y hasta quedan iguales.</div>
    </div>}
  </React.Fragment>;
}
// ===== v13.8 · Convocatorias de marcas, avisos, panel del piloto, facturación =====
const todayISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const briefOpen = b => b && !b.closed && (!b.until || b.until >= todayISO());
const allBriefs = () => DB.users().filter(u => u.role === "patrocinador" && !u.suspended).flatMap(u => (u.briefs || []).filter(briefOpen).map(b => ({ ...b, brandId: u.id, brandName: dispName(u) })));
const briefApps = (brandId, bid) => DB.chats().filter(ch => ch.participants && ch.participants.includes(brandId)).map(ch => ({ ch, m: (ch.messages || []).find(m => m.brief === bid) })).filter(x => x.m);
const EMPTY_BRIEF = { title: "", cats: [], city: "", when: "", budget: "", cur: "CLP", desc: "", until: "" };
function BriefSheet({ initial, onClose }) {
  const { user, setUser, toast } = useApp();
  const [f, setF] = useState({ ...EMPTY_BRIEF, cur: (user && user.cur) || "CLP", ...(initial || {}) });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const [err, setErr] = useState("");
  const save = () => {
    if (!f.title.trim()) return setErr("Ponle un título: qué quieres patrocinar.");
    if (!f.cats.length) return setErr("Elige al menos una categoría.");
    if (!numOnly(f.budget)) return setErr("Escribe tu presupuesto máximo.");
    const b = { ...f, title: f.title.trim().slice(0, 90), desc: (f.desc || "").trim().slice(0, 600), budget: numOnly(f.budget), id: f.id || uid("br"), created: f.created || new Date().toISOString() };
    const list = (user.briefs || []).filter(x => x.id !== b.id);
    setUser({ ...user, briefs: [b, ...list].slice(0, 8) });
    toast(f.id ? "Convocatoria actualizada" : "Convocatoria publicada", "📣", "Los eventos y creadores que calcen te van a postular");
    track && track("brief_saved", {});
    onClose();
  };
  return <Sheet title={f.id ? "Editar convocatoria" : "Publica lo que buscas"} icon="📣" onClose={onClose} footer={<div className="rowb" style={{ gap: 8 }}><button className="btn btn-g" style={{ flex: 1 }} onClick={onClose}>Cancelar</button><button className="btn btn-p" style={{ flex: 1 }} onClick={save}>{f.id ? "Guardar" : "Publicar gratis"}</button></div>}>
    <p className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>En vez de buscar uno por uno, cuenta qué necesitas y los eventos, clubes y creadores que calcen te escriben con su propuesta.</p>
    <Field label="¿Qué quieres patrocinar?"><input className="inp" value={f.title} onChange={e => set("title", e.target.value)} placeholder="Ej: Carreras de running en Santiago para marzo" /></Field>
    <Field label="Categorías"><div className="chips" style={{ flexWrap: "wrap" }}>{CATS.map(c => <button key={c.v} type="button" className={"chip" + (f.cats.includes(c.v) ? " on" : "")} onClick={() => set("cats", f.cats.includes(c.v) ? f.cats.filter(x => x !== c.v) : [...f.cats, c.v])}>{c.i} {c.v}</button>)}</div></Field>
    <Field label="Ciudad o zona (opcional)"><input className="inp" value={f.city} onChange={e => set("city", e.target.value)} placeholder="Ej: Santiago, Región de Valparaíso o todo Chile" /></Field>
    <Field label="¿Para cuándo? (opcional)"><input className="inp" value={f.when} onChange={e => set("when", e.target.value)} placeholder="Ej: marzo a mayo 2027" /></Field>
    <Field label="Presupuesto máximo por acuerdo">
      <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input className="inp" style={{ maxWidth: 200 }} inputMode="numeric" value={numOnly(f.budget) ? numOnly(f.budget).toLocaleString("es-CL") : ""} onChange={e => set("budget", e.target.value)} placeholder="Ej: 2.000.000" />
        <div className="seg">{CURS.map(([k, l]) => <button key={k} type="button" className={f.cur === k ? "on" : ""} onClick={() => set("cur", k)}>{l}</button>)}</div>
      </div>
    </Field>
    <Field label="¿Qué esperas a cambio? (opcional)"><textarea className="inp" rows={3} value={f.desc} onChange={e => set("desc", e.target.value)} placeholder="Ej: logo en poleras, stand con degustación y 3 posts" /></Field>
    <Field label="Recibir postulaciones hasta (opcional)"><input className="inp" type="date" value={f.until} onChange={e => set("until", e.target.value)} style={{ colorScheme: "dark" }} /></Field>
    {err && <div className="hint mb8" style={{ color: "var(--warn)" }}>⚠️ <div>{err}</div></div>}
  </Sheet>;
}
function BriefApplicants({ b, onClose }) {
  const { user, go } = useApp();
  const L = briefApps(user.id, b.id);
  return <Sheet title={"Postulaciones · " + b.title} icon="📥" onClose={onClose}>
    {L.length === 0 ? <div className="tsm cmu">Todavía no hay postulaciones. Suelen llegar en los primeros días.</div> : L.map(({ ch, m }) => { const oid = ch.participants.find(p => p !== user.id); const u = userById(oid); const ev = DB.events().find(e => e.id === m.ev); return <div key={ch.id} className="lrow" style={{ cursor: "pointer" }} onClick={() => { onClose(); go("mensajes", { chat: ch.id }); }}>
      <Av u={u} size={36} /><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6 ellip">{ch.names[oid] || dispName(u)}</div><div className="txs cmu ellip">{ev ? ev.name + " · busca " + money(ev.budgetMin, curOf(ev)) + "–" + money(ev.budgetMax, curOf(ev)) : (m.text || "").slice(0, 60)}</div></div><span className="cte fw7 tsm">Ver →</span>
    </div>; })}
  </Sheet>;
}
function BriefsCard() {
  const { user, setUser, toast } = useApp();
  const [ed, setEd] = useState(null), [apps, setApps] = useState(null);
  const mine = user.briefs || [];
  const open = mine.filter(briefOpen);
  return <div className="card mt16" style={{ borderColor: "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">📣 Publica lo que buscas y recibe propuestas</div>
    {!open.length && <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>Cuenta qué quieres patrocinar, dónde y con cuánto. Los eventos y creadores que calcen te postulan: no tienes que buscar uno por uno. Es gratis.</div>}
    {open.map(b => { const n = briefApps(user.id, b.id).length; return <div key={b.id} className="lrow"><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6 ellip">{b.title}</div><div className="txs cmu ellip">Hasta {money(b.budget, b.cur)}{b.until ? " · cierra " + fdate(b.until) : ""}</div></div><button className="btn btn-g btn-sm" onClick={() => setApps(b)}>{n} {n === 1 ? "postulación" : "postulaciones"}</button><button className="ibtn" aria-label="Editar" onClick={() => setEd(b)}>✏️</button><button className="ibtn" aria-label="Cerrar convocatoria" onClick={() => { setUser({ ...user, briefs: mine.map(x => x.id === b.id ? { ...x, closed: true } : x) }); toast("Convocatoria cerrada", "📣"); }}>✕</button></div>; })}
    <button className="btn btn-p btn-sm mt8" onClick={() => setEd({})}>{open.length ? "+ Otra convocatoria" : "Publicar convocatoria"}</button>
    {ed && <BriefSheet initial={ed.id ? ed : null} onClose={() => setEd(null)} />}
    {apps && <BriefApplicants b={apps} onClose={() => setApps(null)} />}
  </div>;
}
function ApplySheet({ b, onClose }) {
  const { user, setUser, toast, go } = useApp();
  const evs = DB.events().filter(e => e.ownerId === user.id);
  const [ev, setEv] = useState(evs[0] ? evs[0].id : "");
  const [txt, setTxt] = useState("Hola, vi su convocatoria “" + b.title + "” y creo que calzamos. Les comparto nuestra propuesta en GetSponzo: ¿la revisamos?");
  const send = () => {
    const e = evs.find(x => x.id === ev);
    const ch = findChat(user.id, b.brandId) || createChat(user.id, b.brandId, e ? e.name : "");
    pushMsg(ch.id, { id: msgId(), from: user.id, text: txt.trim() + (e ? "\n\n📌 " + e.name + " · busca " + money(e.budgetMin, curOf(e)) + "–" + money(e.budgetMax, curOf(e)) : ""), ts: new Date().toISOString(), brief: b.id, ev: e ? e.id : "" }, b.brandId);
    setUser({ ...user, applied: [...new Set([...(user.applied || []), b.id])] });
    toast("Postulación enviada", "📣", "La marca recibe tu mensaje y tu propuesta");
    onClose();
    go("mensajes", { chat: ch.id });
  };
  return <Sheet title="Postular a la convocatoria" icon="📣" onClose={onClose} footer={<button className="btn btn-p" style={{ width: "100%" }} disabled={!txt.trim()} onClick={send}>Enviar postulación</button>}>
    <div className="card mb12"><div className="fw7">{b.title}</div><div className="txs cmu mt8">{b.brandName} · hasta {money(b.budget, b.cur)}{b.city ? " · " + b.city : ""}{b.when ? " · " + b.when : ""}</div>{b.desc ? <div className="tsm mt8" style={{ lineHeight: 1.5 }}>{b.desc}</div> : null}</div>
    {evs.length > 1 && <Field label="¿Con qué propuesta postulas?"><div className="chips" style={{ flexWrap: "wrap" }}>{evs.map(e => <button key={e.id} type="button" className={"chip" + (ev === e.id ? " on" : "")} onClick={() => setEv(e.id)}>{e.name}</button>)}</div></Field>}
    {!evs.length && <div className="hint mb12">💡 <div>Aún no publicas tu propuesta. Puedes postular igual, pero con tu evento publicado la marca ve paquetes y precios.</div></div>}
    <Field label="Tu mensaje"><textarea className="inp" rows={4} value={txt} onChange={e => setTxt(e.target.value)} /></Field>
  </Sheet>;
}
function OpenBriefsCard({ all }) {
  const { user } = useApp();
  const [ap, setAp] = useState(null), [more, setMore] = useState(false);
  const myCats = new Set(DB.events().filter(e => e.ownerId === user.id).map(e => e.cat));
  const L = allBriefs().sort((a, b) => ((b.cats || []).some(c => myCats.has(c)) ? 1 : 0) - ((a.cats || []).some(c => myCats.has(c)) ? 1 : 0) || (b.created || "").localeCompare(a.created || ""));
  if (!L.length) return null;
  const shown = more || all ? L : L.slice(0, 3);
  return <div className="card mt16" style={{ borderColor: "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">📣 Marcas buscando a quién patrocinar ({L.length})</div>
    <div className="tsm cmu mb8">Postula con un mensaje: la marca ya dijo qué busca y cuánto tiene.</div>
    {shown.map(b => { const done = (user.applied || []).includes(b.id); const fit = (b.cats || []).some(c => myCats.has(c)); return <div key={b.brandId + b.id} className="lrow"><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6 ellip">{b.title}</div><div className="txs cmu ellip">{b.brandName} · hasta {money(b.budget, b.cur)}{b.city ? " · " + b.city : ""}{fit ? " · ⭐ calza contigo" : ""}</div></div>{done ? <span className="txs cte fw7">✓ Postulaste</span> : <button className="btn btn-p btn-sm" onClick={() => setAp(b)}>Postular</button>}</div>; })}
    {L.length > 3 && !more && !all && <button className="txs cte fw7 mt8" onClick={() => setMore(true)}>Ver las {L.length}</button>}
    {ap && <ApplySheet b={ap} onClose={() => setAp(null)} />}
  </div>;
}
function PushNudge() {
  const { toast } = useApp();
  const [hide, setHide] = useState(false);
  let st = "na"; try { st = "Notification" in window ? Notification.permission : "na"; } catch (e) {}
  let off = false; try { off = localStorage.getItem("gs_pushnudge") === "0"; } catch (e) {}
  if (hide || off || st !== "default") return null;
  const on = async () => { try { const p = await Notification.requestPermission(); if (p === "granted") { try { localStorage.setItem("gs_notif", "1"); } catch (e) {} toast("Avisos activados", "🔔", "Te avisaremos de mensajes y propuestas"); } } catch (e) {} setHide(true); };
  return <div className="card mt16">
    <div className="fw7 mb8">🔔 Activa los avisos</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>Te avisamos cuando una marca o un evento te escriba. Quien responde primero, cierra.</div>
    <div className="row" style={{ gap: 8 }}><button className="btn btn-p btn-sm" onClick={on}>Activar</button><button className="btn btn-g btn-sm" onClick={() => { try { localStorage.setItem("gs_pushnudge", "0"); } catch (e) {} setHide(true); }}>Ahora no</button></div>
  </div>;
}
// Panel del piloto (administrador)
function PilotPanel({ D }) {
  const { toast } = useApp();
  const [chats, setChats] = useState(null);
  useEffect(() => { if (REAL) FS.collection("chats").get().then(s => setChats(s.docs.map(d => ({ id: d.id, ...d.data() })))).catch(() => setChats([])); else setChats(DB.chats()); }, []);
  const U = (D && D.users) || [], C = (D && D.contracts) || [];
  const sp = U.filter(u => u.role === "patrocinado"), br = U.filter(u => u.role === "patrocinador");
  const signed = C.filter(c => c.status !== "pending" && c.status !== "rejected" && !c.test);
  const clp = c => conv(Number(c.amount) || 0, curOf(c), "CLP");
  const avg = signed.length ? signed.reduce((s, c) => s + clp(c), 0) / signed.length : 0;
  const fees = signed.reduce((s, c) => s + conv(feeOf(c) || 0, curOf(c), "CLP"), 0);
  const CH = chats || [];
  const conv2 = CH.filter(ch => (ch.messages || []).length > 0);
  const replied = conv2.filter(ch => new Set((ch.messages || []).map(m => m.from).filter(x => x !== "sys")).size >= 2);
  const pairs = new Set(C.map(c => [c.sponsorId, c.sponsoredId].sort().join("|")));
  const toDeal = conv2.filter(ch => pairs.has([...ch.participants].sort().join("|")));
  const ext = conv2.filter(ch => (ch.messages || []).some(m => m.ext));
  const hs = [];
  for (const ch of CH) { const ms = ch.messages || []; for (let i = 1; i < ms.length; i++) if (ms[i].from !== ms[i - 1].from && ms[i].ts && ms[i - 1].ts && ms[i - 1].from !== "sys") { const h = (new Date(ms[i].ts) - new Date(ms[i - 1].ts)) / 36e5; if (h >= 0 && h < 720) hs.push(h); } }
  hs.sort((a, b) => a - b);
  const medH = hs.length ? hs[Math.floor(hs.length / 2)] : null;
  const briefs = br.flatMap(u => u.briefs || []), bApps = CH.reduce((s, ch) => s + (ch.messages || []).filter(m => m.brief).length, 0);
  const refs = U.filter(u => u.refBy).length;
  const pc = (a, b) => b ? Math.round(a / b * 100) + "%" : "—";
  const R = [
    ["Patrocinados / marcas", sp.length + " / " + br.length + (br.length ? " (" + (Math.round(sp.length / br.length * 10) / 10).toLocaleString("es-CL") + " por marca)" : ""), "Meta: 3 o menos por marca"],
    ["Conversaciones iniciadas", chats ? conv2.length : "…", ""],
    ["…con respuesta", chats ? pc(replied.length, conv2.length) : "…", "Meta: más de 70%"],
    ["Tiempo de respuesta (mediana)", medH == null ? "—" : fmtResp(medH), "Meta: menos de 24 h"],
    ["Conversaciones que terminan en acuerdo", chats ? pc(toDeal.length, conv2.length) : "…", "Meta: más de 20%"],
    ["Conversaciones donde se compartió un contacto", chats ? pc(ext.length, conv2.length) : "…", "Señal de fuga. Meta: menos de 15%"],
    ["Acuerdos firmados (sin pruebas)", signed.length, ""],
    ["Monto promedio por acuerdo", avg ? money(Math.round(avg), "CLP") : "—", "El plan supone ~$5,4 MM"],
    ["Comisión generada (sin IVA)", money(Math.round(fees), "CLP"), ""],
    ["Convocatorias de marcas / postulaciones", briefs.length + " / " + bApps, ""],
    ["Usuarios que llegaron por invitación", refs, ""]
  ];
  const copy = async () => { const t = "GetSponzo · piloto al " + fdate(new Date().toISOString()) + "\n" + R.map(r => "• " + r[0] + ": " + r[1]).join("\n"); try { await navigator.clipboard.writeText(t); toast("Resumen copiado", "📋", "Pégalo en tu presentación o en WhatsApp"); } catch (e) { toast("No se pudo copiar", "⚠️"); } };
  return <div>
    <div className="hint mb12">📈 <div>Los números reales del piloto. Sirven para el pitch y para ajustar la simulación. No cuentan los acuerdos de prueba.</div></div>
    {R.map(r => <div key={r[0]} className="lrow"><div style={{ flex: 1, minWidth: 0 }}><div className="tsm fw6">{r[0]}</div>{r[2] ? <div className="txs cmu">{r[2]}</div> : null}</div><b className="tsm" style={{ whiteSpace: "nowrap" }}>{r[1]}</b></div>)}
    <button className="btn btn-g btn-sm mt12" onClick={copy}>📋 Copiar resumen</button>
    <PublishPriceStats D={D} />
  </div>;
}
function BillActions({ c }) {
  const { toast } = useApp();
  const id = c._id || c.id;
  const [done, setDone] = useState((CFG.billed || []).includes(id));
  const lg = (c.legal || {})[c.sponsorId] || {};
  const copy = async () => { const fee = feeOf(c), iva = ivaOf(fee, curOf(c)); const t = ["Razón social: " + (lg.razon || lg.name || c.sponsorName), "RUT: " + (lg.rut || "—"), "Giro: " + (lg.giro || "—"), "Dirección: " + (lg.dir || lg.address || "—"), "Detalle: Comisión GetSponzo acuerdo " + id + " (" + c.eventName + ")", "Neto: " + money(fee, curOf(c)), "IVA: " + money(iva, curOf(c)), "Total: " + money(fee + iva, curOf(c))].join("\n"); try { await navigator.clipboard.writeText(t); toast("Datos copiados", "📋", "Pégalos al emitir la factura en sii.cl"); } catch (e) { toast("No se pudo copiar", "⚠️"); } };
  const mark = async () => { const next = done ? (CFG.billed || []).filter(x => x !== id) : [...(CFG.billed || []), id]; try { if (REAL) await saveConfig({ billed: next }); else CFG = { ...CFG, billed: next }; setDone(!done); toast(done ? "Marcada como pendiente" : "Marcada como facturada", "🧾"); } catch (e) { toast("No se pudo guardar", "⚠️"); } };
  return <div className="row" style={{ gap: 6, marginLeft: 8 }}><button className="ibtn" aria-label="Copiar datos para la factura" onClick={copy}>📋</button><button className={"btn btn-sm " + (done ? "btn-p" : "btn-g")} onClick={mark}>{done ? "✓ Facturada" : "Facturar"}</button></div>;
}
// ===== v13.9 · Paquete de temporada y guía de precios =====
const isSeason = p => (Number(p && p.season) || 0) > 1;
const seasonOf = e => (e && e.packages || []).find(isSeason);
const roundCur = (n, cur) => { const s = cur === "CLP" ? 10000 : 50; return Math.max(s, Math.round(n / s) * s); };
function SeasonBtn({ f, set }) {
  const has = (f.packages || []).some(isSeason);
  const base = (f.packages || []).filter(p => !isSeason(p) && Number(p.price) > 0 && slotsOf(p) === 1).sort((a, b) => Number(b.price) - Number(a.price))[0];
  const [open, setOpen] = useState(false), [n, setN] = useState(6), [unit, setUnit] = useState("fechas"), [disc, setDisc] = useState(10);
  if (has) return null;
  const price = base ? roundCur(Number(base.price) * n * (1 - disc / 100), f.cur) : 0;
  const build = () => {
    const items = [...(base.items || []).filter(Boolean), "Presencia en " + (unit === "fechas" ? "las " + n + " fechas de la temporada" : n + " meses seguidos"), "Prioridad para renovar la próxima temporada", "Informe de resultados al cierre de la temporada"];
    set("packages", [...f.packages, { name: "Temporada completa (" + n + " " + unit + ")", price, items, season: n, seasonUnit: unit }]);
    setOpen(false);
  };
  return <div className="hint mb12">📅 <div><b>Temporada completa:</b> ofrece todas tus fechas (o varios meses) en un solo acuerdo, con un descuento. La marca firma una vez y tú aseguras el año.
    {!open && base && <button type="button" className="txs cte fw7" style={{ textDecoration: "underline", marginLeft: 6 }} onClick={() => setOpen(true)}>Armar paquete de temporada →</button>}
    {!base && <span className="txs cmu"> Primero crea un paquete con precio: la temporada se arma a partir de él.</span>}
    {open && base && <div className="mt8">
      <div className="txs cmu mb8">¿Cuántas?</div>
      <div className="chips mb8" style={{ flexWrap: "wrap" }}>{[3, 4, 6, 8, 10, 12].map(k => <button key={k} type="button" className={"chip" + (n === k ? " on" : "")} onClick={() => setN(k)}>{k}</button>)}
        <div className="seg">{["fechas", "meses"].map(k => <button key={k} type="button" className={unit === k ? "on" : ""} onClick={() => setUnit(k)}>{k}</button>)}</div></div>
      <div className="txs cmu mb8">Descuento por llevarse la temporada</div>
      <div className="chips mb8">{[0, 10, 15, 20].map(k => <button key={k} type="button" className={"chip" + (disc === k ? " on" : "")} onClick={() => setDisc(k)}>{k ? k + "%" : "Sin descuento"}</button>)}</div>
      <div className="tsm mb8">“{base.name}” × {n} {unit}{disc ? " − " + disc + "%" : ""} = <b>{money(price, f.cur)}</b></div>
      <div className="row" style={{ gap: 8 }}><button type="button" className="btn btn-p btn-sm" onClick={build}>Agregar temporada</button><button type="button" className="btn btn-g btn-sm" onClick={() => setOpen(false)}>Cancelar</button></div>
    </div>}
  </div></div>;
}
const seasonClause = c => c.season > 1 ? `<p><b>Temporada.</b> Las Entregas cubren ${c.season} ${c.seasonUnit === "meses" ? "meses consecutivos" : "fechas de la temporada"} del Patrocinado. Si alguna fecha se suspende por causas ajenas a las partes, el Patrocinado la reprogramará dentro de la misma temporada o, si no es posible, se descontará del precio en proporción a las fechas no realizadas. El Patrocinador tendrá prioridad para renovar la temporada siguiente si avisa con al menos 30 días de anticipación a su término.</p>` : "";
function SeasonNudge() {
  const { user, go } = useApp();
  if (!user || user.role !== "patrocinado") return null;
  const ev = DB.events().find(e => e.ownerId === user.id && (e.packages || []).some(p => Number(p.price) > 0) && !seasonOf(e));
  if (!ev) return null;
  return <div className="card mt16" style={{ borderColor: "rgba(23,212,160,.35)" }}>
    <div className="fw7 mb8">📅 Ofrece la temporada completa</div>
    <div className="tsm cmu mb12" style={{ lineHeight: 1.5 }}>Si “{ev.name}” tiene varias fechas, ofrécelas juntas con un descuento. Un acuerdo por la temporada vale varias veces uno por fecha, y la marca firma una sola vez. Edita el evento y toca “Armar paquete de temporada”.</div>
    <button className="btn btn-p btn-sm" onClick={() => go("eventos", {})}>Ir a mis eventos</button>
  </div>;
}
// Guía de precios
const AUD_RX = /(\d{1,3}(?:[.\s]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|mil)?\s*(asistentes|corredores|participantes|personas|deportistas|socios|espectadores|seguidores|oyentes|suscriptores|vistas|visitas)/i;
function audOf(t) {
  const m = AUD_RX.exec(t || ""); if (!m) return null;
  let n = m[1].includes(",") && !/[.\s]\d{3}/.test(m[1]) ? Number(m[1].replace(",", ".")) : Number(m[1].replace(/[.\s]/g, ""));
  if (m[2]) n *= 1000;
  const online = /espectadores|seguidores|oyentes|suscriptores|vistas|visitas/i.test(m[3]);
  return n > 0 ? { n, online, word: m[3].toLowerCase() } : null;
}
function closedStats(cat) {
  const pub = CFG.priceStats && CFG.priceStats[cat];
  if (pub && pub.n >= 3) return pub;
  const E = DB.events();
  const A = DB.contracts().filter(c => c.status !== "pending" && c.status !== "rejected" && !c.test).filter(c => { const e = E.find(x => x.id === c.eventId); return e && e.cat === cat; }).map(c => conv(Number(c.amount) || 0, curOf(c), "CLP")).filter(x => x > 0).sort((a, b) => a - b);
  return A.length >= 3 ? { n: A.length, p50: A[Math.floor(A.length / 2)], p25: A[Math.floor(A.length * .25)], p75: A[Math.floor(A.length * .75)] } : null;
}
function PriceGuide({ f, selfId }) {
  const cur = f.cur || "CLP";
  const ask = priceHint(f, selfId);
  const cs = closedStats(f.cat);
  const au = audOf(f.audience);
  const rate = au ? (au.online ? [15, 50] : [400, 1200]) : null;
  const L = [];
  if (cs) L.push(<li key="c">💰 <b>Acuerdos cerrados de {f.cat}:</b> la mitad se cerró sobre {money(roundCur(conv(cs.p50, "CLP", cur), cur), cur)} (la mayoría entre {money(roundCur(conv(cs.p25, "CLP", cur), cur), cur)} y {money(roundCur(conv(cs.p75, "CLP", cur), cur), cur)}; {cs.n} acuerdos).</li>);
  L.push(<li key="a">🏷️ {ask.txt}</li>);
  if (au) L.push(<li key="u">👥 <b>Por tu público</b> ({au.n.toLocaleString("es-CL")} {au.word}): un paquete principal vale aprox. {money(roundCur(conv(au.n * rate[0], "CLP", cur), cur), cur)} a {money(roundCur(conv(au.n * rate[1], "CLP", cur), cur), cur)}. <span className="cmu">Estimación de GetSponzo con valores de Chile ({au.online ? "15 a 50 pesos por seguidor u oyente" : "400 a 1.200 pesos por asistente"}); ajústala a tu caso.</span></li>);
  else L.push(<li key="u" className="cmu">👥 Escribe en “Público” cuántas personas llegas (ej: “3.000 corredores” o “20.000 seguidores”) y te calculamos un valor según tu público.</li>);
  L.push(<li key="t">📅 Las marcas pagan más por <b>temporada completa</b> y por <b>informe de resultados</b>: inclúyelos en tus paquetes.</li>);
  return <div><b>Guía de precios.</b><ul style={{ margin: "6px 0 0", paddingLeft: 16, lineHeight: 1.5 }}>{L}</ul></div>;
}
function PublishPriceStats({ D }) {
  const { toast } = useApp();
  const E = (D && D.events) || [], C = ((D && D.contracts) || []).filter(c => c.status !== "pending" && c.status !== "rejected" && !c.test);
  const by = {};
  C.forEach(c => { const e = E.find(x => x.id === c.eventId); if (!e) return; const v = conv(Number(c.amount) || 0, curOf(c), "CLP"); if (v > 0) (by[e.cat] = by[e.cat] || []).push(v); });
  const st = {}; Object.keys(by).forEach(k => { const A = by[k].sort((a, b) => a - b); if (A.length >= 3) st[k] = { n: A.length, p50: A[Math.floor(A.length / 2)], p25: A[Math.floor(A.length * .25)], p75: A[Math.floor(A.length * .75)] }; });
  const n = Object.keys(st).length;
  const pub = async () => { try { if (REAL) await saveConfig({ priceStats: st }); else CFG = { ...CFG, priceStats: st }; toast("Precios de referencia publicados", "💰", n + " categorías"); } catch (e) { toast("No se pudo guardar", "⚠️"); } };
  return <div className="card mt12"><div className="fw7 mb8">💰 Precios de referencia</div><div className="tsm cmu mb8" style={{ lineHeight: 1.5 }}>Publica el monto típico de los acuerdos cerrados por categoría (solo categorías con 3 o más acuerdos, sin nombres). Los eventos lo ven al poner precio a sus paquetes.</div><button className="btn btn-g btn-sm" disabled={!n} onClick={pub}>{n ? "Publicar (" + n + " categorías)" : "Aún no hay categorías con 3 acuerdos"}</button></div>;
}
