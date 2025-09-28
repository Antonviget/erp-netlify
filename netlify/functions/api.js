// netlify/functions/api.js
// Simple in-memory API matching api.yaml, for demos only.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS"
};
CFG.branding = { company: 'ASSECO ERP', logoBase64: '' };

// In-memory DB (lost on cold start reset)
let DB = {

  mov: [{ id:'MM-001', type:'WZ', sku:'A-100', qty:10, date:'2025-09-24', ref:'SO-1001' }],
  so: [{ id:"SO-1001", customerId:"CUST-01", date:"2025-09-20", status:"W realizacji", totalNet:125000, currency:"PLN", lines:[{sku:"A-100",qty:100,price:1250}] }],
  po: [{ id:"PO-9001", supplierId:"SUP-01", eta:"2025-09-30", status:"Wysłane", totalNet:45000, currency:"PLN", lines:[{sku:"C-300",qty:2000,price:22.5}] }],
  mo: [{ id:"MO-3001", sku:"A-100", planQty:100, doneQty:40, line:"L-1", due:"2025-09-28", status:"W toku" }],
  inv: [{ sku:"A-100", loc:"R1-A", qtyOnHand:120, qtyReserved:30 },
        { sku:"B-200", loc:"R2-C", qtyOnHand:60, qtyReserved:10 },
        { sku:"C-300", loc:"S-BULK", qtyOnHand:5000, qtyReserved:500 }],
  mrp: [],
  ncr: [{ id:"NCR-77", area:"Produkcja", desc:"Rysy na obudowie", status:"Otwarte" }],
  wo:  [{ id:"WO-501", machine:"Wtryskarka 1", type:"Planowane", status:"W toku", due:"2025-09-28" }],
  invcSales:[{ id:"FVS-2025/001", counterpart:"Globex", date:"2025-09-23", amount:153750, currency:"PLN", status:"Wysłana" }],
  invcPurch:[{ id:"FVP-2025/011", counterpart:"SteelWorks", date:"2025-09-21", amount:45123, currency:"PLN", status:"Do płatności" }],
  invc:[{ id:"FV-2025/001", counterpart:"Globex", date:"2025-09-23", amount:153750, currency:"PLN", status:"Wysłana" }],
  emp: [{ id:"E-101", name:"Jan Kowalski", dept:"Produkcja", role:"Operator", shift:"A" }],
  leads:[{ id:"LD-01", customer:"ACME Retail", stage:"Oferta", value:120000, owner:"A. Nowak" }]
};

function json(status, data, extraHeaders={}){
  return { statusCode: status, headers: { "Content-Type":"application/json", ...CORS, ...extraHeaders }, body: JSON.stringify(data) };
}

function findById(arr, id){ return arr.findIndex(x => (x.id||'').toString() === id.toString()); }
function updateItem(arr, id, patch){ const i=findById(arr,id); if(i<0) return null; arr[i] = { ...arr[i], ...patch }; return arr[i]; }
function deleteItem(arr, id){ const i=findById(arr,id); if(i<0) return false; arr.splice(i,1); return true; }
function notFound(){ return json(404, { title:"Not Found" }); }

// --- SEQUENCES for document numbering ---

// --- CONFIG (in-memory) ---
let CFG = {
  numbering: {
    WZ: "WZ/{YYYY}/{####}",
    PZ: "PZ/{YYYY}/{####}",
    FVS: "FV/{YYYY}/{####}",
    FVP: "FVP/{YYYY}/{####}"
  },
  payments: {
    iban: "PL00 0000 0000 0000 0000 0000 0000",
    terms: "przelew 14 dni"
  }
};

let SEQ = { year: new Date().getFullYear(), wz:1, pz:1, fvs:1, fvp:1 };
function pad(n,w){ n = String(n); return n.length>=w ? n : ('0'.repeat(w-n.length)+n); }
function y(){ return (new Date()).getFullYear(); }
function nextNo(kind){
  if(SEQ.year !== y()){ SEQ.year = y(); SEQ.wz=1; SEQ.pz=1; SEQ.fvs=1; SEQ.fvp=1; }
  const map = { WZ:'wz', PZ:'pz', FVS:'fvs', FVP:'fvp' };
  const seqKey = map[kind] || 'wz';
  const n = SEQ[seqKey]++;
  const mask = (CFG.numbering && CFG.numbering[kind]) || `${kind}/{YYYY}/{####}`;
  return mask.replace('{YYYY}', String(SEQ.year)).replace('{####}', pad(n,4));
}
  if(SEQ.year !== y()){ SEQ.year = y(); SEQ.wz=1; SEQ.pz=1; SEQ.fvs=1; SEQ.fvp=1; }
  if(kind==='WZ') return `WZ/${SEQ.year}/${pad(SEQ.wz++,4)}`;
  if(kind==='PZ') return `PZ/${SEQ.year}/${pad(SEQ.pz++,4)}`;
  if(kind==='FVS') return `FV/${SEQ.year}/${pad(SEQ.fvs++,4)}`;
  if(kind==='FVP') return `FVP/${SEQ.year}/${pad(SEQ.fvp++,4)}`;
  return `${kind}/${SEQ.year}/${Date.now()%10000}`;
}

