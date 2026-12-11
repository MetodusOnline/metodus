'use strict';
// Schémata vysvětlují principy; čas animace není měřítkem reálné rychlosti děje.
const APPARATUS = [
 {id:'filtrace',name:'Filtrace',property:'Velikost částic',input:'Písek a slaná voda',output:'Písek na filtru; solný roztok ve filtrátu.',limit:'Rozpuštěnou sůl papírový filtr nezachytí.',phases:['Směs naléváme na navlhčený filtrační papír v nálevce.','Voda s rozpuštěnou solí prochází póry. Zrnka písku zůstávají na papíru.','Filtrát obsahuje vodu i sůl. Filtrace odstranila písek, ne všechny příměsi.'],question:'Co bude ve filtrátu?',answers:['Čistá voda','Voda s rozpuštěnou solí','Pouze písek'],correct:1,why:'Ionty rozpuštěné soli projdou běžným papírovým filtrem spolu s vodou.',parts:[['Filtrační papír','Póry propouštějí kapalinu a rozpuštěné látky. Větší pevné částice se zachytí.'],['Filtrát','Kapalina, která prošla filtrem. Není nutně čistá ani pitná.']]},
 {id:'destilace',name:'Destilace',property:'Rozdílná těkavost',input:'Voda s rozpuštěnou solí',output:'Zachycená voda (destilát); koncentrovanější solný roztok v baňce.',limit:'U směsí těkavých kapalin nemusí jediná destilace dát čisté složky.',phases:['Solný roztok zahříváme. Chladičem proudí chladicí voda zdola nahoru.','Vodní pára odchází z baňky do chladiče. Sůl v tomto modelu zůstává v baňce.','Pára v chladiči kondenzuje. V přijímací nádobě sbíráme kapalný destilát.'],question:'Proč musí být za baňkou chladič?',answers:['Aby se zachytila sůl','Aby se pára změnila v kapalinu','Aby voda rychleji vřela'],correct:1,why:'Chladič odnímá páře teplo. Z plynu opět vzniká kapalina.',parts:[['Varná baňka','Obsahuje solný roztok. Vodu odpařujeme, sůl je za těchto podmínek netěkavá.'],['Chladič','Pára prochází vnitřní trubicí. Chladicí voda proudí odděleným pláštěm.']]},
 {id:'usazovani',name:'Usazování',property:'Hustota a velikost částic',input:'Hrubý písek ve vodě',output:'Usazenina u dna a čirší kapalina nad ní.',limit:'Velmi jemné částice se usazují pomalu. Rozpuštěné látky se takto neoddělí.',phases:['Pevné částice jsou rozptýlené ve vodě. Nádobu necháme v klidu.','Zrnka písku mají větší hustotu než voda a klesají působením gravitace.','Písek je u dna. Kapalinu můžeme opatrně slít (dekantace).'],question:'Co usazování ze slané kalné vody neodstraní?',answers:['Hrubý písek','Rozpuštěnou sůl','Částice s větší hustotou'],correct:1,why:'Rozpuštěné ionty soli se neusadí jako zrnka písku.',parts:[['Usazenina','Pevné částice nahromaděné u dna.'],['Kapalina nad ní','Může být čirší, ale stále obsahovat rozpuštěné látky i jemné částice.']]},
 {id:'odparovani',name:'Odpařování',property:'Těkavost rozpouštědla',input:'Kuchyňská sůl ve vodě',output:'Pevná sůl; voda uniká do okolí.',limit:'Na rozdíl od destilace zde páru nezachycujeme.',phases:['Roztok je v odpařovací misce. Voda se může odpařovat i bez varu.','Vody ubývá a roztok se koncentruje. Po dosažení nasycení se vylučuje sůl.','Po odpaření vody zůstane pevná sůl. Vodu jsme nezískali zpět.'],question:'Chci získat sůl i vodu. Stačí tato miska?',answers:['Ano, obě látky zůstanou','Ne, vodní páru musím zachytit a ochladit'],correct:1,why:'Pro zachycení rozpouštědla použijeme destilaci.',parts:[['Odpařovací miska','Velký povrch usnadňuje odpařování vody.'],['Pára','Odchází do okolí; v tomto uspořádání se nesbírá.']]},
 {id:'krystalizace',name:'Krystalizace',property:'Rozpustnost',input:'Teplý nasycený roztok vhodné látky',output:'Krystaly a matečný roztok.',limit:'Závislost rozpustnosti na teplotě se u různých látek liší.',phases:['Teplý nasycený roztok obsahuje rozpuštěnou látku.','Při ochlazování se u zvolené látky snižuje rozpustnost. Látka se začíná vylučovat.','Rostou krystaly. Část látky zůstává rozpuštěná v matečném roztoku.'],question:'Je kapalina kolem krystalů čistá voda?',answers:['Ano, všechna látka vykrystalizovala','Ne, část látky zůstává rozpuštěná'],correct:1,why:'Při dané teplotě má látka určitou rozpustnost; matečný roztok ji stále obsahuje.',parts:[['Krystaly','Částice látky se uspořádávají do krystalové struktury.'],['Matečný roztok','Kapalina, z níž krystaly rostou. Stále obsahuje rozpuštěnou látku.']]},
 {id:'magnet',name:'Magnet',property:'Magnetické vlastnosti',input:'Železné piliny a písek',output:'Železné piliny u magnetu; písek zvlášť.',limit:'Magnet nepřitahuje všechny kovy. Například měď takto neoddělíme.',phases:['Ve směsi jsou železné piliny a nemagnetický písek.','Přibližujeme magnet. Železné piliny se k němu přitahují.','Magnet odneseme i s pilinami. Písek zůstal v misce.'],question:'Přitáhne magnet také měděné piliny?',answers:['Ano, přitahuje všechny kovy','Ne, měď takto neoddělíme'],correct:1,why:'Pro tento postup potřebujeme vhodné magnetické vlastnosti, nestačí to, že jde o kov.',parts:[['Magnet','Přitahuje železné piliny; písek nikoli.'],['Zbytek směsi','V misce zůstává nemagnetická složka.']]},
 {id:'odstredovani',name:'Odstřeďování',property:'Hustota v rotující soustavě',input:'Suspenze ve vyvážených zkumavkách',output:'Usazenina u vnějšího konce zkumavky a kapalina nad ní.',limit:'Zkumavky musí být vyvážené. Jde o schéma principu, ne návod k obsluze.',phases:['Zkumavky jsou v rotoru umístěné proti sobě a vyvážené.','Při rotaci se částice s větší hustotou než kapalina posouvají směrem od osy.','Po zastavení je sediment u vnějšího konce zkumavky. Oddělení bylo rychlejší než při stání.'],question:'Kam se přesouvají hustší pevné částice?',answers:['Směrem k ose rotace','Směrem od osy rotace'],correct:1,why:'V rotující soustavě se hustší částice hromadí na vzdálenějším konci zkumavky.',parts:[['Rotor','Otáčí vyváženými zkumavkami kolem osy.'],['Sediment','Hustší částice se shromažďují směrem od osy.']]}
];
let apparatusIndex=0, apparatusProgress=0, apparatusPaused=true, apparatusFrame=null, apparatusLast=0;
function stopApparatus(){if(apparatusFrame!==null)cancelAnimationFrame(apparatusFrame);apparatusFrame=null;}
const lerp=(a,b,t)=>a+(b-a)*t;
function diagram(id,t){
 /* Aparatury se kreslí ze společné sady (kresby.js): sklo, kapaliny, zrnka, krystaly. t = 0–1 je průběh pokusu. */
 const K=Kresby;
 const label=(x,y,s,cls)=>`<text x="${x}" y="${y}" text-anchor="middle"${cls?` class="${cls}"`:''}>${s}</text>`;
 const vodic=(x1,y1,x2,y2)=>`<path class="leader" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="leader-dot" cx="${x2}" cy="${y2}" r="2.6"/>`;
 const sul=(x,y,r=3)=>K.koule(x,y,r,'var(--kr-zluta)');
 const nah=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};   // stálé „náhodné“ číslo 0–1 pro částici i
 let s='';
 if(id==='filtrace'){
  const n=K.nalevka({cx:270,y:44,w:206,h:128,stopka:44,plneni:Math.max(0,1-t*1.05)});
  const k=K.kadinka({x:198,y:232,w:144,h:104,hladina:.08+t*.55});
  let pisek='';
  for(let r=0;r<4;r++){const yy=n.vnitrek.hrot-17-r*9,hw=88*(n.vnitrek.hrot-yy)/110-6,pocet=Math.max(1,Math.floor(2*hw/10));for(let j=0;j<pocet;j++)pisek+=K.zrnko(270-hw+(j+.5)*2*hw/pocet,yy+(j%2)*2,9);}
  let soli='';for(let i=0;i<10;i++){const yy=k.vnitrek.y2-5-(i*37%100)/100*(k.vnitrek.y2-k.vnitrek.y1-10);soli+=`<g opacity="${Math.min(1,t*4)}">${sul(k.vnitrek.x1+10+i*29%(k.vnitrek.x2-k.vnitrek.x1-20),yy,2.6)}</g>`;}
  s=K.stojan({x:110,y1:24,y2:340,w:150,posun:.18})+n.zad+pisek+n.pred+K.drzak({x:110,cx:270,y:116,r:46})+k.zad+soli
   +(t>0&&t<1?`<path class="flow" d="M270 ${n.vnitrek.vytok-4}V${k.vnitrek.y1}"/>`:'')+k.pred
   +vodic(408,100,296,138)+`<text x="414" y="104">písek na filtru</text>`+vodic(404,292,334,300)+`<text x="410" y="297">solný roztok</text>`;
 }else if(id==='destilace'){
  const b=K.banka({cx:150,cy:222,r:60,hrdloW:34,hrdloH:74,hladina:.62-t*.3});
  const k=K.kadinka({x:420,y:264,w:88,h:74,hladina:.05+t*.62,vylevka:false,ryska:false});
  const ux=462.5,uy=231.2;                                        // konec chladiče: trubice se láme dolů do jímací kádinky
  let soli='';for(let i=0;i<9;i++)soli+=sul(150+(i*17%58)-29,268-(i*7%20),2.8);
  s=K.varic({cx:150,y:285,w:150})+b.zad+soli+b.pred
   +`<rect x="130" y="82" width="40" height="15" rx="4" fill="var(--kr-drevo)" stroke="var(--kr-drevo-tmave)" stroke-width="1.2"/>`
   +`<g transform="translate(165 108) rotate(22.5)"><rect x="80" y="-32" width="12" height="18" rx="3" class="kr-sklo" style="fill:var(--bg-deep)"/><rect x="240" y="14" width="12" height="18" rx="3" class="kr-sklo" style="fill:var(--bg-deep)"/>`
   +`<rect x="62" y="-17" width="210" height="34" rx="15" fill="var(--kr-chlad)" fill-opacity=".22" stroke="var(--kr-sklo)" stroke-width="2.2"/><rect class="kr-lesk" x="76" y="-12" width="180" height="4" rx="2"/></g>`
   +K.trubice(`M166 108L${ux} ${uy}V258`,11)
   +`<path class="flow hot-flow" d="M150 ${Math.min(196,b.vnitrek.y1-6)}V108L166 108L300 163.5"/><path class="flow" d="M300 163.5L${ux} ${uy}V${k.vnitrek.y1}"/>`
   +k.zad+k.pred
   +K.sipka(404,246,388,222,'var(--kr-chlad)',2.4)+K.sipka(232,96,218,70,'var(--kr-chlad)',2.4)
   +label(150,334,'ohřev')+label(372,150,'chladič')+label(556,304,'destilát')+label(330,356,'chladicí voda: vstup dole → výstup nahoře','small');
 }else if(id==='usazovani'){
  const k=K.kadinka({x:170,y:44,w:260,h:284,hladina:.93});const v=k.vnitrek;let zrna='';
  for(let i=0;i<38;i++)zrna+=K.zrnko(v.x1+8+i*47%(v.x2-v.x1-16),lerp(v.y1+16+i*31%196,v.y2-4-i%4*6,t),9);
  s=k.zad+zrna+k.pred+label(300,357,t<.5?'částice klesají ke dnu':'usazenina + kapalina nad ní');
 }else if(id==='odparovani'){
  const m=K.miska({cx:300,y:204,w:340,h:100,hladina:(1-t)*.8});let krystaly='';
  for(let i=0;i<12;i++){const x=232+i*12.4;krystaly+=K.krystal(x,290-Math.pow((x-300)/68,2)*11-(i%2)*4,1.6+t*5,'var(--kr-papir)');}
  s=K.varic({cx:300,y:308,w:180})+m.zad+krystaly+m.pred;
  for(let i=0;i<5;i++)s+=`<path class="flow" opacity="${t<1?.7:0}" d="M${212+i*44} 190q-15 -20 0 -40t0 -40"/>`;
  s+=label(300,66,'voda odchází do okolí')+label(300,357,'v misce zůstává sůl');
 }else if(id==='krystalizace'){
  const k=K.kadinka({x:175,y:52,w:250,h:276,hladina:.9});const v=k.vnitrek;let obsah='';
  for(let i=0;i<34;i++)obsah+=`<g opacity="${1-t*.8}">${K.koule(v.x1+10+nah(i,1)*(v.x2-v.x1-20),v.y1+16+nah(i,2)*(v.y2-v.y1-70),3.2,'var(--kr-voda-hladina)')}</g>`;
  for(let i=0;i<9;i++)obsah+=K.krystal(v.x1+28+i%5*46,v.y2-22-Math.floor(i/5)*24,t*(7+i%3*5));
  s=k.zad+obsah+k.pred+label(300,357,'ochlazování → růst krystalů');
 }else if(id==='magnet'){
  /* magnet nejdřív sjede k misce, piliny k němu přiskočí, pak je odnese nahoru a stranou */
  const dolu=Math.min(1,t/.4), nahoru=Math.max(0,(t-.55)/.45), chyt=Math.max(0,Math.min(1,(t-.3)/.2));
  const mx=250+nahoru*110, my=24+dolu*128-nahoru*112, yp=my+100;
  const m=K.miska({cx:310,y:268,w:470,h:66,hladina:0});let pisek='',piliny='';
  for(let i=0;i<22;i++){const x=170+i*37%280;pisek+=K.zrnko(x,312-Math.pow((x-310)/150,2)*10-(i%3)*5,9);
   const cil=(i%2?mx+40:mx-40)+((i>>1)%5-2)*5, px=lerp(x+6,cil-5,chyt), py=lerp(305-(i%4)*4,yp+3+(i%4)*4,chyt);
   piliny+=`<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="10" height="3" rx="1.5" fill="var(--kr-kov-tmavy)" transform="rotate(${(i*47%60)-30} ${(px+5).toFixed(1)} ${(py+1.5).toFixed(1)})"/>`;}
  s=m.zad+pisek+m.pred+K.magnet({cx:mx,y:my,w:80,h:100,dolu:true})+piliny+vodic(500,112,mx+58,yp-6)+`<text x="628" y="100" text-anchor="end">železo k magnetu</text>`+label(310,357,'písek zůstává');
 }else{
  const zk=(x,ven)=>{let z=`<rect x="${x}" y="145" width="78" height="40" rx="20" fill="var(--kr-voda)" fill-opacity=".45" stroke="var(--kr-sklo)" stroke-width="2.2"/><rect class="kr-lesk" x="${x+12}" y="150" width="54" height="4" rx="2"/>`;
   for(let i=0;i<14;i++){const od=x+12+i*7%52,k=ven>0?x+66-i%3*5:x+12+i%3*5;z+=K.zrnko(lerp(od,k,t),153+i%5*6,6);}return z;};
  s=`<circle cx="320" cy="168" r="128" fill="var(--bg-panel)" stroke="var(--kr-kov)" stroke-width="9"/><circle cx="320" cy="168" r="121" fill="none" stroke="var(--kr-kov-tmavy)" stroke-width="1.5" opacity=".6"/>`
   +`<g transform="rotate(${t*1080} 320 168)"><rect x="216" y="160" width="208" height="14" rx="7" fill="url(#kr-g-kov)" stroke="var(--kr-kov-tmavy)" stroke-width="1.2"/><g transform="translate(0 3)">${zk(200,-1)}${zk(362,1)}</g></g>`
   +`<circle cx="320" cy="168" r="15" fill="var(--kr-kov-tmavy)"/><circle class="kr-koule-lesk" cx="320" cy="168" r="15"/><circle cx="320" cy="168" r="4" fill="var(--kr-kov-svetly)"/>`
   +label(320,340,'hustší částice → od osy rotace');
 }
 const m=APPARATUS.find(x=>x.id===id);
 s=s.replace(/class="flow( hot-flow)?"/g, (_,hot)=>`class="flow${hot||''}" style="animation-delay:-${t*9}s"`);
 const hotspots=m.parts.map((p,i)=>`<g class="method-hotspot" role="button" tabindex="0" data-part="${i}" aria-label="Vysvětlit: ${p[0]}"><rect x="${15+i*305}" y="371" width="290" height="30" rx="7"/><text x="${160+i*305}" y="391">${p[0]} · info</text></g>`).join('');
 return `<svg viewBox="0 0 640 418" role="group" aria-label="Schéma: ${m.name}. ${m.phases[Math.min(2,Math.floor(t*3))]}">${s}${hotspots}</svg>`;
}
function aparatury(){
 stopApparatus(); const m=APPARATUS[apparatusIndex];
 $('plocha').innerHTML=`<header class="section-head"><span class="eyebrow">01 / Pozoruj princip</span><h2>Každá metoda využívá jinou vlastnost</h2><p>Vyber aparaturu, vyslov svůj odhad a pusť děj. Posuvníkem můžeš zkoumat libovolný okamžik.</p></header><div class="apparatus-layout"><nav class="method-nav" aria-label="Dělicí metody">${APPARATUS.map((x,i)=>`<button data-apparatus="${i}" aria-pressed="${i===apparatusIndex}">${x.name}<small>${x.property}</small></button>`).join('')}</nav><div class="apparatus-main"><div class="experiment-stage paused" id="apparatusScene"></div><div class="apparatus-controls"><button class="action" id="apparatusPlay">▶ Spustit</button><button class="action" id="apparatusReset">↺</button><label for="apparatusTime">Průběh</label><input id="apparatusTime" type="range" min="0" max="100" value="${apparatusProgress}" aria-label="Průběh pokusu v procentech"><output id="apparatusPercent"></output></div><p class="apparatus-detail" id="apparatusDetail" role="status">Klepni na název části pod obrázkem a prozkoumej její funkci.</p><div class="experiment-caption" id="apparatusCaption" aria-live="polite"></div><div class="prediction"><b>Nejdřív odhadni: ${m.question}</b><div class="lab-controls">${m.answers.map((a,i)=>`<button data-prediction="${i}">${a}</button>`).join('')}</div><p id="predictionFeedback" role="status"></p></div></div></div><div class="fact-grid"><article><h3>Vstupní směs</h3>${m.input}</article><article><h3>Co získáme</h3>${m.output}</article><article><h3>Hranice metody</h3>${m.limit}</article></div><p class="vysvetlivka">Aparatury jsou zjednodušená schémata. Posuvník vyjadřuje postup děje, nikoli skutečný čas. Barevné cesty v chladiči odlišují cestu páry a chladicí vody.</p>`;
 apparatusPaused=true;renderApparatus();
 document.querySelectorAll('[data-apparatus]').forEach(b=>b.addEventListener('click',()=>{apparatusIndex=+b.dataset.apparatus;apparatusProgress=0;aparatury();}));
 $('apparatusReset').setAttribute('aria-label','Vrátit pokus na začátek');
 $('apparatusPlay').addEventListener('click',()=>{apparatusPaused=!apparatusPaused;if(!apparatusPaused){if(apparatusProgress>=100)apparatusProgress=0;apparatusLast=performance.now();apparatusFrame=requestAnimationFrame(tickApparatus);}else stopApparatus();renderApparatus();});
 $('apparatusTime').addEventListener('input',()=>{stopApparatus();apparatusPaused=true;apparatusProgress=+$('apparatusTime').value;renderApparatus();});
 $('apparatusReset').addEventListener('click',()=>{stopApparatus();apparatusPaused=true;apparatusProgress=0;renderApparatus();});
 $('apparatusScene').addEventListener('click',e=>{const part=e.target.closest('[data-part]');if(part)$('apparatusDetail').textContent=m.parts[+part.dataset.part][1];});
 $('apparatusScene').addEventListener('focusin',()=>{if(!apparatusPaused){stopApparatus();apparatusPaused=true;$('apparatusScene').classList.add('paused');$('apparatusPlay').textContent='▶ Spustit';$('apparatusPlay').setAttribute('aria-pressed','false');}});
 $('apparatusScene').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-part]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
 document.querySelectorAll('[data-prediction]').forEach(b=>b.addEventListener('click',()=>{$('predictionFeedback').textContent=(+b.dataset.prediction===m.correct?'✓ Správně. ':'✗ Zkus svůj odhad přehodnotit. ')+m.why;}));
}
function renderApparatus(){
 if(!$('apparatusScene'))return;
 const focus=document.activeElement?.dataset.part;
 $('apparatusScene').innerHTML=diagram(APPARATUS[apparatusIndex].id,apparatusProgress/100);
 if(focus!==undefined&&apparatusPaused)$('apparatusScene').querySelector(`[data-part="${focus}"]`)?.focus();
 $('apparatusScene').classList.toggle('paused',apparatusPaused);
 const phase=Math.min(2,Math.floor(apparatusProgress/100*3)),m=APPARATUS[apparatusIndex];
 const text=`<b>${phase+1}. ${['Výchozí stav','Průběh oddělování','Výsledek'][phase]}</b>${m.phases[phase]}`;
 if($('apparatusCaption').innerHTML!==text)$('apparatusCaption').innerHTML=text;
 $('apparatusTime').value=apparatusProgress;$('apparatusPercent').textContent=Math.round(apparatusProgress)+' %';
 $('apparatusPlay').textContent=apparatusPaused?'▶ Spustit':'Ⅱ Pozastavit';$('apparatusPlay').setAttribute('aria-pressed',String(!apparatusPaused));
}
function tickApparatus(now){
 if(apparatusPaused||!$('apparatusScene')){stopApparatus();return;}
 apparatusProgress=Math.min(100,apparatusProgress+(now-apparatusLast)/90);apparatusLast=now;
 if(apparatusProgress>=100)apparatusPaused=true;
 renderApparatus();if(!apparatusPaused)apparatusFrame=requestAnimationFrame(tickApparatus);else stopApparatus();
}
const MISSION_DATA=[
 {name:'Tři pevné složky',subtitle:'železo · písek · sůl',goal:'Získej zvlášť železo, písek a sůl. Začni využitím magnetických vlastností.',materials:[['Železo',10],['Písek',20],['Sůl',10]],steps:['magnet','voda','filtrace','odparovani'],notes:['Magnet zachytil železo. Písek se solí zůstaly.','Sůl se rozpustila v přidaných 100 g vody, písek nikoli.','Na filtru je písek; filtrát obsahuje sůl a vodu.','Voda se odpařila. Zůstala sůl. Získali jsme všechny tři pevné složky.'],recovered:[['Železo',10],null,['Písek',20],['Sůl',10]],explain:'V ideálním modelu jsme získali 40 g původních pevných složek. V reálném pokusu mohou vznikat ztráty při přelévání; písek na filtru je nutné vysušit.'},
 {name:'Voda z roztoku',subtitle:'voda · kuchyňská sůl',goal:'Ze solného roztoku zachyť vodu. Sůl nechej v původní nádobě.',materials:[['Voda',100],['Sůl',10]],steps:['destilace'],notes:['Vodní pára prošla chladičem a zkondenzovala. Získali jsme část vody; zbytek je se solí v baňce.'],recovered:[['Destilovaná voda',50]],explain:'Model zachytil 50 g vody. V baňce zůstalo 50 g vody a 10 g soli: bilance 50 + 60 = 110 g. Roztok neodpařujeme do sucha.'},
 {name:'Dvě kapalné vrstvy',subtitle:'olej · voda',goal:'Počkej na rozdělení oleje a vody a odděl spodní vodní vrstvu dělicí nálevkou.',materials:[['Olej',20],['Voda',80]],steps:['stat','nalevka'],notes:['Po odstátí se kapičky spojily: olej je nahoře, voda dole.','Kohoutem dělicí nálevky jsme odpustili spodní vodní vrstvu. Olej zůstal v nálevce.'],recovered:[null,['Voda',80]],explain:'Máme 80 g vody a zvlášť 20 g oleje. Dělicí nálevka je vhodná pro nemísitelné kapaliny; roztok lihu a vody by takto rozdělit nešel.'},
 {name:'Krystaly z roztoku',subtitle:'rozpuštěná látka · voda',goal:'Z teplého nasyceného roztoku získáš krystaly látky, jejíž rozpustnost se při ochlazení snižuje. Pak je odděl od kapaliny.',materials:[['Voda',100],['Rozpuštěná látka',60]],steps:['chladit','filtrace'],notes:['Po ochlazení vykrystalizovalo 30 g látky. Dalších 30 g zůstalo rozpuštěných.','Filtr zachytil krystaly. Matečný roztok prošel filtrem.'],recovered:[null,['Krystaly',30]],explain:'Bilance modelu: 30 g krystalů + 130 g matečného roztoku = 160 g. Čísla jsou zvolená pro výuku, nikoli naměřená data konkrétní látky.'}
];
const MISSION_ACTIONS={magnet:'🧲 Přiložit magnet',voda:'💧 Přidat vodu',filtrace:'▽ Filtrovat',odparovani:'♨ Odpařovat',destilace:'⚗ Destilovat',stat:'◷ Nechat odstát',nalevka:'◈ Dělicí nálevka',chladit:'❄ Ochladit'};
let missionChoice=0,missionStep=0,missionJournal=[],missionCollected=[],missionDone=new Set();
function mise(){
 const m=MISSION_DATA[missionChoice],done=missionStep===m.steps.length;
 $('plocha').innerHTML=`<header class="section-head"><span class="eyebrow">03 / Rozhoduj jako chemik</span><h2>Laboratorní mise</h2><p>Rozhoduje požadovaný výsledek i pořadí operací. Chybný krok směs nezmění; dozvíš se, proč zde nepomáhá.</p></header><div class="mission-select">${MISSION_DATA.map((x,i)=>`<button data-mission="${i}" aria-pressed="${i===missionChoice}"><b>${missionDone.has(i)?'✓ ':''}${x.name}</b><span>${x.subtitle}</span></button>`).join('')}</div><div class="mission-workbench"><section class="lab-panel"><span class="tag">Mise ${missionChoice+1} ze 4 · krok ${Math.min(missionStep+1,m.steps.length)} z ${m.steps.length}</span><h2 style="margin-top:10px">${m.name}</h2><p>${m.goal}</p><h3>Výchozí směs</h3><div class="material-tray">${m.materials.map(([n,g])=>`<div class="material">${n}<strong>${g} g</strong></div>`).join('')}</div><h3>Už odděleno</h3><div class="material-tray">${missionCollected.length?missionCollected.map(([n,g])=>`<div class="material">✓ ${n}<strong>${g} g</strong></div>`).join(''):'<p>Zatím žádná složka.</p>'}</div><div class="lab-controls"><button id="missionUndo">↶ O krok zpět</button><button id="missionRestart">Začít znovu</button></div></section><section class="lab-panel">${done?`<div class="success-panel"><h2>✓ Mise splněna</h2><p>${m.explain}</p></div>`:`<h2>Zvol další postup</h2><div class="mission-actions">${Object.entries(MISSION_ACTIONS).map(([k,v])=>`<button data-operation="${k}">${v}</button>`).join('')}</div>`}<p id="missionResponse" role="status" class="lab-feedback"></p><h3>Laboratorní deník</h3><ol class="journal">${missionJournal.map(t=>`<li>${t}</li>`).join('')||'<li>Zvol první krok.</li>'}</ol></section></div><p class="vysvetlivka">Ideální model bez ztrát. Bilance sleduje hmotnost, nikoli objem. Dokončené mise: ${missionDone.size} / 4 v tomto otevření stránky.</p>`;
 document.querySelectorAll('[data-mission]').forEach(b=>b.addEventListener('click',()=>{missionChoice=+b.dataset.mission;resetMission();}));
 $('missionUndo').disabled=missionStep===0;
 $('missionUndo').addEventListener('click',()=>{missionStep--;missionJournal.pop();missionCollected=m.recovered.slice(0,missionStep).filter(Boolean);mise();});
 $('missionRestart').addEventListener('click',resetMission);
 document.querySelectorAll('[data-operation]').forEach(b=>b.addEventListener('click',()=>{
 const op=b.dataset.operation;
 if(op===m.steps[missionStep]){missionJournal.push(m.notes[missionStep]);const recovered=m.recovered[missionStep];if(recovered)missionCollected.push(recovered);missionStep++;if(missionStep===m.steps.length)missionDone.add(missionChoice);mise();$('missionResponse').textContent='✓ '+missionJournal.at(-1);}
 else $('missionResponse').textContent=missionError(op,m);
 }));
}
function resetMission(){missionStep=0;missionJournal=[];missionCollected=[];mise();}
function missionError(op,m){
 if(op==='magnet')return '✗ Magnet zde další složku neoddělí. Přitahuje železo, nikoli sůl, olej nebo písek.';
 if(op==='filtrace')return '✗ Filtr zachytí vhodné nerozpuštěné pevné částice. Teď nejprve potřebujeme: '+MISSION_ACTIONS[m.steps[missionStep]].replace(/^\S+ /,'')+'.';
 if(op==='odparovani'&&missionChoice===1)return '✗ Voda by unikla do okolí. Tvým cílem je vodu zachytit, proto potřebuješ také chladič.';
 if(op==='nalevka')return '✗ Dělicí nálevka odděluje dvě nemísitelné kapalné vrstvy. Nejprve musí být zřetelně rozdělené.';
 if(op==='voda')return '✗ Další voda zde neřeší požadované oddělení. Přečti si cíl a poslední záznam v deníku.';
 return '✗ Tento krok nyní nevede k cíli mise. Využij vhodnou odlišnost složek; správným dalším krokem je '+MISSION_ACTIONS[m.steps[missionStep]].replace(/^\S+ /,'')+'.';
}
function saturationMarkup(){return `<section class="saturation"><header class="section-head"><span class="eyebrow">Co když přidám příliš mnoho?</span><h2>Nasycení není totéž co koncentrace</h2><p>Výuková látka X: ve 100 g vody se při 20 °C rozpustí nejvýše 30 g, při 60 °C nejvýše 60 g. Mezi těmito body používáme zjednodušený lineární model.</p></header><div class="lab-grid"><section class="lab-panel"><label for="satMass">Přidáno látky X: <output id="satMassValue"></output><input id="satMass" type="range" min="0" max="90" step="5" value="50"></label><label for="satTemp">Teplota: <output id="satTempValue"></output><input id="satTemp" type="range" min="20" max="60" step="5" value="20"></label><p>Hmotnost vody je stále <b>100 g</b>. Předpokládáme ustálený stav a zanedbáváme odpařování.</p><div class="lab-controls"><button id="satHeat">Ohřát na 60 °C</button><button id="satCool">Ochladit na 20 °C</button></div></section><section class="lab-panel"><div id="satDrawing"></div><div id="satResult" aria-live="polite"></div></section></div><p class="vysvetlivka">Látka X je modelová. Čísla nelze používat jako rozpustnost kuchyňské soli ani jiné konkrétní látky.</p></section>`;}
function setupSaturation(){
 const render=()=>{
 const mass=+$('satMass').value,temp=+$('satTemp').value,limit=30+(temp-20)*.75,dissolved=Math.min(mass,limit),solid=mass-dissolved;
 $('satMassValue').textContent=mass+' g';$('satTempValue').textContent=temp+' °C';
 const sk=Kresby.kadinka({x:30,y:16,w:200,h:158,hladina:.9,ryska:false}),sv=sk.vnitrek;
 let particles='';for(let i=0;i<Math.round(dissolved/2);i++)particles+=Kresby.koule(sv.x1+8+i*31%(sv.x2-sv.x1-16),sv.y1+12+i*23%96,3.2,'var(--kr-zluta)','class="particle"');
 for(let i=0;i<Math.round(solid/2);i++)particles+=Kresby.zrnko(sv.x1+8+i*17%(sv.x2-sv.x1-16),sv.y2-3-Math.floor(i/11)*7,8,'var(--kr-zluta)');
 $('satDrawing').innerHTML=`<svg class="lab-scene" viewBox="0 0 260 190" role="img" aria-label="${dissolved} gramů rozpuštěno, ${solid} gramů pevné látky">${sk.zad}${particles}${sk.pred}</svg>`;
 $('satResult').innerHTML=`<div class="balance-grid"><div><strong>${fmt(dissolved)} g</strong><span>rozpuštěno</span></div><div><strong>${fmt(solid)} g</strong><span>pevný zbytek</span></div><div><strong>${fmt(limit)} g</strong><span>mez rozpustnosti</span></div></div><p><b>${mass===0?'Čistá voda':mass<limit?'Nenasycený roztok':solid>0?'Nasycený roztok + pevná látka':'Právě nasycený roztok'}</b></p><p>Hmotnost kapalného roztoku: 100 + ${fmt(dissolved)} = <b>${fmt(100+dissolved)} g</b>.<br>Obsah látky v roztoku: <b>${fmt(dissolved/(100+dissolved)*100)} %</b>.</p><p>Pevný zbytek ${fmt(solid)} g do hmotnosti <b>roztoku</b> nepočítáme. Celá směs váží ${mass+100} g.</p>`;
 };
 ['satMass','satTemp'].forEach(id=>$(id).addEventListener('input',render));
 $('satHeat').addEventListener('click',()=>{$('satTemp').value=60;render();});$('satCool').addEventListener('click',()=>{$('satTemp').value=20;render();});render();
}
function roztok(){
 roztokZaklad();
 $('plocha').insertAdjacentHTML('afterbegin','<header class="section-head"><span class="eyebrow">02 / Měň jednu veličinu</span><h2>Kolik látky je skutečně rozpuštěné?</h2><p>Nejprve míchej nenasycený solný roztok. Pak prozkoumej, co se změní při dosažení meze rozpustnosti.</p></header>');
 $('plocha').insertAdjacentHTML('beforeend',saturationMarkup());setupSaturation();
}
function castice(){
 casticeZaklad();
 const v=MIX_VIEWS[mixIndex];
 const classification=mixIndex===0?'Stejnorodá směs':'Různorodá směs';
 $('plocha').insertAdjacentHTML('afterbegin',`<header class="section-head"><span class="eyebrow">Od běžného pohledu k částicím</span><h2>Podobný vzhled, jiné uspořádání</h2><p>Porovnej šest druhů směsí. Rozhoduje, jaké fáze obsahují, nikoli jen to, jestli se nám kapalina zdá čirá.</p></header>`);
 const facts=[['Rozptýlená složka','ionty soli','zrnka písku','olejové kapičky','plynové bubliny','pevné částice','vodní kapičky'],['Prostředí','voda','voda','voda','kapalina','vzduch','vzduch']];
 $('plocha').insertAdjacentHTML('beforeend',`<div class="fact-grid"><article><h3>Zařazení</h3>${classification}</article>${facts.map(f=>`<article><h3>${f[0]}</h3>${f[mixIndex+1]}</article>`).join('')}</div><div class="prediction" style="width:100%"><b>Pozorování ≠ závěr</b><p>${mixIndex===0?'Slaná voda může být čirá stejně jako čistá voda. Samotný pohled nerozhodne, zda obsahuje rozpuštěnou sůl.':mixIndex===2?'Mléko vypadá jednolitě, přesto obsahuje rozptýlené tukové kapičky. Kromě tuku obsahuje i další složky.':v.note}</p></div>`);
}
