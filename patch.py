import sys
s=open('base.html',encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    assert n==count, (n, old[:90])
    s=s.replace(old,new)
code=open('v135.js',encoding='utf-8').read()
rep('const homeTab = u =>', code+'\nconst homeTab = u =>')
rep('VERSION = "v13"','VERSION = "v13.9"')
rep('''  return {
    pro: false,
    f
  };
}
const pairDeals''','''  const rp_ = refPro(u);
  if (rp_) return {
    pro: true,
    src: "referido",
    until: rp_.until,
    f
  };
  return {
    pro: false,
    f
  };
}
const pairDeals''')
rep('''      created: new Date().toISOString(),
      ...(band != null ? {''','''      created: new Date().toISOString(),
      ...refField(),
      ...(band != null ? {''',2)
rep('''          created: new Date().toISOString(),
          ...(p.budgetBand != null ? {''','''          created: new Date().toISOString(),
          ...refField(),
          ...(p.budgetBand != null ? {''')
rep('''"Aquí ves tus patrocinios: solo pagas cada entrega cuando la apruebas.")), REAL && AUTH''','''"Aquí ves tus patrocinios: solo pagas cada entrega cuando la apruebas.")), React.createElement(GrowthCards, null), REAL && AUTH''')
rep('''return React.createElement(React.Fragment, null, React.createElement(SupplierCard, null), React.createElement(BrandReqsCard, null),''','''return React.createElement(React.Fragment, null, React.createElement(SupplierBasics, null), React.createElement(SupplierCard, null), React.createElement(BrandReqsCard, null), React.createElement(InviteCard, null),''')
rep('''  }), React.createElement(SupReadyPill, {
    u: ow
  })''','''  }), React.createElement(SupReadyPill, {
    u: ow
  }), React.createElement(TrustPills, {
    u: ow
  })''')
rep('''}, "\\uD83D\\uDCCD ", sel.loc, sel.date ? " · 📅 " + fdate(sel.date) : "", " \\xB7 ", sel.cat), ''','''}, "\\uD83D\\uDCCD ", sel.loc, sel.date ? " · 📅 " + fdate(sel.date) : "", " \\xB7 ", sel.cat), React.createElement("div", {
    className: "row mb12",
    style: {
      gap: 6,
      flexWrap: "wrap"
    }
  }, React.createElement(TrustPills, {
    u: owner
  })), ''')
rep('''  const [kd, setKd] = useState("todos");
  const [q, setQ] = useState(""),''','''  const [kd, setKd] = useState("todos");
  const [onlyFact, setOnlyFact] = useState(false);
  const [q, setQ] = useState(""),''')
rep('''.filter(e => kd === "todos" || kindOf(e) === kd)''','''.filter(e => kd === "todos" || kindOf(e) === kd).filter(e => !onlyFact || ["factura", "exenta"].includes((userById(e.ownerId) || {}).fact))''')
rep('''  }, c === "Todos" ? "✨ Todos" : CATS.find(x => x.v === c).i + " " + c))), React.createElement("div", {
    className: "seg"
  }, [["match", "⭐ Recomendados"]''','''  }, c === "Todos" ? "✨ Todos" : CATS.find(x => x.v === c).i + " " + c))), React.createElement("div", {
    className: "chips mb8"
  }, React.createElement("button", {
    className: "chip" + (onlyFact ? " on" : ""),
    onClick: () => setOnlyFact(v => !v)
  }, "\\uD83E\\uDDFE Solo los que emiten factura")), React.createElement("div", {
    className: "seg"
  }, [["match", "⭐ Recomendados"]''')
rep('''      const b = isS ? user : userById(route.to);
      const r = b && b.reqs || [];
      return {
        ...DEF_PAY,''','''      const b = isS ? user : userById(route.to);
      const r = b && b.reqs || [];
      const e0_ = DB.events().find(e => e.id === route.ev),
        so_ = isS ? e0_ && userById(e0_.ownerId) : user;
      return {
        ...DEF_PAY,
        ...(so_ && so_.adv > 0 ? {
          mode: "anticipo",
          adv: so_.adv
        } : {}),''')
rep('''"Las rese\\xF1as son p\\xFAblicas y no se pueden borrar. Construyen la reputaci\\xF3n de cada uno."))), next && React.createElement("div", {''','''"Las rese\\xF1as son p\\xFAblicas y no se pueden borrar. Construyen la reputaci\\xF3n de cada uno."))), React.createElement(DealAfter, {
    c: c,
    isS: isS
  }), next && React.createElement("div", {''')
rep('''React.createElement(PillarsStrip, null), ''','''React.createElement(PillarsStrip, null), React.createElement(CasesStrip, null), React.createElement(WhatsAppVs, null), ''')
rep('''["captacion", "🎯 Captación"], ["ajustes", "⚙️ Ajustes"]]''','''["captacion", "🎯 Captación"], ["casos", "🏆 Casos"], ["ajustes", "⚙️ Ajustes"]]''')
rep('''tab === "captacion" && React.createElement(PipelineTab, null), ''','''tab === "captacion" && React.createElement(PipelineTab, null), tab === "casos" && React.createElement(AdminCases, {
    D: D
  }), ''')
rep('''tab === "metricas" && React.createElement("div", null, React.createElement("div", {
    className: "g4 mb12"
  }, kpi(U.length, "Usuarios")''','''tab === "metricas" && React.createElement("div", null, React.createElement(MarketBalance, {
    U: U
  }), React.createElement("div", {
    className: "g4 mb12"
  }, kpi(U.length, "Usuarios")''')
EN={"🏷️ Lo primero que preguntan las marcas":"🏷️ What brands ask first","¿Qué documento puedes entregar?":"Which tax document can you issue?","🧾 Factura":"🧾 Invoice","🧾 Factura exenta":"🧾 VAT-exempt invoice","📄 Boleta de honorarios":"📄 Fee receipt","Todavía ninguno":"None yet","¿Necesitas anticipo para producir?":"Do you need an advance to produce?","No":"No","Si pides anticipo, la propuesta de la marca parte con ese porcentaje.":"If you ask for an advance, the brand's proposal starts with that percentage.","Guardado":"Saved","Las marcas lo ven en tu ficha":"Brands see it on your profile","Cómo sacarla gratis →":"How to get it for free →","🤝 Trae a una marca y gana 1 mes de Pro":"🤝 Bring a brand and get 1 month of Pro","🤝 Invita a otra marca y gana 1 mes de Pro Marca":"🤝 Invite another brand and get 1 month of Brand Pro","🔗 Copiar mi link":"🔗 Copy my link","💬 Enviar por WhatsApp":"💬 Send on WhatsApp","Todavía ninguna marca entró con tu link.":"No brand has joined with your link yet.","Responder ahora":"Reply now","🔁 Vuelve a patrocinar a quien ya cumplió":"🔁 Sponsor again those who delivered","Renovar":"Renew","🔁 ¿Repetimos?":"🔁 Shall we do it again?","Proponer otro acuerdo":"Propose another deal","Ya confían en GetSponzo":"Already trusting GetSponzo","¿Por qué no hacerlo por WhatsApp?":"Why not just use WhatsApp?","Puedes, pero esto es lo que pierdes.":"You can, but this is what you lose.","🧾 Solo los que emiten factura":"🧾 Only those who issue invoices","🧾 Emite factura":"🧾 Issues invoices","⚖️ Equilibrio del mercado":"⚖️ Market balance","🏆 Casos":"🏆 Cases","Cómo entregar factura o boleta":"How to issue an invoice or receipt","Contrato con cada entrega detallada":"Contract with every deliverable detailed","Pago":"Payment","Si algo sale mal":"If something goes wrong","Reputación":"Reputation","Métricas para la marca":"Metrics for the brand","Renovar el año siguiente":"Renewing next year","Ficha de proveedor y documentos":"Supplier form and documents"}
import json
ins=''.join('  %s: %s,\n'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in EN.items())
rep('  "Avisos": "Notifications",\n','  "Avisos": "Notifications",\n'+ins)

# ---- v13.6 co-patrocinio ----
rep(""" priceHint(f, ev && ev.id).txt)), f.packages.map((p, i) => React.createElement("div", {""",""" priceHint(f, ev && ev.id).txt)), React.createElement(CoSponsorBtn, {
    f: f,
    set: set
  }), f.packages.map((p, i) => React.createElement("div", {""")
rep("""    onChange: e => setP(i, "items", e.target.value.split("\\n")),
    placeholder: "Qu\\xE9 incluye (una cosa por l\\xEDnea)"
  }))), ""","""    onChange: e => setP(i, "items", e.target.value.split("\\n")),
    placeholder: "Qu\\xE9 incluye (una cosa por l\\xEDnea)"
  }), React.createElement(SlotEditor, {
    p: p,
    set: (k, v) => setP(i, k, v)
  }))), """)
rep("""  }, "\\u2713 ", it)), React.createElement("button", {
    className: "btn btn-p btn-sm mt12",
    style: {
      width: "100%"
    },
    onClick: () => {
      setSel(null);
      go("nuevo", {
        ev: sel.id,
        pkg: i
      });
    }
  }, "Elegir ", p.name, " \\u2192")""","""  }, "\\u2713 ", it)), React.createElement(SlotInfo, {
    ev: sel,
    p: p
  }), React.createElement("button", {
    className: "btn btn-p btn-sm mt12",
    style: {
      width: "100%"
    },
    disabled: slotsOf(p) > 1 && !slotState(sel, p, user).ok,
    onClick: () => {
      setSel(null);
      go("nuevo", {
        ev: sel.id,
        pkg: i
      });
    }
  }, slotsOf(p) > 1 ? "Tomar un cupo " + p.name + " \\u2192" : "Elegir " + p.name + " \\u2192")""")
rep("""  }, "\\uD83D\\uDCE6 ", e.packages.length, " paquete", e.packages.length > 1 ? "s" : "")), ""","""  }, "\\uD83D\\uDCE6 ", e.packages.length, " paquete", e.packages.length > 1 ? "s" : ""), isCo(e) && React.createElement("span", {
    className: "pill",
    style: {
      background: "rgba(23,212,160,.12)",
      color: "var(--teal)"
    }
  }, "\\uD83E\\uDD1D Cupos desde ", money(coFrom(e), curOf(e)))), """)
rep("""      eventId: ev.id,
      eventName: ev.name,
      sponsorId: sponsor.id,""","""      eventId: ev.id,
      eventName: ev.name,
      ...(() => {
        const pk = ev.id === route.ev && route.pkg != null && ev.packages ? ev.packages[route.pkg] : null;
        return pk ? {
          pkg: pk.name,
          slots: slotsOf(pk),
          excl: !!pk.excl,
          pkgSector: sponsor.sector || ""
        } : {};
      })(),
      sponsorId: sponsor.id,""")
rep("""${cl("Precio", `El precio total del presente contrato""","""${coClause(c)}
${cl("Precio", `El precio total del presente contrato""")
rep("""  ai: !!c.aiClause,
  ms: (c.milestones || []).map(m => {""","""  ai: !!c.aiClause,
  co: c.pkg && c.slots > 1 ? [c.pkg, c.slots, !!c.excl] : undefined,
  ms: (c.milestones || []).map(m => {""")
EN2={"🤝 Co-patrocinio":"🤝 Co-sponsorship","¿Cuántas marcas pueden tomar este paquete?":"How many brands can take this package?","Precio por marca. Compartes el evento con otras marcas.":"Price per brand. You share the event with other brands.","Ya hay una marca de tu rubro en este paquete.":"There is already a brand from your sector in this package.","Ya tomaste un cupo de este paquete.":"You already took a slot in this package.","Ir a mis eventos":"Go to my events","Armar cupos sugeridos →":"Build suggested slots →","Co-patrocinio:":"Co-sponsorship:"}
ins2=''.join('  %s: %s,\n'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in EN2.items())
rep('  "Avisos": "Notifications",\n','  "Avisos": "Notifications",\n'+ins2)

rep("""      price: Number(p.price) || 0,
      items: (p.items || []).map(x => x.trim()).filter(Boolean)
    })).filter(p => p.name || p.items.length);""","""      price: Number(p.price) || 0,
      items: (p.items || []).map(x => x.trim()).filter(Boolean),
      ...(slotsOf(p) > 1 ? {
        slots: slotsOf(p),
        excl: !!p.excl
      } : {})
    })).filter(p => p.name || p.items.length);""")

# ---- v13.7 "Otro" ----
rep("""  }, React.createElement("div", {
    className: "chips"
  }, [20, 30, 50].map(n => React.createElement("button", {
    key: n,
    className: "chip" + (Number(p.adv) === n ? " on" : ""),
    onClick: () => set("adv", n)
  }, n, "%")))), p.mode !== "protegido" """,""" }, React.createElement(PctPicker, {
    value: Number(p.adv),
    presets: [20, 30, 50],
    onSet: n => set("adv", n)
  })), p.mode !== "protegido" """)
rep("""    className: "chip" + (value === i ? " on" : ""),
    onClick: () => onChange(value === i ? null : i)
  }, o))));
}""","""    className: "chip" + (value === i ? " on" : ""),
    onClick: () => onChange(value === i ? null : i)
  }, o)), React.createElement(BandOther, {
    role: role,
    onPick: i => onChange(i)
  })));
}""")
rep("""      toast("¡Gracias!", "🙌", "Con esto te mostramos opciones de tu tamaño");
    }
  }, o))));
}""","""      toast("¡Gracias!", "🙌", "Con esto te mostramos opciones de tu tamaño");
    }
  }, o)), React.createElement(BandOther, {
    role: user.role,
    onPick: (i, n) => {
      setUser({
        ...user,
        budgetBand: i,
        budgetAmt: n,
        budgetAt: new Date().toISOString()
      });
      toast("¡Gracias!", "🙌", "Con esto te mostramos opciones de tu tamaño");
    }
  })));
}""")
rep("""      set("budgetMin", a);
      set("budgetMax", b);
    }
  }, money(a, f.cur), " \\u2013 ", money(b, f.cur))))), """,""" set("budgetMin", a);
      set("budgetMax", b);
    }
  }, money(a, f.cur), " \\u2013 ", money(b, f.cur))), React.createElement(BudgetRangeOther, {
    key: f.cur,
    f: f,
    set: set
  }))), """)
EN3={"✏️ Otro":"✏️ Other","✏️ Otro monto":"✏️ Other amount","Listo":"Done","Entre 1% y 90%.":"Between 1% and 90%.","Desde":"From","Hasta":"To"}
ins3=''.join('  %s: %s,\n'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in EN3.items())
rep('  "Avisos": "Notifications",\n','  "Avisos": "Notifications",\n'+ins3)

# ---- v13.8 ----
rep("""    toBill = C.filter(c => c.status !== "pending" && c.status !== "rejected" && feeOf(c) > 0);""","""    toBill = C.filter(c => c.status !== "pending" && c.status !== "rejected" && feeOf(c) > 0 && !c.test && !(CFG.billed || []).includes(c._id || c.id));""")
rep("""  }, money(feeOf(c) + ivaOf(feeOf(c), curOf(c)), curOf(c))))), React.createElement("button", {""","""  }, money(feeOf(c) + ivaOf(feeOf(c), curOf(c)), curOf(c))), React.createElement(BillActions, {
    c: c
  }))), React.createElement("button", {""")
rep("""["captacion", "🎯 Captación"], ["casos", "🏆 Casos"],""","""["captacion", "🎯 Captación"], ["piloto", "📈 Piloto"], ["casos", "🏆 Casos"],""")
rep("""tab === "casos" && React.createElement(AdminCases, {""","""tab === "piloto" && React.createElement(PilotPanel, {
    D: D
  }), tab === "casos" && React.createElement(AdminCases, {""")
rep("""return React.createElement(React.Fragment, null, React.createElement(SupplierBasics, null), React.createElement(SupplierCard, null), React.createElement(BrandReqsCard, null), React.createElement(InviteCard, null),""","""return React.createElement(React.Fragment, null, React.createElement(SupplierBasics, null), user.role === "patrocinador" && React.createElement(BriefsCard, null), user.role === "patrocinado" && React.createElement(OpenBriefsCard, {
    all: true
  }), React.createElement(SupplierCard, null), React.createElement(BrandReqsCard, null), React.createElement(InviteCard, null),""")
EN4={"📣 Publica lo que buscas y recibe propuestas":"📣 Post what you're looking for and get proposals","Publicar convocatoria":"Post a call","Publicar gratis":"Post for free","Publica lo que buscas":"Post what you're looking for","Postular":"Apply","✓ Postulaste":"✓ Applied","Enviar postulación":"Send application","Postular a la convocatoria":"Apply to the call","🔔 Activa los avisos":"🔔 Turn on notifications","Activar":"Turn on","Ahora no":"Not now","📈 Piloto":"📈 Pilot","📋 Copiar resumen":"📋 Copy summary","Facturar":"Invoice","✓ Facturada":"✓ Invoiced","Tu mensaje":"Your message","Categorías":"Categories"}
ins4=''.join('  %s: %s,\n'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in EN4.items())
rep('  "Avisos": "Notifications",\n','  "Avisos": "Notifications",\n'+ins4)

# ---- v13.9 temporada y guía de precios ----
rep(""" priceHint(f, ev && ev.id).txt)), React.createElement(CoSponsorBtn, {""",""" React.createElement(PriceGuide, {
    f: f,
    selfId: ev && ev.id
  }))), React.createElement(SeasonBtn, {
    f: f,
    set: set
  }), React.createElement(CoSponsorBtn, {""")
rep("""React.createElement("b", null, "Precio sugerido."), " ", React.createElement(PriceGuide""","""React.createElement(PriceGuide""")
rep("""      ...(slotsOf(p) > 1 ? {
        slots: slotsOf(p),
        excl: !!p.excl
      } : {})
    })).filter(p => p.name || p.items.length);""","""      ...(slotsOf(p) > 1 ? {
        slots: slotsOf(p),
        excl: !!p.excl
      } : {}),
      ...(isSeason(p) ? {
        season: Number(p.season),
        seasonUnit: p.seasonUnit || "fechas"
      } : {})
    })).filter(p => p.name || p.items.length);""")
rep("""          pkgSector: sponsor.sector || ""
        } : {};""","""          pkgSector: sponsor.sector || "",
          ...(isSeason(pk) ? {
            season: Number(pk.season),
            seasonUnit: pk.seasonUnit || "fechas"
          } : {})
        } : {};""")
rep("""${coClause(c)}""","""${coClause(c)}${seasonClause(c)}""")
rep("""  }, "\\uD83E\\uDD1D Cupos desde ", money(coFrom(e), curOf(e)))), ""","""  }, "\\uD83E\\uDD1D Cupos desde ", money(coFrom(e), curOf(e))), seasonOf(e) && React.createElement("span", {
    className: "pill",
    style: {
      background: "rgba(23,212,160,.12)",
      color: "var(--teal)"
    }
  }, "\\uD83D\\uDCC5 Temporada: ", seasonOf(e).season, " ", seasonOf(e).seasonUnit || "fechas")), """)
EN5={"📅 Ofrece la temporada completa":"📅 Offer the full season","Armar paquete de temporada →":"Build season package →","Agregar temporada":"Add season","Sin descuento":"No discount","Guía de precios.":"Price guide.","💰 Precios de referencia":"💰 Reference prices","fechas":"dates","meses":"months"}
ins5=''.join('  %s: %s,\n'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False)) for k,v in EN5.items())
rep('  "Avisos": "Notifications",\n','  "Avisos": "Notifications",\n'+ins5)

open('getsponzo.html','w',encoding='utf-8').write(s)
print('patched')