function problem(status, title, detail=""){ return { statusCode: status, headers:{ "Content-Type":"application/problem+json", ...CORS }, body: JSON.stringify({ title, status, detail }) }; }

  return { statusCode: status, headers: { "Content-Type":"application/json", ...CORS, ...extraHeaders }, body: JSON.stringify(data) };
}

function notFound(){ return json(404, { title:"Not Found" }); }

// --- SEQUENCES for document numbering ---

// --- CONFIG (in-memory) ---
let CFG = {
  numbering: {
    WZ: "WZ/{YYYY}/{####}",
    PZ: "PZ/{YYYY}/{####}",
    FVS: "FV/{YYYY}/{####}",
    FVP: "FVP/{YYYY}/{####}"
  },
  payments: {
    iban: "PL00 0000 0000 0000 0000 0000 0000",
    terms: "przelew 14 dni"
  }
};

let SEQ = { year: new Date().getFullYear(), wz:1, pz:1, fvs:1, fvp:1 };
function pad(n,w){ n = String(n); return n.length>=w ? n : ('0'.repeat(w-n.length)+n); }
function y(){ return (new Date()).getFullYear(); }
function nextNo(kind){
  if(SEQ.year !== y()){ SEQ.year = y(); SEQ.wz=1; SEQ.pz=1; SEQ.fvs=1; SEQ.fvp=1; }
  const map = { WZ:'wz', PZ:'pz', FVS:'fvs', FVP:'fvp' };
  const seqKey = map[kind] || 'wz';
  const n = SEQ[seqKey]++;
  const mask = (CFG.numbering && CFG.numbering[kind]) || `${kind}/{YYYY}/{####}`;
  return mask.replace('{YYYY}', String(SEQ.year)).replace('{####}', pad(n,4));
}
  if(SEQ.year !== y()){ SEQ.year = y(); SEQ.wz=1; SEQ.pz=1; SEQ.fvs=1; SEQ.fvp=1; }
  if(kind==='WZ') return `WZ/${SEQ.year}/${pad(SEQ.wz++,4)}`;
  if(kind==='PZ') return `PZ/${SEQ.year}/${pad(SEQ.pz++,4)}`;
  if(kind==='FVS') return `FV/${SEQ.year}/${pad(SEQ.fvs++,4)}`;
  if(kind==='FVP') return `FVP/${SEQ.year}/${pad(SEQ.fvp++,4)}`;
  return `${kind}/${SEQ.year}/${Date.now()%10000}`;
}

function problem(status, title, detail=""){ return { statusCode: status, headers:{ "Content-Type":"application/problem+json", ...CORS }, body: JSON.stringify({ title, status, detail }) }; }


