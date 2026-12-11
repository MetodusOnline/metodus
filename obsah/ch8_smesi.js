'use strict';
const MIX_VIEWS = [
 {name:'Roztok',example:'Sůl rozpuštěná ve vodě',phase:'Rozpuštěná látka je rozptýlená na úrovni iontů nebo molekul.',note:'Částice rozpuštěné soli projdou běžným papírovým filtrem spolu s vodou. Rozpuštění neznamená, že sůl zmizela.',kind:'solution'},
 {name:'Suspenze',example:'Písek ve vodě',phase:'Nerozpuštěné pevné částice v kapalině.',note:'Písek může klesat ke dnu a zachytí se na vhodném filtru. Velmi jemné částice se usazují pomalu.',kind:'suspension'},
 {name:'Emulze',example:'Olej ve vodě po protřepání',phase:'Kapičky jedné kapaliny v jiné, s níž se nemísí.',note:'Olejové kapičky se bez stabilizátoru postupně spojují. Olej a voda vytvoří dvě vrstvy; olej je díky menší hustotě nahoře.',kind:'emulsion'},
 {name:'Pěna',example:'Mýdlová pěna',phase:'Bubliny plynu oddělené tenkými vrstvami kapaliny.',note:'Plyn není rozpuštěný: tvoří samostatné bubliny. Pěna se časem může rozpadat.',kind:'foam'},
 {name:'Dým',example:'Pevné saze rozptýlené ve vzduchu',phase:'Drobné pevné částice v plynu.',note:'Dým patří mezi aerosoly. Skutečný kouř může obsahovat také kapalné kapičky a další plyny.',kind:'smoke'},
 {name:'Mlha',example:'Vodní kapičky ve vzduchu',phase:'Drobné kapalné kapičky v plynu.',note:'Mlha není vodní pára. Vodní pára je plyn a není viditelná; mlhu tvoří kapalná voda.',kind:'fog'}
];
let mixIndex=0, mixPaused=false, labStage=0;
function mixtureSvg(kind, settled=false) {
 /* Zvětšený model směsi v kádince (kresby.js). U dýmu a mlhy je prostředím plyn, kádinka je bez kapaliny. */
 const K=Kresby, gas=['smoke','fog'].includes(kind);
 const k=K.kadinka({x:34,y:26,w:292,h:228,hladina:gas?0:.9,ryska:false,vylevka:false}), v=k.vnitrek;
 const sirka=v.x2-v.x1-24, y0=gas?48:v.y1+18, vyska=(gas?v.y2-56:v.y2-22)-y0;
 let dots='';
 for(let i=0;i<30;i++) {
  const x=v.x1+12+(i*67%sirka), y=y0+(i*43%vyska);
  if(kind==='solution') dots+=`<g class="particle">${K.koule(x,y,6.5,i%2?'var(--kr-zluta)':'var(--kr-zelena)')}<text x="${x}" y="${y+3.6}" style="font-size:10px;font-weight:700;fill:#1c232c">${i%2?'+':'−'}</text></g>`;
  else if(kind==='suspension') dots+=settled?K.zrnko(x,v.y2-3-(i%3)*7,11):`<g class="particle">${K.zrnko(x,y,11)}</g>`;
  else if(kind==='smoke') dots+=`<g class="particle">${K.zrnko(x,y,6,'var(--kr-kov-tmavy)')}</g>`;
  else if(kind==='emulsion') dots+=settled?'':K.koule(x,y,6+i%7,'var(--kr-zluta)','class="particle" opacity=".88"');
  else if(kind==='foam') {if(i<18)dots+=K.bublina(v.x1+26+(i%6)*((v.x2-v.x1-52)/5),v.y1+36+Math.floor(i/6)*62,23,'class="particle"');}
  else dots+=K.koule(x,y,5.5,'var(--kr-voda)','class="particle"');
 }
 const olej=kind==='emulsion'&&settled?`<rect x="${v.x1-3}" y="${v.y1}" width="${v.x2-v.x1+6}" height="62" fill="var(--kr-zluta)" fill-opacity=".72"/><path d="M${v.x1-3} ${v.y1+62}H${v.x2+3}" stroke="var(--kr-zluta)" stroke-width="1.5"/>`:'';
 return `<svg class="lab-scene ${mixPaused?'paused':''}" viewBox="0 0 360 290" role="img" aria-label="${MIX_VIEWS.find(v=>v.kind===kind)?.phase||'Model směsi'}${settled?' Po odstátí.':''}">${k.zad}${olej}${dots}${k.pred}<text x="180" y="282">${gas?'plyn jako prostředí':'kapalina jako prostředí'}</text></svg>`;
}
function casticeZaklad() {
 const v=MIX_VIEWS[mixIndex];
 $('plocha').innerHTML=`<div class="lab-controls" aria-label="Druhy směsí">${MIX_VIEWS.map((x,i)=>`<button data-mix="${i}" aria-pressed="${i===mixIndex}">${x.name}</button>`).join('')}</div><div class="lab-grid"><div id="mixDrawing">${mixtureSvg(v.kind)}</div><section class="lab-panel"><h2>${v.name}: ${v.example}</h2><p>${v.phase}</p><p>${v.note}</p><div class="lab-controls"><button id="mixPause">${mixPaused?'Spustit pohyb':'Pozastavit pohyb'}</button>${['suspension','emulsion'].includes(v.kind)?'<button id="mixSettle">Nechat odstát</button><button id="mixShake">Znovu promíchat</button>':''}</div><p id="mixStatus" role="status"></p></section></div><p class="vysvetlivka">Zvětšené schéma, nikoli skutečný pohled mikroskopem. Velikosti a počty nejsou v měřítku. Barvy rozlišují složky; rozpuštěná sůl vodu nebarví.</p>`;
 document.querySelectorAll('[data-mix]').forEach(b=>b.addEventListener('click',()=>{mixIndex=+b.dataset.mix;castice();}));
 $('mixPause').setAttribute('aria-pressed',String(mixPaused));
 $('mixPause').addEventListener('click',()=>{mixPaused=!mixPaused;document.querySelector('.lab-scene').classList.toggle('paused',mixPaused);$('mixPause').textContent=mixPaused?'Spustit pohyb':'Pozastavit pohyb';$('mixPause').setAttribute('aria-pressed',String(mixPaused));});
 if($('mixSettle')) {
 $('mixSettle').addEventListener('click',()=>{$('mixDrawing').innerHTML=mixtureSvg(v.kind,true);$('mixStatus').textContent=v.kind==='suspension'?'Písek je u dna. Voda nad ním je čirší, není tím ale automaticky pitná.':'Nahoře je olej, dole voda. Samotným mícháním nevznikl roztok.';});
 $('mixShake').addEventListener('click',()=>{$('mixDrawing').innerHTML=mixtureSvg(v.kind);$('mixStatus').textContent='Složky jsou znovu rozptýlené.';});
 }
}
const LAB_STEPS=['Suchá směs','Rozpuštění soli','Filtrace','Získaná sůl'];
function labDrawing() {
 const titles=['Písek + sůl','Písek + solný roztok','Na filtru: písek','Po odpaření: sůl'];
 const K=Kresby, sul=(x,y,r,extra)=>K.koule(x,y,r,'var(--kr-zluta)',extra||'');
 let parts='';
 if(labStage===2) {
  const n=K.nalevka({cx:180,y:30,w:230,h:112,stopka:26,plneni:.25}), k=K.kadinka({x:104,y:176,w:152,h:76,hladina:.5,ryska:false});
  let pisek='';
  for(let r=0;r<3;r++){const yy=n.vnitrek.hrot-16-r*10,hw=99*(n.vnitrek.hrot-yy)/96-7,pocet=Math.max(1,Math.floor(2*hw/11));for(let j=0;j<pocet;j++)pisek+=K.zrnko(180-hw+(j+.5)*2*hw/pocet,yy+(j%2)*2,10);}
  let soli='';for(let i=0;i<9;i++)soli+=sul(k.vnitrek.x1+10+i*29%(k.vnitrek.x2-k.vnitrek.x1-20),k.vnitrek.y1+8+i*13%24,2.6,'class="particle"');
  parts=n.zad+pisek+n.pred+k.zad+soli+`<path d="M180 ${n.vnitrek.vytok-3}V${k.vnitrek.y1}" stroke="var(--kr-voda)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="7 7"/>`+k.pred+'<text x="180" y="280">Filtrát: voda s rozpuštěnou solí</text>';
 } else if(labStage===3) {
  const m=K.miska({cx:180,y:128,w:268,h:92,hladina:0});let soli='';
  for(let i=0;i<16;i++){const x=120+i*8;soli+=K.krystal(x,206-Math.pow((x-180)/62,2)*10-(i%3)*5,4.5+i%3,'var(--kr-zluta)');}
  parts=m.zad+soli+m.pred+'<text x="180" y="279">Voda odešla do okolí jako pára.</text>';
 } else {
  const k=K.kadinka({x:48,y:34,w:264,h:214,hladina:labStage===1?.72:0,ryska:false}), v=k.vnitrek;
  let obsah='';
  for(let i=0;i<32;i++) {
   const salt=i%2===0, dissolved=salt&&labStage===1;
   const x=v.x1+10+i*53%(v.x2-v.x1-20), y=dissolved?v.y1+16+i*37%(v.y2-v.y1-52):v.y2-4-i%4*7;
   obsah+=salt?sul(x,y,dissolved?3.2:5,dissolved?'class="particle"':''):K.zrnko(x,y,10);
  }
  parts=k.zad+obsah+k.pred+`<text x="180" y="279">${labStage===1?'Sůl je rozpuštěná, písek není.':'Dvě pevné složky.'}</text>`;
 }
 return `<svg class="lab-scene" viewBox="0 0 360 295" role="img" aria-label="${titles[labStage]}">${parts}</svg>`;
}
/* Úvodní obrázek: směs v kádince → čistá voda, hromádka písku a hromádka soli. */
function heroArt() {
 const K=Kresby, a=K.kadinka({x:26,y:38,w:112,h:140,hladina:.66,ryska:false}), b=K.kadinka({x:226,y:70,w:74,h:108,hladina:.58,ryska:false}), v=a.vnitrek;
 let smes='';
 for(let i=0;i<7;i++)smes+=K.zrnko(v.x1+8+i*13,v.y2-3-(i%2)*6,10);
 for(let i=0;i<7;i++)smes+=K.koule(v.x1+10+i*37%(v.x2-v.x1-20),v.y1+14+i*23%48,3.6,'var(--kr-zluta)','class="particle"');
 let pisek='',sul='';
 for(let i=0;i<9;i++)pisek+=K.zrnko(318+(i%4)*8+(i>3?4:0)+(i>6?4:0),176-(i>3?6:0)-(i>6?6:0),10);
 for(let i=0;i<9;i++)sul+=K.koule(356+(i%4)*7+(i>3?3.5:0)+(i>6?3.5:0),175-(i>3?6:0)-(i>6?6:0),3.6,'var(--kr-zluta)');
 return `${a.zad}${smes}${a.pred}${K.sipka(156,112,206,112,'var(--accent)',3.4)}${b}${pisek}${sul}${K.stul(14,378,181,5)}<text x="82" y="213">směs</text><text x="302" y="213">oddělené složky</text>`;
}
function laborator() {
 $('plocha').innerHTML=`<div class="lab-panel"><h2>Výzva: odděl písek a kuchyňskou sůl</h2><p>Chceme získat obě pevné složky zvlášť. Vyber vždy další vhodný krok. Žluté kuličky představují sůl, hnědá zrnka písek.</p></div><ol class="lab-steps">${LAB_STEPS.map((s,i)=>`<li ${i===labStage?'aria-current="step"':''}>${i+1}. ${s}${i<labStage?' ✓':''}</li>`).join('')}</ol><div class="lab-grid">${labDrawing()}<section class="lab-panel"><h2>${LAB_STEPS[labStage]}</h2><p>${['Sůl se rozpouští ve vodě, písek ne. Jak tuto odlišnost využiješ?','Sůl prošla do roztoku. Jak odstraníš nerozpuštěný písek?','Písek zůstal na filtru. Ve filtrátu je stále sůl. Jak ji získáš, když vodu nechceš zachytit?','Hotovo: písek zůstal na filtru a sůl jsme získali odpařením vody. Písek je ještě mokrý; pro získání suchého písku jej necháme vyschnout.'][labStage]}</p><div class="lab-controls">${labStage<3?['Přidat vodu a míchat','Přefiltrovat','Odpařit vodu','Použít magnet'].map((x,i)=>`<button data-action="${i}">${x}</button>`).join(''):''}<button id="labReset">Začít znovu</button></div></section></div><p id="labStatus" class="lab-feedback" role="status"></p><details class="lab-panel"><summary>Proč nestačí samotný filtr? A co když chci vodu?</summary><p>Filtr zachytí zrnka písku, rozpuštěné ionty soli však projdou. Chceme-li zachytit také vodu, použijeme destilaci: vodu odpaříme a její páru ochladíme v chladiči na kapalinu. Běžná filtrace solný roztok neodsolí.</p></details>`;
 document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{
 const a=+b.dataset.action;
 if(a===labStage){labStage++;laborator();$('labStatus').textContent=['','✓ Sůl se rozpustila. Písek zůstal nerozpuštěný.','✓ Filtr zachytil písek; slaná voda jím prošla.','✓ Získali jsme sůl. Obě pevné složky jsou oddělené.'][labStage];}
 else $('labStatus').textContent=a===3?'✗ Magnet nepřitahuje písek ani kuchyňskou sůl.':a===1?(labStage===0?'✗ Suchá směs takto nepůjde spolehlivě oddělit. Nejprve využij rozpustnost soli.':'✗ Písek už je oddělený. Rozpuštěná sůl by znovu prošla filtrem.'):a===2?'✗ Odpařením teď sůl od písku neoddělíš. Nejprve potřebujeme roztok soli bez písku.':'✗ Vodu už máme. Další voda písek neodstraní; zkus filtraci.';
 }));
 $('labReset').addEventListener('click',()=>{labStage=0;laborator();});
}
/* výchozí směs záměrně NENÍ 10% – úkol by byl vyřešený předem */
const SOLUTION_START=[15,200];
let [solutionSalt,solutionWater]=SOLUTION_START;
function roztokZaklad() {
 $('plocha').innerHTML=`<div class="lab-grid"><section class="lab-panel"><h2>Namíchej solný roztok</h2><p>Měň hmotnosti a sleduj, jak se mění podíl soli. Předpokládáme úplné rozpuštění a žádné ztráty.</p><label for="saltMass">Sůl: <output id="saltValue"></output><input id="saltMass" type="range" min="0" max="30" step="1" value="${solutionSalt}"></label><label for="waterMass">Voda: <output id="waterValue"></output><input id="waterMass" type="range" min="100" max="400" step="5" value="${solutionWater}"></label><div class="lab-controls"><button id="dilute">Přidat 50 g vody</button><button id="solutionReset">Výchozí směs</button></div></section><section class="lab-panel" aria-live="polite"><h2>Co je v celé směsi?</h2><div id="solutionNumber" class="lab-number"></div><div class="lab-meter" aria-hidden="true"><div class="solute" id="soluteBar"></div><div class="solvent" id="solventBar"></div></div><p>🟠 sůl · 🔵 voda<br>Pruh znázorňuje podíly hmotnosti, nikoli objemy ani barvu roztoku.</p><div id="solutionMath"></div></section></div><section class="lab-panel"><h2>Tvůj úkol: připrav 10% roztok</h2><p>Nastav posuvníky tak, aby sůl tvořila přesně desetinu celkové hmotnosti. Existuje více správných řešení.</p><div class="lab-controls"><button id="solutionCheck">Zkontrolovat</button><button id="solutionHint">Nápověda</button></div><p id="solutionFeedback" role="status"></p></section>`;
 const render=()=>{
 solutionSalt=+$('saltMass').value;solutionWater=+$('waterMass').value;
 const total=solutionSalt+solutionWater,w=solutionSalt/total;
 $('saltValue').textContent=solutionSalt+' g';$('waterValue').textContent=solutionWater+' g';
 $('solutionNumber').textContent=fmt(w*100)+' %';$('soluteBar').style.width=(w*100)+'%';$('solventBar').style.width=(100-w*100)+'%';
 $('solutionMath').innerHTML=`<p>m(roztoku) = ${solutionSalt} + ${solutionWater} = <b>${total} g</b></p><p>w = ${solutionSalt} / ${total} ≈ <b>${Number(w.toFixed(4)).toLocaleString('cs-CZ')}</b><br>V procentech: w × 100 % ≈ <b>${fmt(w*100)} %</b></p><p>${solutionSalt===0?'Bez soli jde o čistou vodu, nikoli solný roztok.':'Dělíme hmotností celého roztoku, ne samotné vody.'}</p>`;
 $('solutionFeedback').textContent='';$('dilute').disabled=solutionWater>350;
 };
 ['saltMass','waterMass'].forEach(id=>$(id).addEventListener('input',render));
 $('dilute').addEventListener('click',()=>{$('waterMass').value=solutionWater+50;render();$('solutionFeedback').textContent='Přidáním vody se roztok zředil. Hmotnost soli zůstala stejná.';});
 $('solutionReset').addEventListener('click',()=>{$('saltMass').value=SOLUTION_START[0];$('waterMass').value=SOLUTION_START[1];render();});
 $('solutionCheck').addEventListener('click',()=>{$('solutionFeedback').textContent=solutionSalt*9===solutionWater?'✓ Správně! Na 1 hmotnostní díl soli připadá 9 dílů vody.':'Ještě uprav poměr. Pro 10 % musí platit: hmotnost vody = 9 × hmotnost soli.';});
 $('solutionHint').addEventListener('click',()=>{$('solutionFeedback').textContent='Například 10 g soli + 90 g vody = 100 g roztoku a sůl tvoří 10 / 100 = 0,1 = 10 %. Vody musí být vždy 9× víc než soli – najdi takovou dvojici na posuvnících.';});
 render();
}
