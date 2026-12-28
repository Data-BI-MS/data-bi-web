'use strict';

const byId = id => document.getElementById(id);
const format = (n, decimal = 0) => n.toLocaleString('es-CO', {maximumFractionDigits: decimal});
const cash = n => (n < 0 ? '−' : '') + '$' + format(Math.abs(n));
const abr = n => Math.abs(n) >= 1000000 && n % 10000 === 0 ? (n < 0 ? '−' : '') + '$' + format(Math.abs(n) / 1e6, 2) + ' M' : cash(n);
const signed = n => (n > 0 ? '+' : '') + abr(n);
const pct = n => format(n * 100, 1) + ' %';
const wordCash = n => n % 1e6 === 0 && n >= 1e6 ? cash(n / 1e6) + (n === 1e6 ? ' millón' : ' millones') : cash(n);
const setText = (id, text) => { byId(id).textContent = text; };
const categories = ['Herramientas', 'Pinturas', 'Eléctricos'];
const seed = [
  [27,'Ferretería Norte',0,25000000,20600000],
  [24,'Casa Color',1,21000000,14000000],
  [21,'Red Caribe',2,15000000,10500000],
  [16,'Punto Obra',0,21000000,17400000],
  [10,'Acabados Mar',1,15000000,10000000],
  [5,'Luz del Sol',2,11000000,8500000]
].map(([day,name,group,sales,cost]) => ({day,name,group,sales,cost}));
const plan = [[40,12],[35,10],[25,8]];
const past = [
  [[23,24],[24,25],[32,29],[30,32],[37,36]],
  [[17,19],[21,22],[24,23],[22,26],[32,30]],
  [[14,15],[17,16],[18,19],[17,21],[23,24]]
];
const months = ['Ene','Feb','Mar','Abr','May','Jun'];
let rows = seed.slice();
let selection = -1;
let page = 0;
let reporting = false;
let edit = null;
const search = byId('search');
const batch = 6;
const accounting = (sales,cost) => ({ sales, cost, profit: sales - cost, margin: (sales-cost)/sales });
function summary(group) {
  const items = rows.filter(r => group === -1 || r.group === group);
  return accounting(items.reduce((n,r) => n+r.sales,0), items.reduce((n,r) => n+r.cost,0));
}
function target(group) {
  const [s,p] = plan.reduce(([s0,p0],[v,u],i) => group === -1 || group === i ? [s0+v,p0+u] : [s0,p0], [0,0]);
  return accounting(s*1e6,(s-p)*1e6);
}
function cell(row,value,header=false) {
  const item = document.createElement(header ? 'th' : 'td');
  if (header) item.scope = row.parentNode.tagName === 'THEAD' ? 'col' : 'row';
  item.textContent = value;
  row.append(item);
  return item;
}
function addLine(section, values, header=false) {
  const tr = section.insertRow();
  values.forEach((v, i) => cell(tr, v, header || !i));
  return tr;
}
function reportRow(section, label, entry) {
  const {sales, cost, profit, margin} = entry;
  const tr = addLine(section,[label,cash(sales),cash(cost),cash(profit),pct(margin)]);
  for (const [i,n] of [[1,sales],[3,profit]]) {
    const compact = Math.abs(n) >= 1e6 ? (n<0?'−':'')+'$'+format(Math.abs(n)/1e6,2)+' M' : cash(n);
    tr.cells[i].dataset.short = compact;
    tr.cells[i].setAttribute('aria-label',cash(n));
    tr.cells[i].title = cash(n);
  }
}
function showTable() {
  const head = byId('sale-headers');
  const data = byId('sale-data');
  const footer = byId('sale-total');
  head.replaceChildren();
  data.replaceChildren();
  footer.replaceChildren();
  setText('sheet-title',reporting ? 'Reporte por línea' : 'Ventas');
  byId('show-sales').setAttribute('aria-pressed', String(!reporting));
  byId('show-report').setAttribute('aria-pressed', String(reporting));
  addLine(head,reporting ? ['Línea','Venta','Costo','Utilidad','Margen'] : ['Fecha','Cliente','Línea','Venta','Costo','Editar'],true);
  const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const query = clean(search.value.trim());
  const list = reporting ? categories.map((name,i)=>({name,...summary(i)})) : rows;
  const filtered = list.filter(r => clean(reporting ? r.name : [r.name,categories[r.group],r.day + ' jun',r.sales,r.cost].join(' ')).includes(query));
  const num = filtered.length;
  const start = page * batch;
  const visible = filtered.slice(start,start+batch);
  for (const r of visible) {
    if (reporting) {
      reportRow(data,r.name,r);
    } else {
      const tr = addLine(data,[String(r.day).padStart(2,'0')+' jun', r.name, categories[r.group],cash(r.sales),cash(r.cost)]);
      for (const [index,detail] of [[1,categories[r.group]],[3,'Costo '+cash(r.cost)]]) {
        const sub = document.createElement('small');
        sub.textContent = detail;
        tr.cells[index].append(sub);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label','Editar venta de '+r.name);
      btn.innerHTML = '<img src="assets/pencil.svg" alt="">';
      btn.addEventListener('click',()=>showForm(r));
      cell(tr,'').append(btn);
    }
  }
  if (!num) {
    const item = cell(data.insertRow(),'Sin resultados para esta búsqueda.');
    item.colSpan = reporting ? 5 : 6;
    item.className = 'empty';
  } else if (reporting) {
    const t = accounting(filtered.reduce((a,r)=>a+r.sales,0),filtered.reduce((a,r)=>a+r.cost,0));
    reportRow(footer,'Total',t);
  }
  byId('prev').disabled = page === 0;
  byId('next').disabled = start + batch >= num;
  setText('records',num + (num === 1 ? ' registro' : ' registros'));
  setText('page', num ? (start+1)+'–'+(start+visible.length)+' de '+num : '0 de 0');
}
function switchView(report) {
  reporting = report;
  page = 0;
  search.value = '';
  showTable();
}
const sale = byId('sale-dialog');
const customer = byId('customer');
function showForm(r) {
  edit = r;
  byId('sale-form').reset();
  customer.setCustomValidity('');
  setText('sale-title',r ? 'Editar registro' : 'Crear registro');
  if (r) {
    customer.value = r.name;
    byId('category').selectedIndex = r.group;
    byId('amount').value = r.sales;
    byId('cost').value = r.cost;
  }
  sale.showModal();
  customer.focus();
  customer.select();
}
byId('new-sale').addEventListener('click',()=>showForm(null));
byId('cancel-sale').addEventListener('click',()=>sale.close());
customer.addEventListener('input',()=>customer.setCustomValidity(''));
byId('sale-form').addEventListener('submit',e=>{
  e.preventDefault();
  if (!customer.value.trim()) {
    customer.setCustomValidity('Escribe un nombre para el cliente.');
    customer.reportValidity();
    return;
  }
  const entry = {day:edit?.day || 30, name:customer.value.trim(), group:byId('category').selectedIndex, sales:Number(byId('amount').value), cost:Number(byId('cost').value)};
  if (edit) rows[rows.indexOf(edit)] = entry;
  else rows.unshift(entry);
  sale.close();
  selection = -1;
  switchView(false);
  if (edit) {
    page = Math.floor(rows.indexOf(entry) / batch);
    showTable();
  }
  updateAnalysis();
  setText('erp-note','Venta de '+cash(entry.sales)+(edit?' actualizada':' registrada')+' en la demo. Revisa la respuesta del asistente y el presupuesto.');
});
byId('show-sales').addEventListener('click',()=>switchView(false));
byId('show-report').addEventListener('click',()=>switchView(true));
byId('prev').addEventListener('click',()=>{ page--; showTable(); });
byId('next').addEventListener('click',()=>{ page++; showTable(); });
search.addEventListener('input',()=>{ page=0; showTable(); });
const prompts = byId('prompt-options');
function answer() {
  const general = summary(-1);
  const ranked = categories.map((name,i)=>({name,...summary(i)}));
  function leaders(field) {
    const value = Math.max(...ranked.map(r=>r[field]));
    return [ranked.filter(r=>r[field]===value).map(r=>r.name).join(' y '),value];
  }
  const [bySales,mostSales] = leaders('sales');
  const [byProfit,mostProfit] = leaders('profit');
  const [byMargin,mostMargin] = leaders('margin');
  const bestSeller = ranked.find(r=>r.sales===mostSales);
  const bestProfit = ranked.find(r=>r.profit===mostProfit);
  const tie = ranked.filter(r=>r.profit===mostProfit).length > 1 || ranked.filter(r=>r.sales===mostSales).length > 1;
  let title = 'La línea '+bySales+' lidera en ventas y utilidad bruta.';
  let comparison = 'De '+wordCash(mostSales)+' en ventas, quedan '+wordCash(mostProfit)+' después del costo de los productos.';
  if (tie) {
    title = 'Hay un empate entre líneas.';
    comparison = 'El primer lugar en ventas corresponde a '+bySales+' con '+wordCash(mostSales)+'. En utilidad bruta lidera '+byProfit+' con '+wordCash(mostProfit)+'.';
  } else if (bestSeller !== bestProfit) {
    title = 'La línea de '+byProfit.toLowerCase()+' deja '+wordCash(mostProfit-bestSeller.profit)+' más de utilidad bruta.';
    comparison = bySales+' lidera con '+wordCash(mostSales)+' en ventas y deja '+wordCash(bestSeller.profit)+'. '+byProfit+' vende '+wordCash(bestProfit.sales)+' y deja '+wordCash(mostProfit)+'.';
  }
  const answers = [
    [title,comparison],
    ['El mayor margen bruto corresponde a '+byMargin+'.', 'El margen es del '+pct(mostMargin)+'. En el conjunto de las tres líneas es del '+pct(general.margin)+'.'],
    ['En junio las ventas suman '+wordCash(general.sales)+'.', 'Hay '+rows.length+' ventas sin IVA. Al descontar '+wordCash(general.cost)+' de costo, la utilidad bruta es de '+wordCash(general.profit)+'.'],
    ['Divido la utilidad bruta entre las ventas sin IVA.','Según el criterio de este ejemplo, descuento de las ventas solo el costo del producto. En junio, '+wordCash(general.profit)+' sobre '+wordCash(general.sales)+' equivalen al '+pct(general.margin)+'.']
  ];
  setText('question',prompts.selectedOptions[0].dataset.question);
  setText('answer',answers[prompts.value][0]);
  setText('explain',answers[prompts.value][1]);
}
prompts.addEventListener('change',answer);

function series(group) {
  const history = Array.from({length:5},(_,i)=>past.reduce(([a,b],items,j)=>{
    if (group!==-1 && group!==j) return [a,b];
    return [a+items[i][0]*1e6,b+items[i][1]*1e6];
  },[0,0]));
  return [...history,[summary(group).sales,target(group).sales]];
}
// The same numbers drive the report, the example replies and the charts.
function plot(id,group) {
  const pairs = series(group);
  const cap = Math.ceil(Math.max(...pairs.flat()) / 15000000) * 15000000;
  const chart = byId(id);
  chart.replaceChildren();
  for (let i=0; i<=3; i++) {
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.style.bottom = (i/3*100)+'%';
    tick.textContent = '$'+format(cap*i/3e6,1)+' M';
    tick.setAttribute('aria-hidden','true');
    chart.append(tick);
  }
  pairs.forEach(([rev,goal],i)=>{
    const col = document.createElement('div');
    col.className = 'pair';
    col.tabIndex = 0;
    col.setAttribute('role','img');
    col.setAttribute('aria-label',months[i]+'. Ventas '+cash(rev)+'. Presupuesto '+cash(goal));
    col.innerHTML = '<i style="height:'+(100*rev/cap)+'%"></i><i style="height:'+(100*goal/cap)+'%"></i><span>'+months[i]+'</span><small>Ventas '+abr(rev)+'<br>Meta '+abr(goal)+'</small>';
    chart.append(col);
  });
}
function dashboard() {
  const now = summary(selection);
  const goal = target(selection);
  const kpis = byId('kpis');
  const matrix = byId('actuals');
  const bars = byId('breakdown');
  kpis.replaceChildren();
  matrix.replaceChildren();
  bars.replaceChildren();
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed',String(Number(b.dataset.filter)===selection)));
  for (const [key,label] of [['sales','Ventas'],['cost','Costo de ventas'],['profit','Utilidad bruta'],['margin','Margen bruto']]) {
    const diff = now[key]-goal[key];
    const kpi = document.createElement('div');
    const tone = (key==='cost' ? -diff : diff) < 0 ? 'below' : diff===0 ? 'equal' : 'above';
    const delta = key==='margin' ? (diff>0?'+':'')+format(diff*100,1)+' pp' : signed(diff);
    kpi.innerHTML = '<span>'+label+'</span><strong>'+(key==='margin'?pct(now[key]):abr(now[key]))+'</strong><small class="'+tone+'">'+delta+' vs. presupuesto</small>';
    kpis.append(kpi);
    if (key !== 'margin') {
      const r = addLine(matrix,[label,cash(goal[key]),cash(now[key]),signed(diff),pct(now[key]/goal[key])]);
      r.cells[3].className = tone;
      ['Meta','Real','Diferencia'].forEach((name,i)=>r.cells[i+1].dataset.label=name);
    }
  }
  plot('history',selection);
  const prof = categories.map((name,i)=>({name,profit:summary(i).profit,goal:target(i).profit}));
  const cap = Math.max(...prof.flatMap(r=>[Math.abs(r.profit),r.goal]))*1.05;
  prof.forEach(({name,profit,goal:g},i)=>{
    const line = document.createElement('button');
    line.type = 'button';
    line.className='compare-line';
    line.setAttribute('aria-pressed',String(i===selection));
    line.setAttribute('aria-label', name + '. Utilidad '+cash(profit)+'. Meta '+cash(g)+'. Filtrar por esta línea.');
    line.innerHTML = '<span>'+name+' <strong>'+abr(profit)+' <span>/ '+abr(g)+'</span></strong></span><i><em class="'+(profit<0?'loss':profit<g?'under':'')+'" style="width:'+Math.max(0,profit/cap*100)+'%"></em><b style="left:'+(g/cap*100)+'%"></b></i>';
    line.addEventListener('click',()=>{
      selection = i===selection ? -1 : i;
      dashboard();
      bars.children[i].focus({preventScroll:true});
    });
    bars.append(line);
  });
  const profDiff = now.profit-goal.profit;
  const saleDiff = now.sales-goal.sales;
  const costDiff = now.cost-goal.cost;
  const variance = (n, unit) => n===0 ? unit+' coincidió con el presupuesto.' : unit+' quedó '+wordCash(Math.abs(n))+(n>0?' por encima':' por debajo')+' de lo previsto.';
  const worst = prof.reduce((a,b)=>b.profit-b.goal<a.profit-a.goal?b:a);
  const detail = selection<0 && worst.profit<worst.goal ? ' El mayor faltante de utilidad está en '+worst.name+' ('+wordCash(worst.goal-worst.profit)+').' : '';
  const intro = selection<0 ? 'En junio, ' : 'En la línea de '+categories[selection].toLowerCase()+', ';
  const conclusion = profDiff===0 ? 'La utilidad bruta coincide con el presupuesto.' : 'La utilidad bruta quedó '+wordCash(Math.abs(profDiff))+(profDiff>0?' por encima':' por debajo')+' de la meta.';
  const revenue = !saleDiff ? 'las ventas alcanzaron justo la meta.' : 'vendiste '+wordCash(Math.abs(saleDiff))+(saleDiff>0?' más':' menos')+' de lo previsto.';
  setText('finding',intro+revenue+' '+variance(costDiff,'El costo de ventas')+' '+conclusion+detail);
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
  selection=Number(b.dataset.filter);
  dashboard();
}));
function updateAnalysis() {
  answer();
  dashboard();
}
const hint = byId('erp-note').textContent;
function reset() {
  selection = -1;
  rows = seed.slice();
  prompts.selectedIndex = 0;
  setText('erp-note',hint);
  switchView(false);
  updateAnalysis();
}
byId('reset').addEventListener('click',reset);
reset();

