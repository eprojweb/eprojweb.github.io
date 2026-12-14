/* Filtro de seleção múltipla no padrão do Projeta SC.
   Arquivo comum a todos os painéis: Paineis/_comum/assets/filtro_multi.js
   Uso:  const f = FiltroMulti(selectEl, {placeholder:'Selecione o Órgão', aoMudar: valores => {...}})
         {unico:true} = um valor so por vez (mesmo visual, com busca)
         {compat:true} = um valor so, e o <select> segue simples disparando 'change' (para paineis ainda nao ajustados)
         f.valores()  -> ['3','7']   (os value das <option> marcadas)
         f.definir(['3'])  f.limpar()  f.tirar('3')  f.recarregar() (depois de trocar as <option>)
   O <select> original fica escondido e guarda os valores (multiple), então formulários e leituras antigas continuam valendo. */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const todos=[];
function FiltroMulti(sel,op){
 if(sel.__fm){sel.__fm.trocarOpcoes(op);sel.__fm.recarregar();return sel.__fm} /* chamado de novo (ex.: dados recarregados): reaproveita */
 op=op||{};
 if(op.compat)op.unico=true; /* compat: o <select> continua simples e recebe o evento change de sempre (painel sem ajuste na logica) */
 else{sel.multiple=true;
 [...sel.options].forEach(o=>{if(!o.defaultSelected)o.selected=false})} /* um select simples marca a 1a opcao sozinho: aqui comeca sem nada */sel.hidden=true;sel.setAttribute('aria-hidden','true');sel.tabIndex=-1;
 const rot=sel.id&&document.querySelector(`label[for="${sel.id}"]`);
 const w=document.createElement('div');w.className='ms'+(op.unico?' unico':'');
 w.innerHTML=`<div class="ms-box"><input class="ms-in" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list"></div><button type="button" class="ms-lp" aria-label="Limpar este filtro" hidden>×</button><button type="button" class="ms-cv" aria-label="Abrir lista" tabindex="-1"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></button><ul class="ms-lista" role="listbox" aria-multiselectable="true" hidden></ul>`;
 sel.after(w);
 const box=w.querySelector('.ms-box'),inp=w.querySelector('.ms-in'),lp=w.querySelector('.ms-lp'),cv=w.querySelector('.ms-cv'),ul=w.querySelector('.ms-lista');
 const lid=(sel.id||'ms'+todos.length)+'-lista';ul.id=lid;inp.setAttribute('aria-controls',lid);
 if(rot){rot.htmlFor='';rot.addEventListener('click',()=>inp.focus());inp.setAttribute('aria-label',rot.textContent.trim())}
 const ph=op.placeholder||'Selecione';
 let OPS=[],at=0,vis=[];
 const ler=()=>{OPS=[...sel.options].filter(o=>o.value!=='').map(o=>({v:o.value,t:o.textContent,n:norm(o.textContent)}))};
 const valores=()=>[...sel.options].filter(o=>o.selected&&o.value!=='').map(o=>o.value);
 const avisa=()=>{sel.dispatchEvent(new Event(op.compat?'change':'ms-mudou',{bubbles:!!op.compat}));if(op.aoMudar)op.aoMudar(valores())};
 function etiquetas(){
  ler(); /* as <option> podem ter mudado desde a ultima vez (painel que preenche depois) */
  box.querySelectorAll('.ms-et').forEach(e=>e.remove());
  const vs=valores();
  vs.forEach(v=>{const o=OPS.find(x=>x.v===v);if(!o)return;const s=document.createElement('span');s.className='ms-et';
   s.innerHTML=`<span title="${esc(o.t)}">${esc(o.t)}</span><button type="button" aria-label="Tirar ${esc(o.t)}" data-v="${esc(v)}">×</button>`;box.insertBefore(s,inp)});
  inp.placeholder=vs.length?'':ph;lp.hidden=!vs.length;w.classList.toggle('on',vs.length>0)}
 function lista(){
  const q=norm(inp.value.trim()),vs=new Set(valores());
  vis=OPS.filter(o=>!vs.has(o.v)&&(!q||o.n.includes(q))).slice(0,300);
  if(at>=vis.length)at=Math.max(0,vis.length-1);
  ul.innerHTML=vis.length?vis.map((o,i)=>{let t=esc(o.t);if(q){const k=o.n.indexOf(q);if(k>=0)t=esc(o.t.slice(0,k))+'<mark>'+esc(o.t.slice(k,k+q.length))+'</mark>'+esc(o.t.slice(k+q.length))}
   return `<li role="option" id="${lid}-${i}" data-i="${i}" class="${i===at?'at':''}" aria-selected="false">${t}</li>`}).join(''):`<li class="vz">${OPS.length&&vs.size===OPS.length?'Todos já selecionados':'Nada encontrado'}</li>`;
  inp.setAttribute('aria-activedescendant',vis.length?`${lid}-${at}`:'')}
 const abre=()=>{if(!ul.hidden)return;ler();todos.forEach(t=>t!==api&&t.fecha());ul.hidden=false;w.classList.add('aberto');inp.setAttribute('aria-expanded','true');at=0;lista()};
 const fecha=()=>{ul.hidden=true;w.classList.remove('aberto');inp.setAttribute('aria-expanded','false');inp.value=''};
 function marca(v,on){if(op.compat){valorNativo(on?v:'');etiquetas();avisa();return}
  if(on&&op.unico)[...sel.options].forEach(x=>x.selected=false);const o=[...sel.options].find(x=>x.value===v);if(o)o.selected=on;etiquetas();avisa()}
 const VD=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
 const valorNativo=v=>VD.set.call(sel,v);
 if(op.compat)Object.defineProperty(sel,'value',{configurable:true,get(){return VD.get.call(sel)},set(v){VD.set.call(sel,v);etiquetas()}}); /* o painel muda o valor por codigo (limpar, clique no grafico): a caixa acompanha */
 function escolhe(i){const o=vis[i];if(!o)return;inp.value='';marca(o.v,true);if(op.unico){fecha();return}lista();inp.focus()}
 box.addEventListener('mousedown',e=>{if(e.target.closest('.ms-et button'))return;e.preventDefault();inp.focus();ul.hidden?abre():null});
 cv.addEventListener('mousedown',e=>{e.preventDefault();if(ul.hidden){inp.focus();abre()}else fecha()});
 box.addEventListener('click',e=>{const b=e.target.closest('.ms-et button');if(b){marca(b.dataset.v,false);if(!ul.hidden)lista()}});
 lp.addEventListener('click',()=>{if(op.compat)valorNativo('');else[...sel.options].forEach(o=>o.selected=false);etiquetas();avisa();if(!ul.hidden)lista()});
 ul.addEventListener('mousedown',e=>{e.preventDefault();const li=e.target.closest('li[data-i]');if(li)escolhe(+li.dataset.i)});
 ul.addEventListener('mousemove',e=>{const li=e.target.closest('li[data-i]');if(li&&+li.dataset.i!==at){at=+li.dataset.i;ul.querySelectorAll('li').forEach((x,i)=>x.classList.toggle('at',i===at))}});
 inp.addEventListener('focus',abre);
 inp.addEventListener('blur',()=>setTimeout(()=>{if(!w.contains(document.activeElement))fecha()},120));
 inp.addEventListener('input',()=>{abre();at=0;lista()});
 inp.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();abre();at=Math.min(at+1,vis.length-1);lista();ul.querySelector('.at')?.scrollIntoView({block:'nearest'})}
  else if(e.key==='ArrowUp'){e.preventDefault();at=Math.max(at-1,0);lista();ul.querySelector('.at')?.scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){if(!ul.hidden&&vis.length){e.preventDefault();escolhe(at)}}
  else if(e.key==='Escape'){if(!ul.hidden){e.stopPropagation();fecha()}}
  else if(e.key==='Backspace'&&!inp.value){const vs=valores();if(vs.length){marca(vs[vs.length-1],false);if(!ul.hidden)lista()}}});
 const api={el:sel,fecha,valores,trocarOpcoes(o){op=o||{}},
  definir(vs){const s=new Set(vs.map(String));if(op.compat){valorNativo(vs.length?String(vs[0]):'');etiquetas();return}[...sel.options].forEach(o=>o.selected=s.has(o.value));etiquetas()},
  limpar(){if(op.compat)valorNativo('');else[...sel.options].forEach(o=>o.selected=false);etiquetas()},
  tirar(v){marca(String(v),false)},
  recarregar(){ler();etiquetas();if(!ul.hidden)lista()}};
 ler();etiquetas();todos.push(api);sel.__fm=api;return api}
document.addEventListener('mousedown',e=>{todos.forEach(t=>{if(!t.el.nextElementSibling?.contains(e.target))t.fecha()})},true); /* captura: roda antes da lista ser redesenhada */
window.FiltroMulti=FiltroMulti;
})();
