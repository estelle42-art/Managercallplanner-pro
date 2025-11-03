
// app.js - minimal functionality for units, wishes, basic calc and localStorage persistence
const $ = sel => document.querySelector(sel);

let state = { role: null, userCode: null, units: {}, wishes: [], imports: [] };

function save(){ localStorage.setItem('cp_state_v1', JSON.stringify(state)); }
function load(){ const s = localStorage.getItem('cp_state_v1'); if(s) state = JSON.parse(s); }

load();
renderNav();
setupEvents();
refreshAll();

function renderNav(){
  document.querySelectorAll('[data-view]').forEach(el=>{
    el.addEventListener('click', e=>{
      e.preventDefault();
      showView(el.getAttribute('data-view'));
    });
  });
  showView('admin');
}

function showView(name){
  document.querySelectorAll('.view').forEach(v=>v.style.display='none');
  const el = document.getElementById(name);
  if(el) el.style.display='block';
}

$('#btnEnter').addEventListener('click', ()=>{
  const code = $('#codeInput').value && $('#codeInput').value.trim();
  if(!code) return alert('Saisir un code');
  if(window.APP_CODES && code === APP_CODES.ownerCode){
    state.role='owner'; state.userCode=code; $('#msgAccess').style.display='block'; $('#msgAccess').textContent='Accès owner confirmé.'; $('#connectedAs').textContent='Connecté : owner';
  } else if(window.APP_CODES && APP_CODES.managerCodes.includes(code)){
    state.role='manager'; state.userCode=code; $('#msgAccess').style.display='block'; $('#msgAccess').textContent='Accès manager confirmé.'; $('#connectedAs').textContent='Connecté : manager';
  } else {
    alert('Code incorrect'); return;
  }
  save(); refreshAll(); showView('units');
});

$('#btnDisconnect').addEventListener('click', ()=>{
  state.role=null; state.userCode=null; $('#connectedAs').textContent=''; $('#msgAccess').style.display='none'; save(); showView('admin');
});

$('#btnCreateUnit').addEventListener('click', ()=>{
  const name = $('#unitName').value.trim();
  const list = $('#unitCollabs').value.trim();
  if(!name) return alert('Nom d\'unité requis');
  const collabs = list ? list.split(',').map(s=>s.trim()).filter(Boolean) : [];
  state.units[name]=Array.from(new Set([...(state.units[name]||[]), ...collabs]));
  save(); renderUnits(); refreshAll();
});

function renderUnits(){
  const ul = $('#unitList'); ul.innerHTML='';
  Object.keys(state.units).forEach(u=>{
    const li = document.createElement('li'); li.className='list-group-item';
    li.innerHTML = `<a href="#" class="unit-link">${u}</a> <button class="btn btn-sm btn-outline-danger float-end btnDelUnit">Supprimer</button>`;
    ul.appendChild(li);
    li.querySelector('.unit-link').addEventListener('click', (e)=>{
      e.preventDefault(); populateUnitSelect(u);
    });
    li.querySelector('.btnDelUnit').addEventListener('click', ()=>{
      if(confirm('Supprimer l\'unité '+u+' ?')) { delete state.units[u]; save(); renderUnits(); refreshAll(); }
    });
  });
  populateUnitSelect(Object.keys(state.units)[0]);
  const s = $('#selectUnitForCollab'); s.innerHTML=''; Object.keys(state.units).forEach(u=>{ const o=document.createElement('option'); o.value=u; o.textContent=u; s.appendChild(o); });
  const s2 = $('#w_unit'); s2.innerHTML=''; Object.keys(state.units).forEach(u=>{ const o=document.createElement('option'); o.value=u; o.textContent=u; s2.appendChild(o); });
  const s3 = $('#calcUnit'); s3.innerHTML=''; Object.keys(state.units).forEach(u=>{ const o=document.createElement('option'); o.value=u; o.textContent=u; s3.appendChild(o); });
}

function populateUnitSelect(unit){
  const sel = $('#selectUnitForCollab'); if(unit) sel.value=unit;
  renderCollabsForUnit(sel.value);
  const wc = $('#w_collab'); wc.innerHTML=''; (state.units[sel.value]||[]).forEach(c=>{ const o=document.createElement('option'); o.value=c; o.textContent=c; wc.appendChild(o); });
}

$('#btnAddCollab').addEventListener('click', ()=>{
  const unit = $('#selectUnitForCollab').value; const name = $('#addCollabName').value.trim();
  if(!unit || !name) return;
  state.units[unit] = state.units[unit] || [];
  if(!state.units[unit].includes(name)) state.units[unit].push(name);
  save(); renderCollabsForUnit(unit); populateUnitSelect(unit); refreshAll();
});