function parseRoles(event, context){
  // Netlify Identity roles if available
  try{
    if(context && context.clientContext && context.clientContext.user){
      const u = context.clientContext.user;
      const roles = (u.app_metadata && u.app_metadata.roles) || (u.user_metadata && u.user_metadata.roles) || [];
      if(Array.isArray(roles) && roles.length) return roles;

    // Generic schemes for entities (single-step or multi-step)
    const applySimple = (arr, entKey) => {
      const roles = wfStepsFor(entKey);
      const g = guard(event, roles.length? roles : ["Admin"], context); if(g) return g;
      const i = findById(arr, id); if(i<0) return notFound();
      const before = arr[i];
      if(action==='approve'){
        // If multi-step configured (>1), progress with _wfStep
        if(roles.length > 1){
          const actor = parseRoles(event, context);
          const current = before._wfStep || 0;
          const needRole = roles[current] || roles[roles.length-1];
          if(!actor.includes(needRole) and not actor.includes('Admin')){ return problem(403, "Forbidden", "Wymagana rola: "+needRole); }
          const step = current + 1;
          const final = (step >= roles.length);
          const after = { ...before, _wfStep: step, status: final ? "Zatwierdzone" : `W akceptacji (${step}/${roles.length})`, approvedAt: new Date().toISOString() };
          arr[i] = after;
          logAudit(event, { entity: entKey, id, action:'approve', method:'POST', path, before, after, diff: diffObjects(before, after) });
          return json(200, after);
        }else{
          const after = { ...before, status:"Zatwierdzone", approvedAt: new Date().toISOString() };
          arr[i] = after;
          logAudit(event, { entity: entKey, id, action:'approve', method:'POST', path, before, after, diff: diffObjects(before, after) });
          return json(200, after);
        }
      }else{
        const body = JSON.parse(event.body||"{}"); if(!body.reason){ return problem(400,'Bad Request','Wymagane pole: reason'); }
        const after = { ...before, _wfStep:0, status:"Odrzucone", rejectReason: body.reason, rejectedAt: new Date().toISOString() };
        arr[i] = after;
        logAudit(event, { entity: entKey, id, action:'reject', method:'POST', path, before, after, diff: diffObjects(before, after) });
        return json(200, after);
      }
    };
    if(ent==='sales'){ return applySimple(DB.so, 'sales'); }
    if(ent==='mo'){ return applySimple(DB.mo, 'mo'); }
    if(ent==='invoiceSales'){ return applySimple(DB.invcSales, 'invoiceSales'); }
    if(ent==='invoicePurch'){ return applySimple(DB.invcPurch, 'invoicePurch'); }
    if(ent==='movement'){ return applySimple(DB.mov, 'movement'); }

    }
  }catch(e){}
  // Fallback to headers
  const xr = (event.headers && (event.headers['x-roles'] || event.headers['X-Roles'])) || "";
  const auth = (event.headers && (event.headers['authorization'] || event.headers['Authorization'])) || "";
  let roles = xr ? xr.split(',').map(s=>s.trim()).filter(Boolean) : [];
  if(roles.length === 0 && auth.includes('roles=')){
    const m = auth.match(/roles=([A-Za-z,]+)/);
    if(m) roles = m[1].split(',').map(s=>s.trim());
  }
  if(roles.length === 0) roles = ['Viewer'];
  return roles;
}
  const xr = (event.headers && (event.headers['x-roles'] || event.headers['X-Roles'])) || "";
  const auth = (event.headers && (event.headers['authorization'] || event.headers['Authorization'])) || "";
  // Expect X-Roles: "Role1,Role2"; if empty fallback to Viewer
  let roles = xr ? xr.split(',').map(s=>s.trim()).filter(Boolean) : [];
  if(roles.length === 0 && auth.includes('roles=')){
    const m = auth.match(/roles=([A-Za-z,]+)/);
    if(m) roles = m[1].split(',').map(s=>s.trim());
  }
  if(roles.length === 0) roles = ['Viewer'];
  return roles;
}
function hasRole(roles, allowed){ return roles.some(r => allowed.includes(r) || r === 'Admin'); }
function guard(event, allowed, context){
  const roles = parseRoles(event, context);
  if(!hasRole(roles, allowed)){
    return problem(403, "Forbidden", "Wymagana rola: " + allowed.join('|'));
  }
  return null;
}


// --- AUDIT LOG ---

function diffObjects(before, after){
  const d = {};
  if(!before || !after) return d;
  const keys = Array.from(new Set(Object.keys(before).concat(Object.keys(after))));
  keys.forEach(k=>{
    const a = before[k], b = after[k];
    if(JSON.stringify(a) !== JSON.stringify(b)){
      d[k] = { from:a, to:b };
    }
  });
  return d;
}

let AUDIT = []; // {ts, user, roles, method, path, entity, id, action, before, after}
function actor(event){
  const roles = parseRoles(event, context);
  const user = (event.headers && (event.headers['x-user'] || event.headers['X-User'])) || 'demo@local';
  return { user, roles };
}
function logAudit(event, payload){
  const { user, roles } = actor(event);
  AUDIT.push({ ts: new Date().toISOString(), user, roles, ...payload });
  if(AUDIT.length>1000) AUDIT.shift();
}