const nav = byId('nav');
const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('img').src = open ? 'assets/x.svg' : 'assets/menu.svg';
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function showCompatibility() {
  byId('compatibilidad').open = true;
}
byId('compat-link').addEventListener('click', showCompatibility);
if (location.hash === '#compatibilidad') showCompatibility();

const guide = byId('guide');
const task = byId('task');
const promptBox = byId('prompt');
const copyMessage = byId('copy-status');
function updatePrompt() {
  const description = task.value.trim() || task.placeholder;
  promptBox.value = 'Quiero mejorar este proceso en mi empresa. ' + description +
    '\n\nPropón un primer cambio de alcance pequeño y explica cómo sabremos si funcionó. Identifica datos, responsables, políticas, excepciones y decisiones que necesitan revisión humana. Considera que Data BI permite crear módulos y reportes en el ERP, documentar reglas en Knowledge y, si se necesita, sumar análisis en Power BI e integraciones con otras fuentes. Dime qué bastaría para empezar. Evita suponer que tienes acceso a mis sistemas. Pregunta por los datos que falten y distingue los supuestos de las reglas confirmadas. Presenta un procedimiento para que mi equipo lo valide antes de guardar o ejecutar cambios.';
  copyMessage.textContent = '';
}
byId('start-guide').addEventListener('click', () => {
  updatePrompt();
  guide.showModal();
  task.focus();
});
task.addEventListener('input', updatePrompt);
byId('copy-guide').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptBox.value);
    copyMessage.textContent = 'Consulta copiada. Pégala en tu asistente de IA.';
  } catch {
    promptBox.focus();
    promptBox.select();
    copyMessage.textContent = 'Seleccionamos la consulta para que la copies desde tu dispositivo.';
  }
});