function renderCollabsForUnit(unit){
  const list = $('#collabList'); list.innerHTML='';
  (state.units[unit]||[]).forEach(c=>{
    const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML=`<span>${c}</span><span><button class="btn btn-sm btn-outline-danger btnDelCollab">Supprimer</button> <button class="btn btn-sm btn-outline-primary btnTransfer">Transférer</button></span>`;
    list.appendChild(li);
    li.querySelector('.btnDelCollab').addEventListener('click', ()=>{
      state.units[unit]=state.units[unit].filter(x=>x!==c); save(); renderCollabsForUnit(unit); refreshAll();
    });
    li.querySelector('.btnTransfer').addEventListener('click', ()=>{
      const to = prompt('Nom de l\'unité cible pour transférer '+c);
      if(to && state.units[to] && !state.units[to].includes(c)){ state.units[to].push(c); state.units[unit]=state.units[unit].filter(x=>x!==c); save(); renderUnits(); refreshAll(); }
    });
  });
}

$('#btnAddWish').addEventListener('click', ()=>{
  const unit = $('#w_unit').value; const collab = $('#w_collab').value; const type = $('#w_type').value;
  const slots = $('#w_slot').value.trim(); const days = $('#w_days').value.trim().toUpperCase();
  if(!unit || !collab || !slots) return alert('Remplir unité / collaborateur / slots');
  state.wishes.push({unit,collab,type,slots,days});
  save(); renderWishes(); refreshAll();
});
$('#btnClearAgentWishes').addEventListener('click', ()=>{
  const collab = $('#w_collab').value; state.wishes = state.wishes.filter(w=>w.collab!==collab); save(); renderWishes();
});
$('#btnClearAllWishes').addEventListener('click', ()=>{ if(confirm('Vider tous les souhaits ?')){ state.wishes=[]; save(); renderWishes(); }});

function renderWishes(){
  const ul = $('#wishesList'); ul.innerHTML='';
  state.wishes.forEach((w,i)=>{
    const li = document.createElement('li'); li.className='list-group-item d-flex justify-content-between';
    li.innerHTML = `<div>${w.type} | ${w.collab} | ${w.slots} | ${w.days}</div><div><button class="btn btn-sm btn-outline-secondary btnDelWish">Supprimer</button></div>`;
    ul.appendChild(li);
    li.querySelector('.btnDelWish').addEventListener('click', ()=>{ state.wishes.splice(i,1); save(); renderWishes(); });
  });
}

$('#btnImport').addEventListener('click', ()=>{
  const f = $('#fileInput').files[0];
  if(!f) return alert('Choisir un CSV');
  const reader = new FileReader();
  reader.onload = e=>{
    const text = e.target.result;
    const rows = text.split('\n').map(r=>r.trim()).filter(Boolean);
    const parsed = rows.map(r=>{
      const cols = r.split(',');
      return {date: cols[0], collab: cols[1], slot: cols[2], canal: cols[3], statut: cols[4]};
    });
    state.imports = parsed; save(); $('#importMsg').textContent = `${parsed.length} lignes importées.`; refreshAll();
  };
  reader.readAsText(f);
});

$('#btnCalc').addEventListener('click', ()=>{
  const date = $('#calcDate').value; const unit = $('#calcUnit').value;
  if(!date || !unit) return alert('Choisir date et unité');
  const collabs = state.units[unit] || [];
  const slots = ['T1','T2','T3','T4','T5'];
  const tbody = $('#assignTable tbody'); tbody.innerHTML='';
  const assignments = [];
  let idx=0;
  for(const s of slots){
    if(collabs.length===0) { assignments.push({date,collab:'',slot:s,canal:'TEL'}); continue;}
    const c = collabs[idx % collabs.length];
    assignments.push({date,collab:c,slot:s,canal:'TEL'});
    idx++;
  }
  const alerts = [];
  if(assignments.filter(a=>a.collab).length < 3) alerts.push('Sous-couverture détectée');
  assignments.forEach(a=>{
    const tr = document.createElement('tr'); tr.innerHTML = `<td>${a.date}</td><td>${a.collab}</td><td>${a.slot}</td><td>${a.canal}</td>`;
    tbody.appendChild(tr);
  });
  $('#alerts').textContent = alerts.length ? alerts.join('; ') : 'Aucune alerte';
  state.lastAssignments = assignments; save();
});

$('#btnExport').addEventListener('click', ()=>{
  const rows = (state.lastAssignments||[]).map(a=>[a.date,a.collab,a.slot,a.canal].join(',')).join('\n');
  const blob = new Blob([rows], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='planning_export.csv'; a.click(); URL.revokeObjectURL(url);
});

function refreshAll(){
  renderUnits(); renderWishes();
  const wunit = $('#w_unit'); wunit.innerHTML=''; Object.keys(state.units).forEach(u=>{ const o=document.createElement('option'); o.value=u; o.textContent=u; wunit.appendChild(o); });
  const wcollab = $('#w_collab'); wcollab.innerHTML=''; const firstUnit = Object.keys(state.units)[0]; (state.units[firstUnit]||[]).forEach(c=>{ const o=document.createElement('option'); o.value=c; o.textContent=c; wcollab.appendChild(o); });
  const s = $('#selectUnitForCollab'); if(s.options.length>0) s.value = s.value || s.options[0].value;
  const su = $('#calcUnit'); su.innerHTML=''; Object.keys(state.units).forEach(u=>{ const o=document.createElement('option'); o.value=u; o.textContent=u; su.appendChild(o); });
}