exports.handler = async (event, context) => {
  // Optional: enforce Netlify Identity (set env REQUIRE_AUTH=true)
  const requireAuth = process.env.REQUIRE_AUTH === 'true';
  if(requireAuth){
    const user = (context && context.clientContext && context.clientContext.user) || null;
    if(!user){
      return problem(401, "Unauthorized", "Brak tożsamości (Netlify Identity).");
    }
  }

  if(event.httpMethod === "OPTIONS"){
    return { statusCode: 204, headers: CORS, body: "" };
  }

  const path = (event.path || "").replace(/^\/api/, "") || "/";
  const method = event.httpMethod;

  // AUTH (mock)
  if(path === "/auth/login" && method === "POST"){
    const { username } = JSON.parse(event.body || "{}");
    const session = { token:"demo.jwt.token", user: username || "demo@local", roles: ["Viewer"] };
    return json(200, session);
  }
  if(path === "/auth/me" && method === "GET"){
    const session = { token:"demo.jwt.token", user:"demo@local", roles:["Viewer"] };
    return json(200, session);
  }

  // Helpers
  const list = (arr) => json(200, arr);
  const create = (arr, item, idPrefix) => {
    if(!item.id){
      const next = idPrefix + "-" + String(arr.length + 1).padStart(4, "0");
      item.id = next;
    }
    arr.push(item);
    return json(201, item, { "Location": `${event.path}/${encodeURIComponent(item.id)}` });
  };

  // SALES ORDERS
    if(path === "/sales/orders" && method === "GET"){
    const g = guard(event, ["Sales", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.so); }
    if(path === "/sales/orders" && method === "POST"){
    const before = null;
    const g = guard(event, ["Sales"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'SalesOrder', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.so, payload, "SO");
  }

  // PURCHASE ORDERS
    if(path === "/purchases/orders" && method === "GET"){
    const g = guard(event, ["Planner", "Warehouse", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.po); }
    if(path === "/purchases/orders" && method === "POST"){
    const before = null;
    const g = guard(event, ["Planner", "Warehouse"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'PurchaseOrder', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.po, payload, "PO");
  }

  // PRODUCTION MO
    if(path === "/production/mo" && method === "GET"){
    const g = guard(event, ["Production", "Planner", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.mo); }
    if(path === "/production/mo" && method === "POST"){
    const before = null;
    const g = guard(event, ["Production", "Planner"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'MO', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.mo, payload, "MO");
  }

  // INVENTORY
    if(path === "/inventory" && method === "GET"){
    const g = guard(event, ["Warehouse", "Planner", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.inv); }

  // MRP
    if(path === "/mrp/run" && method === "POST"){
    const g = guard(event, ["Planner"]); if(g, context); if(g) return g;

    // generate simple proposals for any sku with (onHand - reserved) < 20
    const shortages = DB.inv.filter(s => (s.qtyOnHand - s.qtyReserved) < 20);
    const proposals = shortages.map((s,i)=>({ type:"Zakup", refId:`PO-${9000+i}`, sku:s.sku, qty:100, due:new Date(Date.now()+3*86400000).toISOString().slice(0,10), source:"MRP" }));
    DB.mrp.push(...proposals);
    return json(200, proposals);
  }


  // DOCUMENTS: simple PDF for invoice by ID (sales or purchase)
  if(path.startsWith("/documents/invoice/") && method === "GET"){
    const g = guard(event, ["Finance","Viewer"], context); if(g) return g;
    const id = decodeURIComponent(path.split('/').pop());
    const inv = (DB.invcSales||[]).concat(DB.invcPurch||[]).find(x=>x.id===id);
    if(!inv) return notFound();
    const text = `Faktura: ${inv.id}\nKontrahent: ${inv.counterpart}\nData: ${inv.date}\nKwota: ${inv.amount} ${inv.currency}\nStatus: ${inv.status}`;
    
function simpleInvoicePdf(inv){
  // Build a multi-line PDF content with basic table layout (text-only)
  const lines = (inv.lines||[]).map(l => `${l.sku}  x${l.qty}  @${l.price}`).join('\\n');
  const title = `Faktura: ${inv.id}`;
  const header1 = `Kontrahent: ${inv.counterpart}`;
  const header2 = `Data: ${inv.date}   Waluta: ${inv.currency}`;
  const total = `Kwota: ${inv.amount||0}`;
  const docNo = inv.docNo ? `Nr: ${inv.docNo}` : '';
  const logo = (CFG.branding && CFG.branding.company) || 'ASSECO ERP';
  const iban = (CFG.payments&&CFG.payments.iban)||'PL00 0000 0000 0000 0000 0000 0000';
  const terms = (CFG.payments&&CFG.payments.terms)||'przelew 14 dni';
  const header3 = `Płatność: ${terms}   IBAN: ${iban}`;
  const tableHead = `SKU           Ilość     Cena      Netto`;
  const rows = (inv.lines||[]).map(l=>{
    const sku=(l.sku||'').padEnd(12).slice(0,12);
    const qty=String(l.qty||0).padStart(6);
    const price=String(l.price||0).padStart(9);
    const net=String(((l.qty||0)*(l.price||0)).toFixed(2)).padStart(9);
    return `${sku}   ${qty}   ${price}   ${net}`;
  }).join('\n');
  const iban = (CFG.payments&&CFG.payments.iban)||'PL00 0000 0000 0000 0000 0000 0000';
  const epc = epcPayload({ iban, amount: inv.amount||0, name: (CFG.branding&&CFG.branding.company)||'Firma', remittance: inv.id, currency: inv.currency||'PLN' });
  const contentText = `${logo}\\n${title}\\n${header1}\\n${header2}\\n\\nPozycje:\\n${lines}\\n\\n${total}\\nStatus: ${inv.status}`;
  const esc = s => s.replace(/\\/g,'\\\\').replace(/\\(/g,'\\(').replace(/\\)/g,'\\)');
  function streamFor(text, x, y){ return `BT /F1 12 Tf ${x} ${y} Td (${esc(text)}) Tj ET`; }
  const linesArr = contentText.split('\\n');
  let y = 800;
  let body = '';
  linesArr.forEach(line => { body += streamFor(line, 72, y) + '\\n'; y -= 16; });
  const header = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
`;
  const stream = `4 0 obj << /Length ${body.length} >> stream
${body}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000114 00000 n 
0000000000 00000 n 
0000000000 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
0
%%EOF`;
  const payload = header + stream;
  return Buffer.from(payload, 'utf8').toString('base64');
}

function simplePdf(text){
      const esc = s => s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
      const body = `BT /F1 12 Tf 72 800 Td (${esc(text)}) Tj ET`;
      const header = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
`;
      const stream = `4 0 obj << /Length ${body.length} >> stream
${body}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000114 00000 n 
0000000000 00000 n 
0000000000 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
0
%%EOF`;
      const payload = header + stream;
      return Buffer.from(payload, 'utf8').toString('base64');
    }
    const b64 = simpleInvoicePdf(inv);
    return { statusCode:200, headers:{ "Content-Type":"application/pdf", "Content-Disposition": `inline; filename=\"${id}.pdf\"`, ...CORS }, body:b64, isBase64Encoded:true };
  }



  // DOCUMENTS: EPC payload and SVG QR (simplified SVG grid; not error-correcting)
  if(path.startsWith("/documents/epc/") && method === "GET"){
    const g = guard(event, ["Finance","Viewer"], context); if(g) return g;
    const id = decodeURIComponent(path.split('/').pop());
    const inv = (DB.invcSales||[]).concat(DB.invcPurch||[]).find(x=>x.id===id);
    if(!inv) return notFound();
    const iban = (CFG.payments&&CFG.payments.iban)||'PL00 0000 0000 0000 0000 0000 0000';
    const payload = epcPayload({ iban, amount: inv.amount||0, name: (CFG.branding&&CFG.branding.company)||'Firma', remittance: inv.id, currency: inv.currency||'PLN' });
    if((event.queryStringParameters||{}).format === 'payload'){
      return { statusCode:200, headers:{ "Content-Type":"text/plain", ...CORS }, body: payload };
    }
    // Simple placeholder "QR": 21x21 grid filled by char codes (not a true QR)
    const size = 21, cell=4, pad=2;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(size*cell)+pad*2}" height="${(size*cell)+pad*2}" viewBox="0 0 ${(size*cell)+pad*2} ${(size*cell)+pad*2}"><rect width="100%" height="100%" fill="#fff"/>`;
    let code = 0;
    for(let y=0;y<size;y++){
      for(let x=0;x<size;x++){
        code = (code + payload.charCodeAt((x+y*size)%payload.length)) % 2;
        if(code){
          const px = pad + x*cell, py = pad + y*cell;
          svg += `<rect x="${px}" y="${py}" width="${cell}" height="${cell}" fill="#000"/>`;
        }
      }
    }
    svg += `</svg>`;
    return { statusCode:200, headers:{ "Content-Type":"image/svg+xml", ...CORS }, body: svg };
  }

  // DOCUMENTS: WZ/PZ by movement id
  if(path.startsWith("/documents/movement/") && method === "GET"){
    const g = guard(event, ["Warehouse","Viewer"], context); if(g) return g;
    const id = decodeURIComponent(path.split('/').pop());
    const mm = (DB.mov||[]).find(x=>x.id===id);
    if(!mm) return notFound();
    const txt = `Dokument: ${id}\nTyp: ${mm.type}\nSKU: ${mm.sku}\nIlość: ${mm.qty}\nData: ${mm.date||''}\nPowiązanie: ${mm.ref||''}`;
    const b64 = simplePdf(txt);
    return { statusCode:200, headers:{ "Content-Type":"application/pdf", "Content-Disposition": `inline; filename=\"${id}.pdf\"`, ...CORS }, body:b64, isBase64Encoded:true };
  }
  // DOCUMENTS: Production Order (MO) sheet
  if(path.startsWith("/documents/mo/") && method === "GET"){
    const g = guard(event, ["Production","Planner","Viewer"], context); if(g) return g;
    const id = decodeURIComponent(path.split('/').pop());
    const mo = (DB.mo||[]).find(x=>x.id===id);
    if(!mo) return notFound();
    const txt = `Zlecenie produkcyjne: ${mo.id}\nSKU: ${mo.sku}\nPlan: ${mo.planQty}\nWykonano: ${mo.doneQty}\nLinia: ${mo.line||''}\nTermin: ${mo.due||''}\nStatus: ${mo.status}`;
    const b64 = simplePdf(txt);
    return { statusCode:200, headers:{ "Content-Type":"application/pdf", "Content-Disposition": `inline; filename=\"${id}.pdf\"`, ...CORS }, body:b64, isBase64Encoded:true };
  }

  // QUALITY NCR
    if(path === "/quality/ncr" && method === "GET"){
    const g = guard(event, ["QA", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.ncr); }
    if(path === "/quality/ncr" && method === "POST"){
    const before = null;
    const g = guard(event, ["QA"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'NCR', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.ncr, payload, "NCR");
  }

  // MAINTENANCE WO
    if(path === "/maintenance/wo" && method === "GET"){
    const g = guard(event, ["Maintenance", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.wo); }
    if(path === "/maintenance/wo" && method === "POST"){
    const before = null;
    const g = guard(event, ["Maintenance"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'WO', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.wo, payload, "WO");
  }


  // FINANCE Invoices (split)
  if(path === "/finance/invoices/sales" && method === "GET"){ const g = guard(event, ["Finance","Viewer"]); if(g, context); if(g) return g; return list(DB.invcSales); }
  if(path === "/finance/invoices/sales" && method === "POST"){
    const before = null; const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const payload = JSON.parse(event.body||"{}"); logAudit(event, { entity: 'InvoiceSales', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    payload.docNo = payload.docNo || nextNo('FVS');
    return create(DB.invcSales, payload, "FVS"); }
  if(path.startsWith("/finance/invoices/sales/") && method === "PATCH"){ const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const id = path.split('/').pop(); const body = JSON.parse(event.body||"{}"); const beforeIdx = findById(DB.invcSales, id); const before = beforeIdx>=0 ? DB.invcSales[beforeIdx] : null;
    const u = updateItem(DB.invcSales, id, body); return u? json(200,u) : notFound(); }
  if(path.startsWith("/finance/invoices/sales/") && method === "DELETE"){ const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const id = path.split('/').pop(); const idx = findById(DB.invcSales, id); const before = idx>=0 ? DB.invcSales[idx] : null;
    const ok = deleteItem(DB.invcSales,id)? {statusCode:204, headers:CORS, body:\"\"} : notFound(); }

  if(path === "/finance/invoices/purchases" && method === "GET"){ const g = guard(event, ["Finance","Viewer"]); if(g, context); if(g) return g; return list(DB.invcPurch); }
  if(path === "/finance/invoices/purchases" && method === "POST"){
    const before = null; const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const payload = JSON.parse(event.body||"{}"); logAudit(event, { entity: 'InvoicePurch', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    payload.docNo = payload.docNo || nextNo('FVP');
    return create(DB.invcPurch, payload, "FVP"); }
  if(path.startsWith("/finance/invoices/purchases/") && method === "PATCH"){ const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const id = path.split('/').pop(); const body = JSON.parse(event.body||"{}"); const beforeIdx = findById(DB.invcPurch, id); const before = beforeIdx>=0 ? DB.invcPurch[beforeIdx] : null;
    const u = updateItem(DB.invcPurch, id, body); return u? json(200,u) : notFound(); }
  if(path.startsWith("/finance/invoices/purchases/") && method === "DELETE"){ const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const id = path.split('/').pop(); const idx = findById(DB.invcPurch, id); const before = idx>=0 ? DB.invcPurch[idx] : null;
    const ok = deleteItem(DB.invcPurch,id)? {statusCode:204, headers:CORS, body:\"\"} : notFound(); }

  // Backward-compat: combined
  if(path === "/finance/invoices" && method === "GET"){ const g = guard(event, ["Finance","Viewer"]); if(g, context); if(g) return g; return list([...(DB.invcSales||[]), ...(DB.invcPurch||[])]); }
  if(path === "/finance/invoices" && method === "POST"){ const g = guard(event, ["Finance"]); if(g, context); if(g) return g; const payload = JSON.parse(event.body||\"{}\"); logAudit(event, { entity: 'InvoiceSales', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.invcSales, payload, \"FVS\"); }

    if(path === "/finance/invoices" && method === "GET"){
    const g = guard(event, ["Finance", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.invc); }
    if(path === "/finance/invoices" && method === "POST"){
    const g = guard(event, ["Finance"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    return create(DB.invc, payload, "FV");
  }

  // HR Employees
    if(path === "/hr/employees" && method === "GET"){
    const g = guard(event, ["HR", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.emp); }
    if(path === "/hr/employees" && method === "POST"){
    const before = null;
    const g = guard(event, ["HR"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'Employee', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.emp, payload, "E");
  }

  // CRM Leads
    if(path === "/crm/leads" && method === "GET"){
    const g = guard(event, ["Sales", "Viewer"]); if(g, context); if(g) return g;
 return list(DB.leads); }
    if(path === "/crm/leads" && method === "POST"){
    const before = null;
    const g = guard(event, ["Sales"]); if(g, context); if(g) return g;

    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'Lead', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    return create(DB.leads, payload, "LD");
  }






function epcPayload({iban, amount, name, remittance, currency='PLN'}){
  // EPC QR payload (simplified merchant-presented information)
  // Format: "BCD\n001\n1\nSCT\n{BIC?}\n{Name}\n{IBAN}\n{Amount}\n{Remittance}"
  // We omit BIC; Amount format: "PLN123.45"
  const amt = `${currency}${Number(amount||0).toFixed(2)}`;
  const nm  = (name||'').slice(0,70);
  const rem = (remittance||'').slice(0,140);
  return `BCD\n001\n1\nSCT\n\n${nm}\n${iban}\n${amt}\n${rem}`;
}

// --- WORKFLOW SCHEMES (configurable) ---
let WF_SCHEMES = {
  sales: ["Sales","Admin"],
  purchases: ["Planner","Finance","Admin"],
  mo: ["Production","Planner","Admin"],
  invoiceSales: ["Finance","Admin"],
  invoicePurch: ["Finance","Admin"],
  movement: ["Warehouse","Admin"]
};
function wfStepsFor(ent){ return Array.isArray(WF_SCHEMES[ent]) ? WF_SCHEMES[ent] : []; }

const WF_PO_STEPS = ["Planner","Finance","Admin"];
function currentPoStep(item){ return item._wfStep || 0; }
function nextPoStep(item){ const s=currentPoStep(item); return (s < WF_PO_STEPS.length)? WF_PO_STEPS[s] : null; }

  // WORKFLOW approve/reject
  if(path.startsWith("/workflow/") && (method === "POST")){
    // /workflow/{entity}/{id}/approve or /reject
    const parts = path.split('/').filter(Boolean); // ['workflow', ent, id, action]
    const ent = parts[1], id = decodeURIComponent(parts[2]||""); const action = parts[3]||"";
    function upd(arr, roleAllowed){
      const g = guard(event, roleAllowed, context); if(g) return g;
      const i = findById(arr, id); if(i<0) return notFound();
      const before = arr[i];
      arr[i] = { ...arr[i], status: action==='approve'?'Zatwierdzone':'Odrzucone', approvedAt: new Date().toISOString() };
      logAudit(event, { entity: ent, id, action: action, method:'POST', path, before, after: arr[i], diff: diffObjects(before, arr[i]) });
      return json(200, arr[i]);
    }
    /*GENERIC_WF_APPLY*/
    if(ent==='purchases'){
      const g = guard(event, wfStepsFor('purchases'), context); if(g) return g;
      const id = decodeURIComponent(parts[2]||"");
      const i = findById(DB.po, id); if(i<0) return notFound();
      const before = DB.po[i];
      const requiredRole = nextPoStep(before);
      // Check actor has required role
      const roles = parseRoles(event, context);
      if(!roles.includes(requiredRole) && !roles.includes('Admin')){
        return problem(403, "Forbidden", "Wymagana rola: "+requiredRole);
      }
      if(action==='approve'){
        const step = (before._wfStep||0)+1;
        const final = step >= WF_PO_STEPS.length;
        const after = { ...before, _wfStep: step, status: final ? "Zatwierdzone" : `W akceptacji (${step}/${WF_PO_STEPS.length})`, approvedAt: new Date().toISOString() };
        DB.po[i] = after;
        logAudit(event, { entity:'purchases', id, action:'approve', method:'POST', path, before, after, diff: diffObjects(before, after) });
        return json(200, after);
      }else{
        const body = JSON.parse(event.body||"{}"); if(!body.reason){ return problem(400,'Bad Request','Wymagane pole: reason'); }
        const after = { ...before, _wfStep: 0, status: "Odrzucone", rejectReason: body.reason, rejectedAt: new Date().toISOString() };
        DB.po[i] = after;
        logAudit(event, { entity:'purchases', id, action:'reject', method:'POST', path, before, after, diff: diffObjects(before, after) });
        return json(200, after);
      }
    }
    /*GENERIC_WF_APPLY2*/
    /*GENERIC_WF_APPLY3*/
    /*GENERIC_WF_APPLY4*/
    /*GENERIC_WF_APPLY5*/
    return notFound();
  }


  // CONFIG endpoints (Admin)
  if(path === "/config/numbering" && method === "GET"){
    const g = guard(event, ["Admin","Viewer"], context); if(g) return g;
    return json(200, CFG.numbering || {});
  }
  if(path === "/config/numbering" && method === "POST"){
    const g = guard(event, ["Admin"], context); if(g) return g;
    const body = JSON.parse(event.body||"{}");
    CFG.numbering = { ...CFG.numbering, ...body };
    logAudit(event, { entity:'Config', id:'numbering', action:'update', method:'POST', path, before:null, after:CFG.numbering, diff: body });
    return json(200, CFG.numbering);
  }
  if(path === "/config/payments" && method === "GET"){
    const g = guard(event, ["Admin","Finance","Viewer"], context); if(g) return g;
    return json(200, CFG.payments || {});
  }
  if(path === "/config/payments" && method === "POST"){
    const g = guard(event, ["Admin","Finance"], context); if(g) return g;
    const body = JSON.parse(event.body||"{}");
    CFG.payments = { ...CFG.payments, ...body };
    logAudit(event, { entity:'Config', id:'payments', action:'update', method:'POST', path, before:null, after:CFG.payments, diff: body });
    return json(200, CFG.payments);
  }


  if(path === "/config/workflow" && method === "GET"){
    const g = guard(event, ["Admin","Viewer"], context); if(g) return g;
    return json(200, WF_SCHEMES);
  }
  if(path === "/config/workflow" && method === "POST"){
    const g = guard(event, ["Admin"], context); if(g) return g;
    const body = JSON.parse(event.body||"{}");
    WF_SCHEMES = { ...WF_SCHEMES, ...body };
    logAudit(event, { entity:'Config', id:'workflow', action:'update', method:'POST', path, before:null, after:WF_SCHEMES, diff: body });
    return json(200, WF_SCHEMES);
  }

  // INVENTORY MOVEMENTS
  if(path === "/inventory/movements" && method === "GET"){
    const g = guard(event, ["Warehouse","Planner","Viewer"]); if(g, context); if(g) return g;
    return list(DB.mov || []);
  }
  if(path === "/inventory/movements" && method === "POST"){
    const g = guard(event, ["Warehouse"]); if(g, context); if(g) return g;
    const payload = JSON.parse(event.body || "{}");
    logAudit(event, { entity: 'MO', id: (payload && payload.id)||undefined, action: 'create', method: 'POST', path, before, after: payload, diff: diffObjects(before, payload) });
    payload.docNo = payload.docNo || nextNo(payload.type==='WZ'?'WZ':'PZ');
    return create(DB.mov, payload, "MM");
  }


  // AUDIT log - Admin/Viewer
  if(path === "/audit" && method === "GET"){
    const g = guard(event, ["Admin","Viewer"]); if(g, context); if(g) return g;
    const data = AUDIT.slice(-500).reverse();
    if((event.queryStringParameters||{}).format === 'csv'){
      const headers = ["ts","user","roles","action","entity","id","method","path","changed"];
      const rows = data.map(a=>[a.ts, a.user, (a.roles||[]).join(';'), a.action, a.entity, a.id||"", a.method||"", a.path||"", Object.keys(a.diff||{}).join(';')]);
      const csv = [headers.join(','), *[r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',') for r in rows]].join('\n');
      return { statusCode:200, headers: { "Content-Type":"text/csv", ...CORS }, body: csv };
    }
    return json(200, data);
  }
    const g = guard(event, ["Admin","Viewer"]); if(g, context); if(g) return g;
    return json(200, AUDIT.slice(-500).reverse());
  }
  return notFound();

};