const interest = byId('interest');
const mailStatus = byId('mail-status');
const contactForm = byId('contact-form');
const contactSubmit = byId('contact-submit');
const contactRetry = byId('contact-retry');
const contactEmail = byId('contact-email');
const contactPhone = byId('contact-phone');
const contactTerms = byId('contact-terms');
const contactPrivacy = byId('contact-privacy');
const previewContact = location.hostname.endsWith('.pages.dev');
const hasConsent = () => contactTerms.checked && contactPrivacy.checked;
let contactWidget;
let contactInitializing = false;
let contactReady = false;
let sendingContact = false;
const setContactStatus = (message, state = '') => {
  mailStatus.textContent = message;
  mailStatus.dataset.state = state;
  if (state !== 'verification-error') contactRetry.hidden = true;
};
document.querySelectorAll('[data-plan]').forEach(link => link.addEventListener('click', () => {
  interest.value = link.dataset.plan;
}));
function validateChannel() {
  contactEmail.setCustomValidity(!contactEmail.value.trim() && !contactPhone.value.trim()
    ? 'Indique un correo electrónico o un teléfono de contacto.' : '');
}
contactEmail.addEventListener('input', validateChannel);
contactPhone.addEventListener('input', validateChannel);
function readyToSend() {
  if (!contactReady || sendingContact || !hasConsent()) return;
  contactSubmit.disabled = true;
  if (!byId('contact-name').value.trim()) return setContactStatus('Indique su nombre.');
  if (!contactEmail.value.trim() && !contactPhone.value.trim()) return setContactStatus('Indique su correo o teléfono.');
  if (contactEmail.value && (!contactEmail.validity.valid || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(contactEmail.value))) return setContactStatus('Revise su correo electrónico.');
  if (contactPhone.value.trim() && (contactPhone.value.replace(/\D/g,'').length < 7 || !/^[+\d\s().-]+$/.test(contactPhone.value)))
    return setContactStatus('Revise su teléfono. Incluya al menos 7 dígitos.');
  contactSubmit.disabled = false;
  setContactStatus(previewContact ? 'Vista previa: use datos ficticios. No se enviará información.' : 'Verificación completada. Ya puede enviar su solicitud.', 'ready');
}
for (const field of [byId('contact-name'), contactEmail, contactPhone]) field.addEventListener('input', readyToSend);
function syncContact() {
  if (sendingContact) return;
  if (!hasConsent()) {
    contactReady = false;
    contactSubmit.disabled = true;
    if (contactWidget !== undefined && window.turnstile) {
      window.turnstile.remove(contactWidget);
      contactWidget = undefined;
    }
    setContactStatus(contactTerms.checked ? 'Falta autorizar el tratamiento de sus datos.'
      : contactPrivacy.checked ? 'Falta aceptar los términos y condiciones.'
      : 'Marque las dos casillas para iniciar la verificación de seguridad.');
    return;
  }
  setContactStatus('Verificando seguridad…', 'loading');
  if (previewContact) {
    contactReady = true;
    readyToSend();
    return;
  }
  if (contactWidget !== undefined || contactInitializing) return;
  initContact();
}
contactTerms.addEventListener('change', syncContact);
contactPrivacy.addEventListener('change', syncContact);
contactRetry.addEventListener('click', () => {
  if (!hasConsent() || sendingContact || contactInitializing) return;
  contactRetry.hidden = true;
  contactReady = false;
  contactSubmit.disabled = true;
  if (contactWidget !== undefined && window.turnstile) window.turnstile.remove(contactWidget);
  contactWidget = undefined;
  syncContact();
});
function verificationProblem(message) {
  if (!hasConsent() || sendingContact) return;
  contactReady = false; contactSubmit.disabled = true;
  setContactStatus(message, 'verification-error');
  contactRetry.hidden = !hasConsent();
}
async function initContact() {
  contactInitializing = true;
  try {
    const response = await fetch('/api/contact', { cache: 'no-store', signal: AbortSignal.timeout?.(15000) });
    const config = await response.json();
    if (!response.ok || !config.siteKey) throw Error('not configured');
    if (!hasConsent()) return;
    if (!window.turnstile) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        const timer = setTimeout(() => { script.remove(); reject(Error('timeout')); }, 15000);
        script.onload = () => { clearTimeout(timer); resolve(); };
        script.onerror = () => { clearTimeout(timer); script.remove(); reject(Error('load')); };
        document.head.append(script);
      });
    }
    if (!hasConsent()) return;
    contactWidget = window.turnstile.render('#contact-verification', {
      sitekey: config.siteKey, theme: 'auto', action: 'contact', appearance: 'interaction-only',
      callback: () => { contactReady = hasConsent(); readyToSend(); },
      'before-interactive-callback': () => {
        if (hasConsent()) setContactStatus('Complete la verificación de Cloudflare que aparece a continuación.', 'challenge');
      },
      'timeout-callback': () => verificationProblem('Se agotó el tiempo. Reintente la verificación.'),
      'expired-callback': () => verificationProblem('La verificación de seguridad venció. Reintente sin perder los datos del formulario.'),
      'error-callback': () => verificationProblem('No fue posible verificar la conexión. Puede reintentar o escribirnos directamente; sus datos siguen en el formulario.')
    });
  } catch {
    verificationProblem('No pudimos iniciar la verificación. Reintente o escriba a malcom@data-bi.app.');
  } finally {
    contactInitializing = false;
  }
}
contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  validateChannel();
  if (!contactForm.reportValidity() || !hasConsent() || !contactReady || sendingContact) return;
  readyToSend();
  if (contactSubmit.disabled) return;
  if (previewContact) {
    contactForm.reset(); syncContact();
    setContactStatus('Prueba completada. No se enviaron ni guardaron datos.', 'success');
    return;
  }
  sendingContact = true;
  contactTerms.disabled = contactPrivacy.disabled = true;
  contactSubmit.disabled = true;
  contactForm.setAttribute('aria-busy', 'true');
  const fields = new FormData(contactForm);
  const data = Object.fromEntries(fields);
  data.termsAccepted = contactTerms.checked;
  data.privacyAccepted = contactPrivacy.checked;
  data.token = window.turnstile.getResponse(contactWidget);
  delete data['cf-turnstile-response'];
  setContactStatus('Enviando su solicitud…', 'loading');
  try {
    const response = await fetch('/api/contact', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      setContactStatus(result.message || 'No fue posible enviar su solicitud. Intente nuevamente.', 'error');
      return;
    }
    contactForm.reset();
    contactEmail.setCustomValidity('');
    setContactStatus('Solicitud enviada correctamente. Gracias por contactarnos; nuestro equipo se comunicará con usted.', 'success');
  } catch {
    setContactStatus('No pudimos confirmar el envío. Conserve sus datos e intente de nuevo o escríbanos directamente.', 'error');
  } finally {
    sendingContact = false;
    contactTerms.disabled = contactPrivacy.disabled = false;
    contactReady = false;
    contactSubmit.disabled = true;
    contactForm.removeAttribute('aria-busy');
    if (contactWidget !== undefined && window.turnstile) {
      window.turnstile.remove(contactWidget);
      contactWidget = undefined;
    }
    if (hasConsent()) { contactRetry.hidden = false; mailStatus.textContent += ' Reintente la verificación para volver a enviar.'; }
  }
});
syncContact();