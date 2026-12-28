(()=>{
const tag="tx-ultimate-card";
if(customElements.get(tag))return;
const abc="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const sides=[[20,21,22,23,24,25,26],[27,0,1,2,3,4,5],[12,11,10,9,8,7,6],[19,18,17,16,15,14,13]];
const names=["Верх","Справа","Низ","Слева"], all=Array.from({length:28},(_,i)=>i);
const ids={daily:"sensor.tx_daily",health:"sensor.tx_health",audioReply:"sensor.tx_audio_reply",editBank:"select.profil_dlia_nastroiki_zon",editZone:"select.zona_podsvetki",tone0:"select.tx_tone_off",tone1:"select.tx_tone_on",dirC:"sensor.tx_studio_c",dirD:"sensor.tx_studio_d",speech:"media_player.tx_speech",heap:"sensor.tx_heap",transition0:"select.tx_transition_off",hold0:"number.tx_hold_off",fade0:"number.tx_fade_off",intensity0:"number.tx_intensity_off",test_transition0:"button.tx_test_transition_off",transition1:"select.tx_transition_on",hold1:"number.tx_hold_on",fade1:"number.tx_fade_on",intensity1:"number.tx_intensity_on",test_transition1:"button.tx_test_transition_on",dirA:"sensor.tx_studio_a",dirB:"sensor.tx_studio_b",reply:"sensor.tx_studio_reply",speed0:"number.tx_speed_off",speed1:"number.tx_speed_on",clips:"sensor.tx_clip_info",preview0:"button.tx_preview_off",preview1:"button.tx_preview_on",relay:"light.svet",off:"light.podsvetka_pri_vykliuchennom_svete",on:"light.podsvetka_pri_vkliuchennom_svete",map0:"sensor.tx_map_off",map1:"sensor.tx_map_on",stats:"sensor.tx_touch_stats",fx0:"select.effekt_pri_vykliuchennom_svete",fx1:"select.effekt_pri_vkliuchennom_svete",audio:"switch.zvuk_kasaniia",remote:"switch.zvuk_pri_upravlenii_iz_ha",motor:"switch.vibratsiia_pri_kasanii",volume:"number.gromkost_signala",duration:"number.dlitelnost_vibratsii",beep:"button.proverit_zvuk",buzz:"button.proverit_vibratsiiu"};
const hex=rgb=>"#"+rgb.map(v=>v.toString(16).padStart(2,"0")).join("");
const unpack=s=>{let n=[...s].reduce((v,c)=>v*64+abc.indexOf(c),0);return n?{rgb:[n>>16&255,n>>8&255,n&255],v:n>>>24,on:n>=3*2**32}:null};
const pack=p=>{let n=p?(((2+Number(p.on))*256+p.v)*256+p.rgb[0])*65536+p.rgb[1]*256+p.rgb[2]:0;return [30,24,18,12,6,0].map(k=>abc[Math.floor(n/2**k)%64]).join("")};
const decode=s=>/^T1:[a-zA-Z0-9_-]{174}$/.test(s)?s.slice(3).match(/.{6}/g).map(unpack):null;
const icon=n=>'<ha-icon icon="mdi:'+n+'"></ha-icon>';
const css=`
#allColors .line{flex-wrap:wrap}#scopeTabs button{font-size:13px}#allColors #hue{accent-color:#83ecd4}#allColors #colorize{font-size:12px;padding:8px}#allColors .row{gap:6px}#allColors input[type=color]{width:40px}#allColors .hint{min-height:36px}

:host{display:block;color-scheme:dark;font:14px/1.45 var(--ha-font-family-body,system-ui,sans-serif);--a:#9de8d7;--dim:#a2afbf}
*{box-sizing:border-box}ha-card{display:block;max-width:940px;margin:12px auto;background:#111720;color:#eff4fa;border:1px solid #ffffff15;border-radius:25px;overflow:hidden;container-type:inline-size}
header,nav,.row,.line,.tools,.group{display:flex;align-items:center;gap:10px}header,.line{justify-content:space-between}header{padding:21px 24px 18px}h2,h3,p{margin:0}h2{font-size:21px;font-weight:650;letter-spacing:-.6px}h3{font-size:16px;margin-bottom:12px}small,.hint{color:var(--dim);font-size:12px}.eyebrow{letter-spacing:1.9px;font-size:10px;font-weight:700;color:var(--a)}
button,select,input{font:inherit;color:inherit;min-width:0}button,select{background:#242d3a;border:1px solid #ffffff09;border-radius:12px;padding:10px 13px;cursor:pointer;font-weight:550;transition:background .15s}button:hover{background:#344256}button:active{transform:scale(.97)}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid white;outline-offset:2px}button:disabled,fieldset:disabled{opacity:.5;cursor:default}ha-icon{--mdc-icon-size:19px;vertical-align:middle}#relay{border-radius:24px;padding:10px 17px}#relay.active,.primary{background:var(--a);color:#08241f}.primary:hover{background:#c5f8ee}
nav{padding:0 24px;gap:24px;border-bottom:1px solid #ffffff14}nav button{background:none!important;color:var(--dim);border:none;border-radius:0;border-bottom:3px solid transparent;padding:12px 0;white-space:nowrap}nav .active{color:var(--a);border-color:var(--a)}
fieldset{padding:0;margin:0;border:none;min-width:0}section{padding:22px 24px} [hidden]{display:none!important}.group{background:#0b1017;border-radius:14px;padding:4px;gap:4px}.group button{background:none;color:#b1bfce;flex:1;padding:10px 5px;border:none;font-size:13px}.group .active,.tools .active{background:#303e4d;color:white;box-shadow:0 1px 5px #0003}.group button.live:before{content:"";display:inline-block;background:var(--a);height:7px;width:7px;border-radius:50%;margin-right:7px;vertical-align:2px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:18px}.box{padding:18px;background:#19212d;border:1px solid #ffffff0b;border-radius:18px;min-width:0}.map{margin:auto;position:relative;width:min(100%,372px);aspect-ratio:1;display:grid;grid-template:repeat(9,1fr)/repeat(9,1fr);background:radial-gradient(ellipse at 38% 12%,#354353,#232c37 80%);box-shadow:inset 0 1px 2px #ffffff42,0 12px 26px #0004;border-radius:9%;isolation:isolate}
.map:before{content:"";position:absolute;inset:10%;border-radius:8%;border:1px solid #ffffff19;box-shadow:0 6px 12px #080f1666,inset 0 1px #ffffff20;background:linear-gradient(142deg,#333e4c,#1b2430);z-index:-1}
.led{position:relative;border:0;padding:0;background:none!important;touch-action:manipulation}.led:after{content:"";position:absolute;inset:19%;background:var(--led);border-radius:50%;box-shadow:0 0 13px var(--glow),inset 0 0 0 1px #fff3}.led.active:after{outline:2px solid #fff;outline-offset:2px}.led span{position:relative;z-index:1;font-size:11px;color:var(--ink);font-weight:700}.center{grid-area:3/3/8/8;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:5px}.center b{font-size:18px}.center ha-icon{--mdc-icon-size:30px;color:var(--a)}.center button{font-size:12px;align-self:center;border-radius:30px;background:#111922;padding:7px 15px}
.tools{flex-wrap:wrap;justify-content:center;gap:5px;margin:16px auto 8px}.tools button{padding:9px 10px;font-size:12px}.tools .active{color:var(--a);border-color:var(--a)}
.line{min-height:40px}.gap{margin:16px 0}.palette{display:flex;gap:8px;margin:14px 0}.swatch{flex:1;border-radius:50%;aspect-ratio:1;padding:0;background:var(--c)!important;max-width:42px}.swatch.active{outline:2px solid white;outline-offset:3px}
input[type=color]{height:40px;width:54px;padding:0;border:none;background:none;cursor:pointer}input[type=color]::-webkit-color-swatch{border:0;border-radius:8px}
input[type=range]{width:100%;margin:3px 0;accent-color:var(--a);cursor:pointer;height:29px}input[type=checkbox]{appearance:none;width:42px;height:24px;background:#425062;border-radius:30px;cursor:pointer;flex:none}input[type=checkbox]:checked{background:var(--a)}input[type=checkbox]:before{display:block;content:"";background:white;border-radius:50%;width:18px;height:18px;margin:3px;transition:transform .18s}input[type=checkbox]:checked:before{background:#12362f;transform:translateX(18px)}
output{font-variant-numeric:tabular-nums;color:var(--a)}.grow{flex:1}.bar{height:1px;background:#ffffff16;margin:16px 0}.compact{padding:8px 10px;font-size:13px}.outline{background:transparent;border-color:#ffffff30}.wide{width:100%;margin-top:12px}footer{padding:12px 24px;color:var(--dim);font-size:12px;border-top:1px solid #ffffff10}#msg{color:var(--a)}#msg.error{color:#ffb29f}a{color:var(--a)}.hint{margin-top:8px}.stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0}.stats b{font-size:24px;display:block;color:var(--a)}.tools button:first-child{color:#eee}#selected{text-align:center}.info{line-height:1.7}.info p{margin:10px 0}
@container(max-width:680px){.grid{grid-template-columns:1fr;gap:12px;margin-top:14px}section{padding:14px}.map{max-width:322px}header{padding:14px}h2{font-size:18px}nav{gap:0;justify-content:space-between;padding:0 15px}nav button{font-size:13px}.box{padding:14px}#relay{padding:8px 12px}.tools{margin-top:12px}.tools button{padding:8px}.led span{font-size:10px}footer{padding:12px 14px}.group button{font-size:12px}}
@container(max-width:340px){.led span{font-size:9px}.tools button{padding:6px}.row{gap:5px}h2{font-size:16px}.center b{font-size:15px}nav button{font-size:12px}}
#studio select,#effect{max-width:55%;font-size:13px;padding:8px}#studio #slot{max-width:100%;width:100%}.shelf{margin:14px 0}.edits{margin:9px 0;gap:6px}.edits button{flex:1;padding:9px 2px;font-size:12px}#studio button{font-size:13px}#sceneName{background:#101721;color:inherit;padding:12px;border:1px solid #ffffff24;border-radius:10px}#timeline{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;padding:6px 0}#timeline button{position:relative;padding:14px 0 5px;background:#0f151e;border-radius:7px;overflow:hidden}#timeline button:before{content:"";position:absolute;inset:0 0 auto;height:9px;background:var(--strip)}#timeline button.active{outline:2px solid var(--a);color:var(--a)}#saveScene{background:var(--a);color:#0d2421}#sceneStatus,#draft{color:var(--a)}#studio .line button{padding:9px}#studio .led{padding:0}#studio .hint{overflow-wrap:anywhere}@container(max-width:420px){nav button{font-size:12px}nav{padding:0 10px}#studio .line{gap:4px;font-size:13px}#studio .line button{padding:8px 6px}#studio .edits button{font-size:11px}}
#transitions h3{margin:0}#transitions select{max-width:62%;font-size:13px;padding:8px}#transitions .tag{font-size:12px;color:var(--a);white-space:nowrap}#transitions fieldset:disabled{opacity:.52}#transitions .track{border-radius:8px;background:var(--a);height:5px;margin:12px 0;overflow:hidden}#transitions .track span{display:block;height:100%;margin-left:auto;background:linear-gradient(90deg,var(--a),#283240)}
@container(max-width:520px){nav{display:grid;grid-template-columns:repeat(6,1fr);gap:0;padding:0 6px}nav button{grid-column:span 2;padding:9px 0}nav button:nth-child(n+4){grid-column:span 3}#transitions .line{font-size:13px}}

ha-card{max-width:980px;--dim:#b1bfce}
nav{gap:20px;justify-content:space-between}
nav button{min-height:44px}
button,input[type=range],summary{touch-action:manipulation}
button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--a);outline-offset:3px}
summary{cursor:pointer;font-weight:600}
#studio .stage{min-width:0}#studio .panelTools{min-width:0}
#studio .shelf{margin-top:12px}
#studio #library{width:0;max-width:100%;flex:1}
#studio .stage .map{margin-top:8px}
#board.simple .led span{display:none}#board.simple .led{pointer-events:none}
#board.simple .led:after{inset:23%;border-radius:8px;box-shadow:0 0 16px var(--glow)}
#board.simple .center b{overflow-wrap:anywhere;line-height:1.15;font-size:clamp(16px,5cqw,22px)}
#board .center{gap:9px}
#previewTag{font-size:11px;letter-spacing:1px;color:var(--a)}
#draft{color:var(--a);font-size:12px}
#moves{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#moves button{background:#1b2432;color:#dce4ef;min-width:0;border:1px solid #ffffff0f;border-radius:12px;padding:11px 6px 8px;font-size:13px}
#moves button:before{content:"";display:block;width:74%;height:6px;border-radius:9px;margin:0 auto 7px;background:linear-gradient(90deg,var(--colors))}
#moves button.active{border-color:var(--a);background:#193433;color:#b8f5e8}
#motions{margin-bottom:14px}
#studio .toolsBox{margin-top:0}
#studio .toolsBox .bar{margin:10px 0}
#studio .toolsEdit{margin:14px auto;max-width:372px}
#studio .toolsEdit button{flex:1}
#studio #sceneName,#studio .fields select{display:block;width:100%;max-width:100%;margin:6px 0 0;font-size:14px;padding:11px;height:44px}
#studio .fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
#studio .fields label{min-width:0;color:#bdcadd;font-size:13px}
#saveBox #saveScene{min-height:45px;font-size:15px}
#studio .swatch{min-width:0}
#studio #quickColors{gap:7px}
#fine{margin:12px 0}
#studio #revertColors{padding:7px 10px}
#studio #revertColors:disabled{visibility:hidden}
#studio #colorize{min-height:36px}
#studio #toneMode{padding:7px 10px}
#studio .toolsBox .hint{margin-top:4px}
#studio .center button{min-height:38px}
@container(min-width:681px){.studioGrid{grid-template-columns: .94fr 1.06fr;align-items:start}.stage{position:sticky;top:10px}}
@container(max-width:680px){#studio .fields{grid-template-columns:1fr;gap:8px}#studio .stage .map{max-width:260px}#studio .toolsEdit{margin:10px auto 0}#studio .toolsBox{padding:12px}#studio #moves button{font-size:12px}#studio #motions h3{margin-bottom:8px}nav{gap:0}#studio .shelf{margin-bottom:0}}
@container(min-width:521px) and (max-width:630px){nav button{font-size:12px}}
@container(max-width:380px){#studio .line button{padding:8px 5px}#studio .toolsBox .line{font-size:12px}#studio #moves button{padding:10px 1px}}
#mini{display:none}
@container(max-width:680px){
 #mini{display:flex;gap:2px;background:#111720;padding:9px 0;margin:0 0 7px;position:sticky;top:0;z-index:3}
 #mini i{flex:1;height:10px;border-radius:4px}
}
#studio .fields label{display:flex;flex-direction:column}
#studio #slot{width:100%}
#studio .fields select{display:block}
#studio .toolsBox .swatch.active{outline-color:var(--a)}
#studio #board.simple .led:after{border-radius:50%}
#studio #board.simple .led{cursor:default}
#studio #sceneStatus:empty{display:none}
#studio #library{height:42px}
#saveBox{margin-bottom:14px}
#studio #book{min-width:0;width:0;max-width:100%}.bookTools{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:7px}.bookTools button{padding:10px 5px}#removeBook,#removeSlot{color:#ffb6a3;background:transparent}#archive{margin:10px 0;padding:12px 16px}#archive summary{font-weight:500}#bookMsg{color:var(--a)}
`;
const toggle=(id,title)=>'<label class="line">'+title+'<input type="checkbox" id="'+id+'"></label>';
const slider=(id,title,min=0,max=100,step=1)=>'<label class="line" for="'+id+'">'+title+'<output id="'+id+'Val"></output></label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'">';
function studio(card,add){
 const $=card.$,pick=new Set(all),enc=new TextEncoder(),dec=new TextDecoder();
 let frames,idx=0,dirty=false,raf=0,history=[],lib=[],lastDir="";
 let original=null,editingColor=false,advanced=false,chosen=0,baseTimes=[],backwards=false;
 const auto=()=>{if(!raf&&!advanced&&!$("studio").hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches)$("play").click()};
 const title=()=>$("sceneName").value.trim()||"Без названия";
 function header(){
   $("frameLabel").textContent=advanced?"Кадр "+(idx+1):title();
   $("previewTag").textContent=advanced?"Точная настройка":"Предпросмотр";
   $("reverse").textContent=backwards?"← Назад":"Вперёд →";
   $("rateVal").textContent=($("rate").value/100).toLocaleString("ru-RU")+"×";
   $("rate").disabled=advanced;$("reverse").disabled=advanced;
   $("advanced").textContent=advanced?"Готово":"По кадрам";
   $("fine").hidden=!advanced;
   $("board").classList.toggle("simple",!advanced);
   for(const b of $("moves").children)b.classList.toggle("active",Number(b.dataset.index)===chosen);
 }
 function controls(){
   baseTimes=frames.map(f=>f.ms);
   const maxRate=Math.min(300,Math.max(100,5*Math.floor(Math.min(...baseTimes)/5)));
   $("rate").min=Math.max(25,5*Math.ceil(Math.max(...baseTimes)/500));
   $("rate").max=maxRate;
   backwards=false;$("rate").value=100;
   $("toneMode").selectedIndex=0;mode();
   $("destination").value="";
   const colors=frames.flatMap(f=>f.rgb);
   const peak=p=>Math.max(...p);
   const brightest=colors.reduce((a,b)=>peak(a)>peak(b)?a:b);
   $("headColor").value=peak(brightest)?hex(brightest):"#42dacc";
   advanced=false;pick.clear();all.forEach(i=>pick.add(i));
 }
 $("advanced").onclick=()=>{
   advanced=!advanced;scope(!advanced);draw();auto()
 };
 $("rate").oninput=()=>{
   const value=Number($("rate").value);
   let elapsed=0,used=0;
   frames.forEach((f,i)=>{
     elapsed+=baseTimes[i]*100/value;
     f.ms=Math.min(10000,Math.max(100,50*Math.round((elapsed-used)/50)));
     used+=f.ms
   });
   mark();draw();auto()
 };
 $("reverse").onclick=()=>{
   edit(true);backwards=!backwards;
   frames.reverse();baseTimes.reverse();if(original)original=[...original].reverse();
   idx=0;draw();auto()
 };
 const styles=["#6251ff,#27c4c0,#66fac6","#171923,#9f411b,#ffb048,#fff4ce","#ff7b32,#c93a63,#493675","#10479e,#46fbff,#156bb4","","#152351,#3588fa,#1bc9e1,#193785","#102038,#2d74eb,#d9ffff","#242436,#d48bfa,#242436","#ff706c,#ffc442,#34dfa5,#418cff,#cf65ff","#55fae3,#1e5078,#55fae3"];
 for(const k of [1,6,7,5,0,8,2,3,9]){
   const b=add("moves",["Сияние","Комета","Закат","Прилив","","Озеро","Метеор","Дыхание","Радуга","Две волны"][k],()=>startTemplate(k));
   b.dataset.index=k;b.style.setProperty("--colors",styles[k])
 }
 function startTemplate(k){
   if(dirty&&!discard())return;
   const free=lib.findIndex(x=>!x.count);
   if(free>=0)$("slot").value=free;
   $("library").value="";buttons();template(k);dirty=false;$("draft").textContent="Пример";auto()
 }
 $("blank").onclick=()=>startTemplate(4);
 card.preview=auto;card.stopPreview=stop;

 function scope(whole){
   $("allColors").hidden=!whole;$("frameColors").hidden=whole;

   dots.forEach(b=>b.tabIndex=whole?-1:0);if(!raf)show(frames[idx].rgb)
 }

 function resetPalette(){
   original=null;editingColor=false;$("hue").value=0;$("hueVal").textContent="0°";
   $("revertColors").disabled=true;
 }
 function mode(){
   const k=$("toneMode").selectedIndex;
   $("tailPair").hidden=k!==1;$("headText").textContent=k===1?"Яркие":"Цвет";
   $("colorTools").hidden=k===2;$("hueTools").hidden=k!==2;
   $("paletteHelp").textContent=["Нажми на цвет, чтобы перекрасить все кадры. Яркость точек и движение сохранятся.","Задай цвет ярких и тусклых точек, например головки и хвоста метеора.","Сдвинь все оттенки вместе, сохранив различия между цветами."][k]
 }
 $("toneMode").onchange=mode;mode();resetPalette();
 function recolor(restore=false){
   if(!original)original=structuredClone(frames);
   if(!editingColor)edit(true);
   const k=$("toneMode").selectedIndex,angle=Number($("hue").value);
   $("hueVal").textContent=angle+"°";
   const colors=["headColor","tailColor"].map(id=>$(id).value.slice(1).match(/../g).map(x=>parseInt(x,16)));
   frames.forEach((f,j)=>{f.rgb=original[j].rgb.map(p=>{
     const hi=Math.max(...p),lo=Math.min(...p);
     if(restore||!hi)return p;
     if(k===2){
       if(!angle||hi===lo)return p;
       const [r,g,b]=p,d=hi-lo;
       const h=(hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)+angle/60+12;
       return [0,4,2].map(n=>Math.round(hi-d*Math.max(0,Math.min((h+n)%6,4-(h+n)%6,1))))
     }
     const t=k===1?hi/255:1;
     const mix=colors[0].map((v,c)=>v*t+colors[1][c]*(1-t));
     const peak=Math.max(...mix);
     return peak?mix.map(v=>Math.round(v*hi/peak)):[0,0,0]
   })});
   $("revertColors").disabled=restore;$("undoFrame").disabled=false;
   if(restore)resetPalette();
   if(raf){
     [...$("timeline").children].forEach((el,i)=>el.style.setProperty("--strip","linear-gradient(90deg,"+frames[i].rgb.map(hex).join(",")+")"))
   }else draw()
 }
 $("revertColors").onclick=()=>recolor(true);
 $("colorize").onclick=()=>recolor();
 for(const id of ["headColor","tailColor","hue"]){
   $(id).oninput=()=>{recolor();editingColor=true};
   $(id).onchange=()=>{if(!editingColor)recolor();editingColor=false};
   $(id).onblur=()=>{editingColor=false}
 }
 card.colors.forEach(orig=>{
   const b=orig.cloneNode();b.onclick=()=>{$("headColor").value=b.title;recolor()};$("quickColors").append(b)
 });
 const brush=()=>$("brush").value.slice(1).match(/../g).map(x=>parseInt(x,16));
 const dots=card.dots.map((orig,i)=>{
   const b=orig.cloneNode(true);$("board").append(b);
   b.onclick=()=>{if(!advanced)return;scope(false);if(pick.size===28)pick.clear();pick.has(i)?pick.delete(i):pick.add(i);draw()};
   return b
 });
 [all,...sides,[]].forEach((a,i)=>add("areas",["Все",...names,"Снять"][i],()=>{pick.clear();a.forEach(k=>pick.add(k));draw()}));
 card.colors.forEach(orig=>{const b=orig.cloneNode();b.onclick=()=>{$("brush").value=b.title;paint(brush())};$("swatches").append(b)});
 const mini=all.map(()=>{const el=document.createElement("i");$("mini").append(el);return el});
 function show(rgb){
   dots.forEach((b,i)=>{
     const x=rgb[i],h=hex(x);mini[i].style.background=h;
     b.style.setProperty("--led",h);b.style.setProperty("--glow",h);
     b.style.setProperty("--ink",x[0]*.3+x[1]*.6+x[2]*.1>135?"#08131d":"white");
     b.classList.toggle("active",!raf&&$("allColors").hidden&&pick.size<28&&pick.has(i))
   })
 }
 function stop(){cancelAnimationFrame(raf);raf=0;$("play").textContent="▶ Смотреть"}
 function mark(){dirty=true;$("draft").textContent="Черновик";$("sceneStatus").textContent=""}
 function edit(color=false){
   history.push({idx,frames:structuredClone(frames),original,baseTimes:[...baseTimes],backwards,rate:$("rate").value});
   if(!color)resetPalette();
   if(history.length>25)history.shift();
   mark()
 }
 function paint(rgb){
   if(!pick.size)return;
   edit();pick.forEach(i=>frames[idx].rgb[i]=rgb);draw()
 }
 $("paint").onclick=()=>paint(brush());$("dark").onclick=()=>paint([0,0,0]);$("brush").onchange=()=>paint(brush());
 function draw(){
   stop();
   const f=frames[idx];
   if(advanced){baseTimes=frames.map(f=>f.ms);$("rate").value=100;$("rate").max=Math.min(300,Math.min(...baseTimes))}
   $("count").textContent=frames.length+" / 16";
   header();
   $("chosen").textContent=pick.size+" LED";
   $("cycle").textContent="Цикл · "+(frames.reduce((n,x)=>n+x.ms,0)/1000).toFixed(2)+" с";
   $("durationFrame").value=f.ms;$("durationFrameVal").textContent=f.ms+" мс";$("curve").selectedIndex=f.curve;
   $("copyFrame").disabled=frames.length>=16;$("removeFrame").disabled=frames.length===1;
   $("undoFrame").disabled=!history.length;
   $("timeline").replaceChildren();
   frames.forEach((frame,i)=>{
     const b=add("timeline",i+1,()=>{idx=i;draw()});
     b.style.setProperty("--strip","linear-gradient(90deg,"+frame.rgb.map(hex).join(",")+")");
     b.classList.toggle("active",i===idx)
   });
   show(f.rgb)
 }
 $("play").onclick=()=>{
   if(raf)return draw();
   const start=performance.now(),period=frames.reduce((n,f)=>n+f.ms,0);
   $("play").textContent="Ⅱ Пауза";
   const tick=stamp=>{
     if(!card.isConnected||$("studio").hidden)return draw();
     let at=Math.max(0,stamp-start)%period,i=0;
     while(at>=frames[i].ms)at-=frames[i++].ms;
     const a=frames[i],b=frames[(i+1)%frames.length],x=at/a.ms,t=[x*x*(3-2*x),x,0][a.curve];
     if(advanced)$("frameLabel").textContent="Кадр "+(i+1);
     [...$("timeline").children].forEach((el,k)=>el.classList.toggle("active",i===k));
     show(a.rgb.map((p,j)=>p.map((v,k)=>Math.round(((1-t)*v**1.6+t*b.rgb[j][k]**1.6)**.625))));
     idx=i;raf=requestAnimationFrame(tick)
   };
   raf=requestAnimationFrame(tick)
 };
 $("copyFrame").onclick=()=>{edit();frames.splice(idx+1,0,structuredClone(frames[idx]));idx++;draw()};
 $("removeFrame").onclick=()=>{edit();frames.splice(idx,1);idx=Math.max(0,idx-1);draw()};
 $("undoFrame").onclick=()=>{const snapshot=history.pop();({frames,idx,original,baseTimes,backwards}=snapshot);$("rate").value=snapshot.rate;editingColor=false;$("revertColors").disabled=!original;mark();draw()};
 for(const [id,d] of [["shiftL",1],["shiftR",27]])$(id).onclick=()=>{edit();frames[idx].rgb=all.map(i=>frames[idx].rgb[(i+d)%28]);draw()};

 $("durationFrame").oninput=()=>{$("durationFrameVal").textContent=$("durationFrame").value+" мс"};
 $("durationFrame").onchange=()=>{edit();frames[idx].ms=Number($("durationFrame").value);draw()};
 $("curve").onchange=()=>{edit();frames[idx].curve=$("curve").selectedIndex;draw()};
 $("sceneName").oninput=()=>{mark();header()};
 function template(k){
   chosen=k;const count=[12,14,4,14,1,16,16,12,16,14][k];
   frames=Array.from({length:count},(_,j)=>({ms:[700,180,1600,340,500,450,125,400,300,250][k],curve:k===1||k===3||k>=5?1:0,rgb:all.map(i=>{
     const x=(i/28-j/count+1)%1;
     const u=.5+.5*Math.cos(x*2*Math.PI),v=.5+.5*Math.cos((2*x+j/count)*2*Math.PI);
     if(k===0)return [122*v*v,22+210*u,120+117*v].map(Math.round);
     if(k===1)return [255,163,65].map(c=>Math.round(c*Math.exp(-((28-28*x)%28)/3)));
     if(k===2)return [[255,69,26],[255,160,52],[153,32,115],[54,22,130]][j];
     if(k===3)return [8,42+190*u*u,115+138*u].map(Math.round);
     if(k===5){
       const a=2*Math.PI*i/28,t=2*Math.PI*j/count;
       const ripple=.5+.25*Math.sin(a*2+t)+.25*Math.sin(3*a-2*t);
       const light=ripple**1.5;
       return [5+42*light,22+196*light,78+177*ripple].map(Math.round)
     }
     if(k===6){
       const d=(j*28/count-i+28)%28;
       const head=Math.exp(-.5*Math.min(d,28-d)**2);
       const tail=Math.exp(-d/4.2)*(.86+.14*Math.cos(i*7+j*Math.PI/4));
       return [180*head,170*head+70*tail,255*Math.max(head,tail)].map(Math.round)
     }
     if(k===7)return [198,118,255].map(c=>Math.round(c*(.12+.88*(.5+.5*Math.cos(j/count*2*Math.PI)))));
     if(k===8)return [0,1,2].map(c=>Math.round(255*Math.max(0,Math.cos((x-c/3)*Math.PI*2))));
     if(k===9)return [65,245,219].map(c=>Math.round(c*(.04+.96*(.5+.5*Math.cos(4*Math.PI*x))**3)));
     return [0,0,0]
   })}));
   $("sceneName").value=k===4?"":$("template").options[k+1].text;
   idx=0;history=[];resetPalette();controls();advanced=k===4;scope(!advanced);mark();draw()
 }
 const discard=()=>!dirty||confirm("Заменить несохранённый черновик?");
 $("template").onchange=()=>{const k=$("template").selectedIndex-1;$("template").selectedIndex=0;if(k>=0&&discard())template(k)};
 template(0);dirty=false;$("draft").textContent="Пример";

 const slot=()=>Number($("slot").value);
 $("goStudio").onclick=()=>card.shadowRoot.querySelector('[data-tab="studio"]').click();
 const seconds=ms=>(ms/1000).toLocaleString("ru-RU",{maximumFractionDigits:2})+" с";
 function timing(i){
   const hold=Number($("hold"+i).value),fade=Number($("fade"+i).value);
   $("hold"+i+"Val").textContent=seconds(hold);
   $("fade"+i+"Val").textContent=fade?seconds(fade):"Сразу";
   $("intensity"+i+"Val").textContent=$("intensity"+i).value+"%";
   $("total"+i).textContent=$("timing"+i).disabled?"Выкл":seconds(hold+fade);
   $("blend"+i).style.width=(100*fade/(hold+fade))+"%"
 }
 for(const i of [0,1]){
   const k="transition"+i;
   $(k).onchange=()=>{
     const option=$(k).value;
     card.run(async()=>{await card.send(k,"select_option",{option});await card.wait(()=>card.state(k)===option)})
   };
   for(const name of ["hold","fade","intensity"]){
     const key=name+i;
     $(key).oninput=()=>timing(i);
     $(key).onchange=()=>{
       const value=Number($(key).value);
       card.run(async()=>{await card.send(key,"set_value",{value});await card.wait(()=>Number(card.state(key))===value)})
     }
   }
   $("test_transition"+i).onclick=()=>card.run(()=>card.send("test_transition"+i,"press"))
 }
 function buttons(){
   const i=slot();
   $("openScene").disabled=$("removeSlot").disabled=!$("library").value;
   $("saveScene").disabled=lib.length!==16;
   $("saveScene").textContent=($("destination").value?"Сохранить и применить":"Сохранить")+(lib[i]?.count?" вместо «"+lib[i].name+"»":"")
 }
 $("slot").onchange=buttons;$("library").onchange=buttons;$("destination").onchange=buttons;
 async function exchange(i,page,payload=""){
   const token=1+Math.floor(Math.random()*2000000000),tag=token+":";
   await card.h.callService("esphome",card.cfg.unit.base+"scene",{slot:i,page,token,payload});
   await card.wait(()=>card.state("reply")?.startsWith(tag));
   const result=card.state("reply").slice(tag.length);
   if(result==="error")throw Error("Sonoff не принял пресет. Проверь ячейку и повтори.");
   return result
 }
 const userKey="tx_studio_"+card.cfg.unit.key;
 let book=[];
 const message=t=>$("bookMsg").textContent=t;
 function encodeScene(){
   const name=title(),bytes=enc.encode(name);
   if(bytes.length>30)throw Error("Название слишком длинное. Уместится до 15 русских букв.");
   const data=new Uint8Array(32+86*frames.length);data.set([1,frames.length]);data.set(bytes,2);
   frames.forEach((f,j)=>data.set([f.ms/50,f.curve,...f.rgb.flat()],32+j*86));
   return btoa(String.fromCharCode(...data))
 }
 card.exchangeTx=exchange;card.decodeTx=decodeScene;
 function decodeScene(value){
   if(typeof value!=="string"||value.length>1880)throw Error("Неверный размер анимации");
   const data=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
   if(data[0]!==1||!data[1]||data[1]>16||data.length!==32+data[1]*86)throw Error("Неизвестный формат анимации");
   const name=new TextDecoder("utf-8",{fatal:true}).decode(data.slice(2,32)).replace(/\0+$/,"");
   if(!name.trim()||name.includes("\0"))throw Error("Некорректное имя анимации");
   const list=[];
   for(let p=32;p<data.length;p+=86){
     if(data[p]<2||data[p]>200||data[p+1]>2)throw Error("Неверное время или тип перехода");
     list.push({ms:data[p]*50,curve:data[p+1],rgb:all.map(k=>[...data.slice(p+2+k*3,p+5+k*3)])})
   }
   return {name,list,value}
 }
 function chooseFree(){
   const free=lib.findIndex(x=>!x.count);
   $("slot").selectedIndex=free;buttons();
   if(free<0)message("Нет свободных мест. Выбери замену вручную или сохрани в HA.")
 }
 function openCopy(entry){
   frames=entry.list;idx=0;history=[];resetPalette();chosen=-1;controls();scope(true);mark();
   $("sceneName").value=entry.name;$("library").value="";chooseFree();draw();auto()
 }
 const ws=(type,data={})=>card.h.callWS({type:"frontend/"+type+"_user_data",key:userKey,...data});
 async function refreshBook(){
   const {value}=await ws("get");
   book=(value??[]).map(decodeScene);
   $("book").replaceChildren(...book.map((item,i)=>new Option(item.name,i)));
   if(!book.length)$("book").add(new Option("Пока пусто",""));
   $("loadBook").disabled=$("removeBook").disabled=!book.length
 }
 $("archive").ontoggle=()=>{if($("archive").open)card.run(refreshBook)};
 $("toBook").onclick=()=>card.run(async()=>{
   const value=encodeScene(),name=title();
   await refreshBook();
   const existing=book.findIndex(v=>v.name===name);
   if(existing>=0&&!confirm("Обновить «"+name+"» в библиотеке HA?"))return;
   const values=book.map(o=>o.value);
   values[existing<0?values.length:existing]=value;
   await ws("set",{value:values});await refreshBook();
   $("book").selectedIndex=book.findIndex(o=>o.value===value);
   message("Сохранено в HA · "+name)
 });
 $("loadBook").onclick=()=>{if(discard()){message("Открыта копия из HA");openCopy(structuredClone(book[$("book").selectedIndex]))}};
 $("duplicate").onclick=()=>{
   let name=title();
   while(enc.encode(name+" 2").length>30)name=Array.from(name).slice(0,-1).join("");
   $("sceneName").value=name+" 2";$("library").value="";mark();message("Копия готова к сохранению");chooseFree();header()
 };
 $("removeBook").onclick=()=>card.run(async()=>{
   const item=book[$("book").selectedIndex];
   if(!confirm("Удалить «"+item.name+"» только из библиотеки HA?"))return;
   await refreshBook();await ws("set",{value:book.filter(x=>x.value!==item.value).map(x=>x.value)});
   await refreshBook();message("Удалено из HA")
 });
 $("removeSlot").onclick=()=>card.run(async()=>{
   const i=Number($("library").value);
   if([0,1].some(b=>$("assign"+b).selectedIndex===i+4||$("transition"+b).selectedIndex===i+1))throw Error("Пресет используется. Сначала смени его в подсветке или переходах.");
   if(!confirm("Очистить место "+(i+1)+" на выключателе? Удалится «"+lib[i].name+"»."))return;
   await exchange(i,-1,btoa(String.fromCharCode(1,...new Uint8Array(31))));
   await card.wait(()=>lib[i]?.count===0);
   $("library").value="";buttons();message("Место "+(i+1)+" освобождено")
 });
 $("exportOne").onclick=()=>card.run(async()=>{
   const json=JSON.stringify({format:"tx-animation-1",scene:encodeScene()});
   const link=document.createElement("a");
   link.href=URL.createObjectURL(new Blob([json],{type:"application/json"}));
   link.download=title()+".json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 });
 $("importOne").onclick=()=>$("jsonFile").click();
 $("jsonFile").onchange=()=>card.run(async()=>{
   const file=$("jsonFile").files[0];$("jsonFile").value="";
   if(!file||!discard())return;
   if(file.size>8192)throw Error("Нужен JSON одной анимации");
   const value=JSON.parse(await file.text());
   if(value?.format!=="tx-animation-1")throw Error("Выбери файл анимации TX Ultimate");
   const entry=decodeScene(value.scene);message("Файл открыт в редакторе");openCopy(entry)
 });
 $("saveScene").onclick=()=>{
   const i=slot(),name=title();
   if($("slot").selectedIndex<0){$("sceneStatus").textContent="Выбери место для сохранения";return}
   if(lib[i].count&&!confirm("Заменить «"+lib[i].name+"»? Изменения появятся во всех профилях с этим пресетом."))return;
   card.run(async()=>{
     const encoded=encodeScene();
     $("sceneStatus").textContent="Сохранение…";
     if(await exchange(i,-1,encoded)!=="ok")throw Error("Нет подтверждения записи");
     await card.wait(()=>lib[i]?.name===name&&lib[i].count===frames.length);
     $("library").value=i;buttons();
     dirty=false;$("draft").textContent="Сохранено";
     const dest=$("destination").value;
     if(dest){
       const option=card.h.states[card.id(dest)].attributes.options[i+(dest.startsWith("fx")?4:1)];
       $("sceneStatus").textContent="Сохранено. Назначаю…";
       await card.send(dest,"select_option",{option});await card.wait(()=>card.state(dest)===option)
     }
     $("sceneStatus").textContent=dest?"Готово · "+$("destination").selectedOptions[0].text:"Сохранено на выключателе"
   })
 };
 $("openScene").onclick=()=>{
   if(!discard())return;
   card.run(async()=>{
     const i=Number($("library").value),entry=lib[i],loaded=[];stop();
     for(let j=0;j<entry.count;j+=2){
       $("sceneStatus").textContent="Загрузка · "+(j+1)+" / "+entry.count;
       const data=Uint8Array.from(atob(await exchange(i,j/2)),c=>c.charCodeAt(0));
       if(data.length!==86*Math.min(2,entry.count-j))throw Error("Размер кадра не совпал");
       for(let p=0;p<data.length;p+=86)loaded.push({ms:data[p]*50,curve:data[p+1],rgb:all.map(k=>[...data.slice(p+2+k*3,p+5+k*3)])})
     }
     frames=loaded;idx=0;history=[];resetPalette();chosen=-1;controls();scope(true);dirty=false;$("draft").textContent="Из памяти";
     $("sceneName").value=entry.name;$("sceneStatus").textContent="Можно изменить и сохранить как копию."; $("slot").value=i;buttons();draw();auto()
   })
 };
 for(const bank of [0,1])$("assign"+bank).onchange=()=>{
   const option=$("assign"+bank).value;
   card.run(async()=>{await card.send("fx"+bank,"select_option",{option});await card.wait(()=>card.state("fx"+bank)===option)})
 };
 return ()=>{
   const pages=["dirA","dirB","dirC","dirD"].map(k=>card.state(k)),dir=pages.join("");
   if(lastDir!==dir){
     lastDir=dir;const current=$("slot").value,wasEmpty=!lib[current]?.count;
     lib=pages.every(p=>/^S1([A-Za-z0-9+/]{43}=){4}$/.test(p))?pages.flatMap(p=>p.slice(2).match(/.{44}/g).map(word=>{
       const a=Uint8Array.from(atob(word),c=>c.charCodeAt(0));
       return {count:a[1],name:dec.decode(a.slice(2)).replace(/\0+$/,"")}
     })):[];
     const selected=$("library").value;
     $("library").replaceChildren(new Option("Мои анимации · "+lib.filter(x=>x.count).length+" из 16",""),...lib.flatMap((x,i)=>x.count?[new Option(x.name,i)]:[]));
     if(selected)$("library").value=selected;
     $("slot").replaceChildren(...lib.map((x,i)=>new Option(x.count?"Заменить · "+x.name:"Новое место "+(i+1),i)));
     if(current&&(card.busy||!wasEmpty||!lib[current]?.count))$("slot").value=current;else $("slot").selectedIndex=Math.max(0,lib.findIndex(x=>!x.count));
     buttons()
   }
   for(const i of [0,1]){
     const key="transition"+i,sel=$(key),entity=card.h.states[card.id(key)];
     const options=entity?.attributes.options||[],version=dir+"|"+options.join("/");
     if(sel.dataset.version!==version){
       sel.dataset.version=version;
       sel.replaceChildren(...options.map((value,j)=>{
         const item=lib[j-1],o=new Option(j?j+" · "+(item?.name||"Свободно"):"Без эффекта",value);
         o.disabled=j>0&&!item?.count;return o
       }))
     }
     sel.value=entity?.state||"";
     sel.disabled=sel.selectedIndex<0;
     $("timing"+i).disabled=sel.selectedIndex<1||!lib[sel.selectedIndex-1]?.count;
     for(const name of ["hold","fade","intensity"]){
       const k=name+i;
       if(card.shadowRoot.activeElement!==$(k))$(k).value=card.state(k)
     }
     timing(i)
   }
   for(const [id,b] of [["assign0",0],["assign1",1],["effect",card.bank]]){
     const fx=card.h.states[card.id("fx"+b)],s=$(id);
     const opts=fx?.attributes.options||[];
     const version=dir+"|"+opts.join("/");
     if(s.dataset.version!==version){
       s.dataset.version=version;
       s.replaceChildren(...opts.map((x,i)=>{
         const item=lib[i-4],o=new Option(i<4?x:(i-3)+" · "+(item?.name||"Свободно"),x);
         o.disabled=i>=4&&!item?.count;return o
       }))
     }
     s.value=fx?.state||""
   }
 }
}



function extras(card){
 const $=card.$,state=k=>card.state(k),entity=k=>card.h.states[card.id(k)],svc=(key,data)=>card.h.callService("esphome",card.cfg.unit.base+key,data);
 const fail=msg=>{throw Error(msg)},num=k=>Number($(k).value),checked=k=>Number($(k).checked),color=k=>parseInt($(k).value.slice(1),16),rgb=n=>"#"+n.toString(16).padStart(6,"0");
 const saveUser=(key,value)=>card.h.callWS({type:"frontend/set_user_data",key,value}),readUser=async key=>(await card.h.callWS({type:"frontend/get_user_data",key})).value??[];
 const task=(id,fn)=>$(id).onclick=()=>card.run(fn);
 const validInt=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const dailyKeys=["enabled","start_min","end_min","dim","color","quiet","night_color","wake","level"];
 const dailyValid=x=>Array.isArray(x)&&x.length===9&&x[1]!==x[2]&&x.every((n,i)=>validInt(n,0,[1,1439,1439,100,16777215,100,1,1,100][i]));
 const timeString=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,"0")).join(":");
 const mins=k=>$(k).valueAsNumber/60000;
 let seenDaily,seenHealth,seenSlots;
 function showNight(){
  $("nightFields").hidden=!$("nightOn").checked;
  $("nightPicker").hidden=!$("overrideNight").checked;
  for(const k of ["dim","quiet","noticeLevel"])$(k+"Out").value=$(k).value+"%";
 }
 $("nightMenu").oninput=showNight;
 async function applyDaily(x){
  if(!dailyValid(x))fail("Проверь время начала и окончания. Они должны отличаться.");
  await svc("daily",Object.fromEntries(dailyKeys.map((k,i)=>[k,x[i]])));
  await card.wait(()=>state("daily")===x.join(","))
 }
 task("saveNight",async()=>{
  await applyDaily([checked("nightOn"),mins("nightStart"),mins("nightEnd"),num("dim"),color("nightColor"),num("quiet"),checked("overrideNight"),checked("wake"),num("noticeLevel")]);
  $("nightHint").textContent="Настройки сохранены на панели"
 });
 function update(){
  const sp=entity("speech")?.attributes;
  if(card.shadowRoot.activeElement!==$("noticeVol")){
   $("noticeVol").value=Math.round(100*(sp?.volume_level??0));$("noticeVol").oninput()
  }
  $("noticeMute").textContent=sp?.is_volume_muted?"Плеер выключен. Включи звук в разделе «Звук».":"Общая для речи, файлов и сигналов уведомлений.";
  const raw=state("daily"),daily=raw?.split(",").map(Number);
  if(seenDaily!==raw&&dailyValid(daily)){
   seenDaily=raw;
   $("nightOn").checked=!!daily[0];$("nightStart").value=timeString(daily[1]);$("nightEnd").value=timeString(daily[2]);
   $("dim").value=daily[3];$("nightColor").value=rgb(daily[4]);$("quiet").value=daily[5];
   $("overrideNight").checked=!!daily[6];$("wake").checked=!!daily[7];$("noticeLevel").value=daily[8];showNight()
  }
  const health=state("health");
  if(health!==seenHealth){
   seenHealth=health;
   const [sec,db,temp,reason,free,low,night,sync,mode,left]=(health||"").split(",").map(Number);
   const reasons=["Неизвестно","Подача питания","Внешний сброс","Перезапуск ПО","Ошибка программы","Контроль прерываний","Зависание задачи","Сторожевой таймер","Пробуждение","Просадка питания","Сброс через SDIO","USB","JTAG","Сбой питания","Блокировка"];
   $("health").replaceChildren();
   const fmt=n=>Math.round(n/1024)+" КБ";
   for(const [k,v] of [["Связь Wi-Fi",Number.isFinite(db)?db+" дБм":"—"],["Чип ESP32",Number.isFinite(temp)?temp+" °C":"Нет данных"],["Без перезагрузки",Number.isFinite(sec)?Math.floor(sec/86400)+" д "+Math.floor(sec/3600)%24+" ч "+Math.floor(sec/60)%60+" мин":"—"],["Причина запуска",reasons[reason]||"—"],["Свободно ОЗУ",free?fmt(free):"—"],["Минимум с запуска",low?fmt(low):"—"],["Сейчас",!sync?"Жду время HA":night?"Ночь":"День"],["Оповещение",mode===4?"Таймер":mode?"Активно":"Нет"]]){
    const d=document.createElement("div"),b=document.createElement("b");b.textContent=v;d.append(k,b);$("health").append(d)
   }
   $("timerHint").textContent=mode===4?"Осталось около "+Math.ceil(left/60)+" мин":"";
  }
  const slots=$("library");
  const sig=slots.innerHTML;
  if(seenSlots!==sig){
   seenSlots=sig;
   const sel=$("noticeScene"),cur=sel.value;
   sel.replaceChildren(...Array.from(slots.options).filter(o=>o.value!=="").map(o=>new Option(o.text,Number(o.value)+1)));
   if([...sel.options].some(o=>o.value===cur))sel.value=cur
  }
 }
 const stopData={kind:0,color:0,seconds:1,scene:0,tone:0,buzz:false};
 task("startTimer",async()=>{
  if(!validInt(num("timerMin"),1,1440))fail("Укажи от 1 до 1440 минут");
  await svc("notice",{...stopData,kind:4,seconds:num("timerMin")*60,color:color("timerColor")});
  $("timerHint").textContent="Таймер запущен"
 });
 task("cancelTimer",()=>svc("notice",stopData));
 task("stopNotice",async()=>{
  await svc("notice",stopData);
  if(state("speech")==="playing")await card.send("speech","media_stop")
 });

 const uid=card.cfg.unit.key,scriptPrefix="tx"+uid+"_",clipPrefix="tx"+uid+".";
 const folder="media-source://media_source/local/tx-ultimate",scriptsKey=scriptPrefix+"notices16",bookKey="tx_studio_"+uid;
 const format="tx-"+uid+"-16";
 let tracks=[],notices=[],pcm,localUrl;
 const mediaName=id=>id.slice(folder.length+1),pretty=id=>mediaName(id).slice(clipPrefix.length).replace(/-\d{13}\.wav$/,"");
 const belongs=id=>typeof id==="string"&&id.startsWith(folder+"/"+clipPrefix)&&/^[\p{L}\p{N} _-]{1,60}-\d{13}\.wav$/u.test(mediaName(id).slice(clipPrefix.length));
 async function refreshSounds(){
  const data=await card.h.callWS({type:"media_source/browse_media",media_content_id:folder}).catch(()=>({children:[]}));
  tracks=data.children.map(o=>o.media_content_id).filter(belongs).sort((a,b)=>a.localeCompare(b,"ru"));
  for(const id of ["track","sounds"]){
   const el=$(id),v=el.value;
   el.replaceChildren(...tracks.map(id=>new Option(pretty(id),id)));
   if(tracks.includes(v))el.value=v;
   if(!tracks.length)el.add(new Option("Пока нет записей",""))
  }
  $("openSound").disabled=$("deleteSound").disabled=!tracks.length;
 }
 async function fileOf(id){
  const res=await card.h.fetchWithAuth("/media/local/tx-ultimate/"+encodeURIComponent(mediaName(id)));
  if(!res.ok)fail("Не удалось открыть запись HA");
  return res.blob()
 }
 async function putFile(name,blob){
  const body=new FormData();body.append("media_content_id",folder);body.append("file",blob,name);
  const res=await card.h.fetchWithAuth("/api/media_source/local_source/upload",{method:"POST",body});
  if(!res.ok)fail("Проверь, что есть папка /media/tx-ultimate и права на загрузку медиа.");
  return (await res.json()).media_content_id
 }
 async function editAudio(file,title){
  if(file.size>32*1024*1024)fail("Выбери запись до 32 МБ");
  const ctx=new OfflineAudioContext(1,1,16000);
  const src=await ctx.decodeAudioData(await file.arrayBuffer());
  const dest=new OfflineAudioContext(1,src.length,16000),node=dest.createBufferSource();
  node.buffer=src;node.connect(dest.destination);node.start();
  pcm=(await dest.startRendering()).getChannelData(0);
  $("cutFrom").value=0;$("cutTo").value=Math.min(60,src.duration).toFixed(2);
  $("audioTitle").value=title.slice(0,60);$("trim").hidden=false;
  $("soundHint").textContent="Длина "+src.duration.toFixed(2)+" с. Выбери до минуты для HA или до 1,5 с для касания.";
  $("localPlayer").pause();$("localPlayer").removeAttribute("src");$("localPlayer").load()
 }
 function cut(max){
  const a=Math.round(num("cutFrom")*16000),b=Math.min(pcm.length,Math.round(num("cutTo")*16000));
  if(!validInt(a,0,b-160)||b-a>16000*max)fail("Выбери начало и конец фрагмента длиной до "+String(max).replace(".",",")+" с");
  const n=b-a,buf=new ArrayBuffer(44+n*2),view=new DataView(buf);
  new Uint8Array(buf).set(new TextEncoder().encode("RIFF    WAVEfmt                     data"));
  for(const [off,v] of [[4,36+n*2],[16,16],[24,16000],[28,32000],[40,n*2]])view.setUint32(off,v,true);
  for(const [off,v] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(off,v,true);
  for(let i=0;i<n;i++)view.setInt16(44+2*i,Math.round(32767*Math.min(1,i/48,(n-1-i)/80)*Math.max(-1,Math.min(1,pcm[i+a]))),true);
  return new Blob([buf],{type:"audio/wav"})
 }
 $("soundShelf").ontoggle=()=>{if($("soundShelf").open)card.run(refreshSounds)};
 $("sourceAudio").onchange=()=>{const f=$("sourceAudio").files[0];if(f)card.run(()=>editAudio(f,f.name.replace(/\.[^.]*$/,"")))};
 task("openSound",async()=>{const id=$("sounds").value;await editAudio(await fileOf(id),pretty(id))});
 task("playCut",async()=>{
  const player=$("localPlayer");if(localUrl)URL.revokeObjectURL(localUrl);
  player.src=localUrl=URL.createObjectURL(cut(60));await player.play()
 });
 task("addSound",async()=>{
  const name=$("audioTitle").value.replace(/[^\p{L}\p{N} _-]/gu,"").trim();
  if(!name)fail("Дай записи название");
  const id=await putFile(clipPrefix+name+"-"+Date.now()+".wav",cut(60));
  await refreshSounds();$("sounds").value=$("track").value=id;$("soundHint").textContent="Готово. Запись можно выбрать в уведомлениях."
 });
 task("deleteSound",async()=>{
  const id=$("sounds").value;
  if((await readUser(scriptsKey)).some(s=>s.file===id))fail("Сначала смени звук в уведомлении, где он используется");
  if(!confirm("Удалить «"+pretty(id)+"» из HA? В других автоматизациях запись тоже перестанет работать."))return;
  await card.h.callWS({type:"media_source/local_source/remove",media_content_id:id});await refreshSounds()
 });
 for(const i of [0,1])task("cut"+i,async()=>{
  const file=cut(1.5);
  if(Number(state("clips").split(",")[i])&&!confirm("Заменить твой файл на выключателе?"))return;
  await card.upload(i,file);$("soundHint").textContent="Фрагмент сохранён на панели"
 });

 const templates=[
 ["Звонок в дверь",2,0x32bcff,5,"4","",false],
 ["Протечка",3,0xff351f,12,"speech","Обнаружена протечка",true],
 ["Стирка завершена",2,0x25ef96,8,"speech","Стирка завершена",false],
 ["Нет сети",1,0xff8910,15,"0","",false],
 ["Рассвет",5,0xff994a,300,"0","",false]];
 for(let i=1;i<=7;i++)$("chime").add(new Option("Sonoff "+i,String(i)));
 $("noticeVol").oninput=()=>$("noticeVolVal").textContent=num("noticeVol")+"%";
 $("noticeVol").onchange=()=>card.run(()=>card.send("speech","volume_set",{volume_level:num("noticeVol")/100}));
 function fields(){
  $("noticeSoundLevel").hidden=$("chime").value==="0";
  let k=$("kind").selectedIndex,j=$("chime").value;
  $("sceneLine").hidden=k!==6;$("colorLine").hidden=!k||k===6;$("noticeTime").hidden=!k;
  $("fileLine").hidden=j!=="file";$("speechLine").hidden=j!=="speech";
  $("delNotice").hidden=!$("savedNotice").value
 }
 $("kind").onchange=$("chime").onchange=fields;
 function fill({name,kind,color,seconds,chime,text,buzz,file,scene}){
  $("noticeName").value=name;$("kind").selectedIndex=kind;$("noticeColor").value=rgb(color);
  $("units").value=seconds%60?"1":"60";$("seconds").value=seconds/num("units");
  $("chime").value=chime;$("words").value=text;$("noticeBuzz").checked=buzz;
  if(file)$("track").value=file;
  if(scene)$("noticeScene").value=scene;
  fields()
 }
 function example(i){
  const [name,kind,color,seconds,chime,text,buzz]=templates[i];
  $("savedNotice").value="";fill({name,kind,color,seconds,chime,text,buzz});
  $("noticeHint").textContent="Сохрани в HA, чтобы запускать из автоматизаций."
 }
 card.shadowRoot.querySelectorAll("[data-eg]").forEach(b=>b.onclick=()=>example(+b.dataset.eg));
 example(0);
 function refreshList(id){
  $("savedNotice").replaceChildren(new Option("Новое уведомление",""),...notices.map(x=>new Option(x.name,x.id)));
  $("savedNotice").value=id||"";fields()
 }
 $("savedNotice").onchange=()=>{
  const item=notices.find(x=>x.id===$("savedNotice").value);
  if(!item)return example(0);
  fill(item);$("noticeHint").textContent="Сценарий HA · Sonoff · "+card.cfg.label+" — "+item.name
 };
 card.openNotices=()=>card.run(async()=>{
  const id=$("savedNotice").value;
  await refreshSounds();notices=await readUser(scriptsKey);refreshList(id)
 });
 function validateNotice(n){
  if(!new RegExp("^"+scriptPrefix+"[0-9]{13}$").test(n.id)||typeof n.name!=="string"||!n.name.trim()||n.name.length>50||!validInt(n.kind,0,6)||!validInt(n.color,0,16777215)||!validInt(n.seconds,1,86400)||typeof n.buzz!=="boolean"||!validInt(n.scene,n.kind===6?1:0,16)||!["speech","file","0","1","2","3","4","5","6","7"].includes(n.chime))fail("Проверь название, длительность и выбранную анимацию");
  if(n.chime==="speech"&&(typeof n.text!=="string"||!n.text.trim()||n.text.length>240||/\{[\{%#]/.test(n.text)))fail("Введи обычный текст без шаблонов HA");
  if(n.chime==="file"&&!belongs(n.file))fail("Выбери запись в библиотеке звуков");
  if(!n.kind&&!n.buzz&&n.chime==="0")fail("Выбери подсветку, звук или вибрацию")
 }
 function draft(){
  const kind=$("kind").selectedIndex,chime=$("chime").value;
  const n={id:$("savedNotice").value||scriptPrefix+Date.now(),name:$("noticeName").value.trim(),kind,color:color("noticeColor"),seconds:kind?num("seconds")*num("units"):1,scene:kind===6?num("noticeScene"):0,chime,text:chime==="speech"?$("words").value.trim():"",file:chime==="file"?$("track").value:"",buzz:$("noticeBuzz").checked};
  validateNotice(n);return n
 }
 function sequence(n){
  const {kind,color,seconds,scene,buzz}=n,player=card.id("speech");
  const steps=[{action:"esphome."+card.cfg.unit.base+"notice",data:{kind,color,seconds,scene,tone:Number(n.chime)||0,buzz}}];
  if(n.chime==="speech")steps.push({action:"tts.speak",data:{entity_id:card.voice,media_player_entity_id:player,message:n.text}});
  if(n.chime==="file")steps.push({action:"media_player.play_media",data:{entity_id:player,media_content_type:"music",media_content_id:n.file,announce:true}});
  return steps
 }
 const route=id=>"config/script/config/"+id;
 async function saveScript(n){
  const cfg={alias:"Sonoff · "+card.cfg.label+" — "+n.name,mode:"restart",icon:"mdi:bell-ring-outline",sequence:sequence(n)};
  await card.h.callApi("POST",route(n.id),cfg)
 }
 task("tryNotice",async()=>{
  for(const s of sequence(draft()))await card.h.callService(...s.action.split("."),s.data)
 });
 task("saveNotice",async()=>{
  const n=draft(),list=await readUser(scriptsKey);
  if(list.some(x=>x.id!==n.id&&x.name===n.name))fail("Такое имя уже есть. Выбери его в списке или дай другое название.");
  await saveScript(n);
  notices=[...list.filter(x=>x.id!==n.id),n];await saveUser(scriptsKey,notices);
  refreshList(n.id);$("noticeHint").textContent="Готово. В автоматизации добавь действие «Сценарий» и выбери «Sonoff · "+card.cfg.label+" — "+n.name+"»."
 });
 task("delNotice",async()=>{
  const id=$("savedNotice").value;
  if(!confirm("Удалить сценарий из HA? В автоматизациях он перестанет работать."))return;
  await card.h.callApi("DELETE",route(id));
  notices=(await readUser(scriptsKey)).filter(x=>x.id!==id);await saveUser(scriptsKey,notices);refreshList();example(0)
 });

 const knobs=["speed0","speed1","intensity0","intensity1","hold0","hold1","fade0","fade1","duration","volume"];
 const picks=["tone0","tone1","transition0","transition1","fx0","fx1","editBank","editZone"],toggles=["audio","remote","motor"];
 const hint=t=>$("copyHint").textContent=t;
 const binary=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const clipSizes=()=>state("clips").split(",").slice(0,2).map(Number);
 function validate(b){
  if(b.format!==format||!dailyValid(b.daily)||b.maps.length!==2||b.scenes.length!==16||b.clips.length!==2||!Array.isArray(b.media)||!Array.isArray(b.notices)||!Array.isArray(b.book))fail("Это не резервная копия этой панели");
  for(const s of b.maps){
   const parts=decode(s);
   if(!parts?.[0]||parts.map(pack).join("")!==s.slice(3))fail("Повреждён профиль подсветки")
  }
  for(const s of [...b.scenes.filter(s=>s!==null),...b.book])card.decodeTx(s);
  for(const k of knobs){
   const {min,max,step}=entity(k).attributes,v=b.settings[k];
   if(!Number.isFinite(v)||v<min||v>max||(v-min)%step!==0)fail("Неверная настройка "+k)
  }
  for(const k of picks)if(!entity(k).attributes.options.includes(b.settings[k]))fail("Недоступен вариант "+k);
  for(const k of toggles)if(!["on","off"].includes(b.settings[k]))fail("Повреждена настройка "+k);
  if(!(b.speech.volume>=0&&b.speech.volume<=1&&Number.isFinite(b.speech.volume))||typeof b.speech.mute!=="boolean")fail("Проверь настройки плеера");
  for(const c of b.clips){const n=atob(c).length;if(n>48000||n%2)fail("Неверная длина звука касания")}
  for(const {id,data} of b.media){
   if(!belongs(id)||data.length>2560060||!atob(data).startsWith("RIFF"))fail("Повреждена запись HA")
  }
  for(const n of b.notices)validateNotice(n)
 }
 async function collect(){
  const settings=Object.fromEntries([...knobs,...picks,...toggles].map(k=>[k,knobs.includes(k)?Number(state(k)):state(k)]));
  const attr=entity("speech").attributes,speech={volume:attr.volume_level,mute:attr.is_volume_muted};
  const maps=[state("map0"),state("map1")],daily=state("daily").split(",").map(Number),scenes=[],clips=[],media=[];
  const directory=()=>["dirA","dirB","dirC","dirD"].flatMap(k=>state(k).slice(2).match(/.{44}/g));
  const headers=directory();
  for(const [i,s] of headers.entries()){
   hint("Читаю анимации · "+(i+1)+" из 16");
   let raw=atob(s);const n=raw.charCodeAt(1);
   for(let j=0;j<n;j+=2)raw+=atob(await card.exchangeTx(i,j/2));
   scenes.push(n?btoa(raw):null)
  }
  if(headers.join("")!==directory().join(""))fail("Анимации изменились. Повтори сохранение.");
  for(const [slot,n] of clipSizes().entries()){
   let data="";
   for(let pos=0;pos<n;pos+=128){
    hint("Звук касания "+(slot+1)+" · "+Math.floor(pos/n*100)+"%");
    const token=1+Math.floor(Math.random()*2000000000),tag=token+":";
    await svc("read_clip",{slot,page:pos/128,token});
    await card.wait(()=>state("audioReply")?.startsWith(tag));
    data+=atob(state("audioReply").slice(tag.length))
   }
   if(data.length!==n)fail("Не удалось прочитать файл с панели");
   clips.push(btoa(data))
  }
  hint("Сохраняю библиотеку HA…");await refreshSounds();
  for(const id of tracks)media.push({id,data:binary(new Uint8Array(await (await fileOf(id)).arrayBuffer()))});
  const data={format:format,date:new Date().toISOString(),settings,maps,daily,speech,scenes,clips,book:await readUser(bookKey),notices:await readUser(scriptsKey),media};
  validate(data);return data
 }
 function download(b){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:"application/json"}));
  a.download="Sonoff-"+uid+"-"+b.date.slice(0,19).replaceAll(":","-")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 task("makeCopy",async()=>{
  const b=await collect();download(b);hint("Готово. Анимаций на панели — "+b.scenes.filter(Boolean).length+", уведомлений — "+b.notices.length+".")
 });
 $("loadCopy").onclick=()=>$("copyFile").click();
 $("copyFile").onchange=()=>card.run(async()=>{
  const f=$("copyFile").files[0];$("copyFile").value="";
  if(!f)return;
  const b=JSON.parse(await f.text());validate(b);
  if(state("speech")==="playing")fail("Сначала останови воспроизведение");
  if(!confirm("Заменить настройки, звуки касаний и 16 ячеек панели? Сначала скачается текущая копия. Библиотеки HA будут объединены."))return;
  const old=await collect();download(old);
  for(const {id,data} of b.media)if(!tracks.includes(id))await putFile(mediaName(id),new Blob([bytes(data)],{type:"audio/wav"}));
  for(const [i,s] of b.scenes.entries()){
   if(s===old.scenes[i])continue;
   hint("Восстанавливаю анимацию "+(i+1));
   await card.exchangeTx(i,-1,s||btoa(String.fromCharCode(1,...new Uint8Array(31))))
  }
  for(const i of [0,1]){
   if(b.clips[i]!==old.clips[i]){
    hint("Восстанавливаю звук "+(i+1));
    await card.writePCM(i,bytes(b.clips[i]),$("copyHint"))
   }
   const key=i?"on":"off",map=b.maps[i],m=decode(map)[0];
   if(state("map"+i).slice(3,9)!==map.slice(3,9)){
    await card.send(key,"turn_on",{brightness:Math.max(1,m.v),rgb_color:m.rgb,transition:0});
    if(!m.on)await card.send(key,"turn_off",{transition:0})
   }
   if(state("map"+i).slice(9)!==map.slice(9))await svc("paint",{profile:i,pixels:map.slice(9)});
  }
  hint("Применяю параметры…");
  for(const k of knobs)if(Number(state(k))!==b.settings[k])await card.send(k,"set_value",{value:b.settings[k]});
  for(const k of picks)if(state(k)!==b.settings[k])await card.send(k,"select_option",{option:b.settings[k]});
  for(const k of toggles)if(state(k)!==b.settings[k])await card.send(k,"turn_"+b.settings[k]);
  if(state("daily")!==b.daily.join(","))await applyDaily(b.daily);
  if(old.speech.volume!==b.speech.volume)await card.send("speech","volume_set",{volume_level:b.speech.volume});
  if(old.speech.mute!==b.speech.mute)await card.send("speech","volume_mute",{is_volume_muted:b.speech.mute});
  const book=[...new Set([...old.book,...b.book])];
  if(book.length!==old.book.length)await saveUser(bookKey,book);
  const merged=new Map(old.notices.map(n=>[n.id,n]));
  for(const n of b.notices){
   if(!merged.has(n.id))n.id=scriptPrefix+(Date.now()+merged.size);
   await saveScript(n);merged.set(n.id,n)
  }
  if(b.notices.length)await saveUser(scriptsKey,[...merged.values()]);
  await new Promise(r=>setTimeout(r,700));
  const verify=await collect();
  for(const key of ["settings","maps","daily","scenes","clips","speech"])if(JSON.stringify(b[key])!==JSON.stringify(verify[key]))fail("Не всё совпало после восстановления · "+key);
  hint("Настройки и записи панели восстановлены и сверены.")
 });
 return update
}

class TxCard extends HTMLElement{
 setConfig(c){this.cfg=c;if(this.shadowRoot)return;this.attachShadow({mode:'open'}); this.$=s=>this.shadowRoot.getElementById(s);this.sel=new Set();this.bank=0;
 this.shadowRoot.innerHTML=`<style>${css}
.tx16 label:not(.line){display:block;font-size:13px;font-weight:500;margin:13px 0;min-width:0}
.tx16 :is(input:not([type=checkbox]),select,audio){display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;margin:6px 0}
.tx16 input:not([type=checkbox],[type=range]){min-height:42px;padding:8px 10px;border:1px solid #8885;border-radius:12px;background:var(--secondary-background-color);color:inherit;font:inherit}
.tx16 input[type=color]{height:46px;padding:3px;cursor:pointer}
.tx16 .pair,.txstats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:0 12px}
.tx16 .pair button,.tx16 .wide{padding:10px 6px;min-height:44px;margin:6px 0}
.tx16 .examples{display:flex;flex-wrap:wrap;gap:6px}.examples button{font-size:13px;padding:7px 10px}
.tx16 button:is(#saveNight,#saveNotice,#addSound,#makeCopy){background:var(--a);color:#14222c;font-weight:650}
.txstats>div{padding:12px 0;border-bottom:1px solid #8883}.txstats b{display:block;font-size:16px;margin-top:3px}
.tx16 .hint{overflow-wrap:anywhere;line-height:1.55}.tx16 summary{cursor:pointer}.tx16 [hidden]{display:none!important}
nav{flex-wrap:wrap;gap:6px}
@container(max-width:780px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}nav button:nth-child(n){grid-column:span 1;font-size:12px;min-width:0;white-space:normal;padding:8px 0;overflow-wrap:anywhere}}
@container(max-width:370px){nav{grid-template-columns:repeat(2,minmax(0,1fr))}.tx16 .pair{grid-template-columns:minmax(0,1fr)}}header{gap:7px;flex-wrap:wrap}.unitHead{min-width:0;flex:1}
#unitPicker{display:block;width:100%;margin:4px 0 0;padding:7px 25px 7px 10px;overflow:hidden;text-overflow:ellipsis;font-size:17px;font-weight:650;cursor:pointer}
#editPanel,#scanPanels{padding:0;width:38px;height:40px;line-height:1;align-self:flex-end;background:transparent;color:var(--a);--mdc-icon-size:20px}
#panelAlias{padding:0 20px 15px}#panelAlias .row{margin-top:8px}#aliasText{min-width:0;flex:1;background:#1f2936;border:1px solid #ffffff20;border-radius:10px;padding:10px;color:inherit;font:inherit}
@container(max-width:550px){#unitPicker{font-size:15px}.unitHead{flex-basis:calc(100% - 100px)}header #relay{width:100%;margin-top:4px}#panelAlias .row{flex-wrap:wrap}}
</style><ha-card>
 <header><div class="unitHead"><div class="eyebrow" id="panelId"></div>
 <select id="unitPicker" aria-label="Выбрать выключатель"></select></div>
 <button id="editPanel" aria-label="Название выключателя" title="Название в карточке">${icon("pencil-outline")}</button>
 <button id="scanPanels" aria-label="Обновить список" title="Обновить список">${icon("refresh")}</button>
 <button id="relay"></button></header>
 <div id="panelAlias" hidden><label for="aliasText">Название в моей карточке</label>
 <div class="row"><input id="aliasText" maxlength="42" placeholder="Например, спальня"><button id="aliasSave">Сохранить</button></div>
 <p class="hint">Оставь пустым для имени из Home Assistant.</p></div>
 <nav><button data-tab="leds" class="active">Подсветка</button><button data-tab="studio">Анимации</button><button data-tab="transitions">Переходы</button><button data-tab="feedback">Звук</button><button data-tab="notices">Уведомления</button><button data-tab="device">Ещё</button></nav>
 <fieldset id="controls"><section id="leds"><details class="box gap tx16" id="nightMenu"><summary>День и ночь</summary>
<p class="hint">Днём работают твои обычные профили. Ночью можно приглушить подсветку и звуки. Время московское.</p>
<label class="line">Ночной режим по времени<input type="checkbox" id="nightOn"></label>
<div id="nightFields" hidden><div class="pair"><label>Начало<input type="time" id="nightStart"></label><label>Конец<input type="time" id="nightEnd"></label></div>
<label>Ночная яркость · <output id="dimOut"></output><input type="range" min="0" max="100" id="dim"></label>
<label>Громкость ночью, не выше · <output id="quietOut"></output><input type="range" min="0" max="100" id="quiet"></label>
<label class="line">Свой цвет при выключенном свете<input type="checkbox" id="overrideNight"></label>
<label id="nightPicker">Цвет ночника<input type="color" id="nightColor"></label></div>
<label class="line">Плавно подсветить при касании<input type="checkbox" id="wake"></label>
<label>Яркость уведомлений · <output id="noticeLevelOut"></output><input type="range" min="0" max="100" id="noticeLevel"></label>
<button id="saveNight" class="wide">Сохранить настройки</button><p class="hint" id="nightHint"></p></details>
 <div class="group"><button id="off">Свет выключен</button><button id="on">Свет включён</button></div>
 <p class="hint" style="text-align:center">Выбор режима не переключает свет. Точка показывает активный режим.</p>
 <div class="grid"><div>
 <div class="map" id="map"><div class="center">${icon("gesture-tap")}<b id="target"></b><small id="live"></small><button id="base">Снять выбор</button></div></div>
 <div class="tools" id="parts"></div>
 <div class="hint" id="selected">Выбери точки на схеме или сторону</div>
 </div><div class="box">
 <div class="line"><strong id="scope"></strong><label class="row"><small id="enabledText"></small><input type="checkbox" aria-label="Подсветка" id="enabled"></label></div>
 <div class="line"><label for="color">Цвет</label><div class="row"><code id="hex"></code><input type="color" id="color"></div></div>
 <div class="palette" id="palette"></div>
 ${slider("level","Яркость",1)}
 <div class="hint" id="explain"></div>
 <div class="row gap"><button id="inherit" class="outline compact">Общий цвет</button><button class="primary grow" id="apply">Применить</button></div>
 <div class="bar"></div><label class="line">Анимация<select class="compact" id="effect"></select></label>
 <div class="hint" id="fxHint"></div>
 <div id="tempo">${slider("speed","Скорость эффекта",10,300,5)}</div>
 <button id="create" class="wide">Создать анимацию</button>
 <button id="undo" class="outline wide compact">Отменить последнее изменение LED</button>
 </div></div></section>
 <section id="studio" hidden>
<div class="line"><h3 style="margin:0">Анимации</h3><span id="draft"></span></div>
<div class="shelf row"><select id="library" aria-label="Сохранённые анимации" class="grow"></select><button id="openScene">Открыть</button></div>
<details id="archive" class="box">
<summary>Библиотека HA и файлы</summary>
<p class="hint">В выключателе 16 мест. Библиотека хранится отдельно в твоём профиле HA. Чтобы изменить имя или сделать копию, открой анимацию, измени название и выбери, куда сохранить.</p>
<div class="row shelf"><select id="book" class="grow" aria-label="Библиотека HA"></select><button id="loadBook">Открыть</button></div>
<div class="bookTools"><button id="toBook">В библиотеку</button><button id="duplicate">Создать копию</button><button id="exportOne">Скачать JSON</button><button id="importOne">Из файла</button><button id="removeBook">Удалить из HA</button><button id="removeSlot">Очистить место</button></div>
<input id="jsonFile" hidden type="file" accept=".json,application/json">
<div class="hint" role="status" id="bookMsg"></div></details>
<div class="grid studioGrid">
<div class="stage">
<div id="board" class="map"><div class="center"><small id="previewTag">Предпросмотр</small><b id="frameLabel"></b><small id="cycle"></small><button id="play">▶ Смотреть</button></div></div>
<div class="line toolsEdit"><button class="outline" id="undoFrame">↶ Отменить</button><button id="advanced">По кадрам</button></div>
<div id="fine" hidden><div id="frameColors" hidden>
<div id="areas" class="tools"></div>
<div class="line"><label for="brush" id="chosen"></label><input id="brush" type="color" value="#42dacc"><button id="paint">Залить</button><button id="dark">Погасить</button></div>
<div id="swatches" class="palette"></div>
<div class="hint">Выдели точки на схеме и выбери цвет. Чёрный гасит точку. Просмотр идёт только здесь, в темпе самой анимации.</div></div><div class="line"><b>Кадры</b><output id="count"></output></div><div id="timeline"></div>
<div class="row edits"><button id="copyFrame">+ Копия</button><button id="removeFrame">Удалить</button></div>
<div class="row edits"><button id="shiftL">↶ Сдвиг</button><button id="shiftR">Сдвиг ↷</button></div>
${slider("durationFrame","До следующего кадра",100,10000,50)}
<label class="line">Переход<select id="curve"><option>Плавный</option><option>Линейный</option><option>Скачок</option></select></label>
<button id="blank" class="outline wide">Начать с чистого кадра</button></div>
</div>
<div class="panelTools"><div id="mini" aria-hidden="true"></div>
<div id="motions"><h3>Движение</h3><div id="moves"></div><div hidden><select id="template"><option value="">Выбери шаблон</option><option>Полярное сияние</option><option>Комета</option><option>Закат</option><option>Морской прилив</option><option>Чистый кадр</option><option>Озеро</option><option>Метеор</option><option>Дыхание</option><option>Радуга</option><option>Две волны</option></select></div></div>
<div class="box toolsBox">
<div class="line"><strong>Цвета анимации</strong><button id="revertColors" class="outline compact">Сбросить</button></div>
<div id="allColors">
<div class="line" style="margin-top:10px"><label for="toneMode">Режим</label><select id="toneMode"><option>Один цвет</option><option>Градиент</option><option>Все оттенки</option></select></div>
<div id="colorTools">
<div class="line"><label class="row"><input type="color" id="headColor" value="#42dacc"><span id="headText">Цвет</span></label>
<label id="tailPair" class="row" hidden>Тусклые<input type="color" id="tailColor" value="#5637ff"></label>
<button id="colorize">Применить</button></div>
<div class="palette" id="quickColors"></div>
</div>
<div id="hueTools" hidden>${slider("hue","Сдвиг оттенка", -180,180,1)}</div>
<div class="hint" id="paletteHelp"></div>

</div>

<div class="bar"></div>
${slider("rate","Скорость",25,300,5)}
<div class="line"><span>Направление</span><button id="reverse">Вперёд →</button></div>
</div>
</div></div>
<div class="box gap" id="saveBox"><h3>Сохранить на выключателе</h3>
<div class="fields"><label>Название<input id="sceneName" placeholder="Название" maxlength="30"></label>
<label>Куда сохранить<select id="slot"></select></label>
<label>Где использовать<select id="destination"><option value="">Только сохранить</option><option value="fx1">Свет включён</option><option value="fx0">Свет выключен</option><option value="transition1">При включении</option><option value="transition0">При выключении</option></select></label></div>
<button id="saveScene" class="wide">Сохранить</button><div class="hint" id="sceneStatus" role="status"></div>
</div>
<details class="box" id="assigned"><summary>Текущие анимации подсветки</summary><label class="line">Свет выключен<select id="assign0"></select></label><label class="line">Свет включён<select id="assign1"></select></label>
<p class="hint">Изменения применяются сразу. Яркость и скорость каждого профиля можно менять в «Подсветке».</p></details>
</section>
<section id="transitions" hidden>
<h3>Эффекты переключения</h3>
<p class="hint">Выбери, что показать при переключении света. Затем вернётся обычная подсветка. Настройки сохраняются сразу.</p>
<div class="grid">${[1,0].map(i=>`<div class="box">
<div class="line"><h3>${i?"При включении":"При выключении"}</h3><span class="tag" id="total${i}"></span></div>
<label class="line">Пресет<select id="transition${i}" aria-label="Пресет ${i?'включения':'выключения'}"></select></label>
<div class="bar"></div>
<fieldset id="timing${i}">
${slider("hold"+i,"Длительность",100,15000,100)}
${slider("fade"+i,"Плавный возврат",0,5000,50)}
<div class="track"><span id="blend${i}"></span></div>
${slider("intensity"+i,"Яркость эффекта",1,100,1)}
<button class="wide" id="test_transition${i}">Проверить на панели</button>
</fieldset></div>`).join("")}</div>
<p class="hint gap">Время возврата прибавляется к длительности. При 0 с профиль вернётся сразу. Проверка меняет только подсветку и возвращает текущий профиль.</p>
<button id="goStudio" class="outline wide">Создать анимацию</button>
</section>
<section id="feedback" hidden><div class="grid">
 <div class="box"><h3>${icon("volume-high")}　Звук</h3>${toggle("audio","При касании")}${toggle("remote","При управлении из HA")}<div class="bar"></div>${slider("volume","Громкость")}<button class="wide" id="beep">Проверить звук</button></div>
 <div class="box"><h3>${icon("vibrate")}　Вибрация</h3>${toggle("motor","При касании")}<div class="bar"></div>${slider("duration","Длительность",10,120,5)}<button class="wide" id="buzz">Проверить вибрацию</button></div></div>
 <div class="box gap" id="talk">
 <div class="line"><h3 style="margin:0">Объявления HA</h3><output id="speaking"></output></div>
 <p class="hint">Русская речь · Google Translate. Текст отправляется в сервис озвучки только по кнопке. Не вводи конфиденциальные данные.</p>
 <textarea id="phrase" rows="2" maxlength="240" aria-label="Текст объявления" placeholder="Например, стирка завершена" style="resize:vertical;width:100%;margin-top:12px;padding:12px;font:inherit;color:inherit;border:1px solid #ffffff26;background:#101721;border-radius:12px"></textarea>
 ${slider("speechVol","Речь и уведомления")}
 <div class="row"><button id="speak" class="wide">Произнести</button><button id="silence" class="wide outline">Стоп</button></div><div class="hint" id="ttsHint" role="status"></div>
 <details class="gap"><summary>Пример для автоматизации</summary><pre id="sampleTTS" style="white-space:pre-wrap;overflow-wrap:anywhere;user-select:text"></pre></details>
 </div>
 <details class="box gap tx16" id="soundShelf"><summary>Библиотека звуков HA</summary>
<p class="hint">Здесь хранятся записи для уведомлений. Для обычных касаний выбери фрагмент до 1,5 секунды.</p>
<label>Мои записи<select id="sounds"></select></label>
<div class="pair"><button id="openSound">Открыть запись</button><button id="deleteSound">Удалить из HA</button></div>
<label>Или выбери файл с устройства<input type="file" id="sourceAudio" accept="audio/*,.wav,.mp3"></label>
<div id="trim" hidden><label>Название<input id="audioTitle" maxlength="60"></label>
<audio controls id="localPlayer" preload="metadata"></audio>
<div class="pair"><label>Начало, с<input id="cutFrom" type="number" min="0" step="0.01"></label><label>Конец, с<input id="cutTo" type="number" min="0" step="0.01"></label></div>
<button class="wide" id="playCut">Послушать фрагмент здесь</button><button class="wide" id="addSound">Сохранить фрагмент в HA</button>
<div class="pair"><button id="cut0">На выключение</button><button id="cut1">На включение</button></div></div>
<p class="hint" id="soundHint" role="status"></p></details><details id="tones" class="box gap" open><summary>Звуки включения и выключения</summary>
 <p class="hint">Выбери один из семи звуков Sonoff или загрузи свой. Выбор сохраняется на выключателе. При смене сигнала твой файл остаётся доступен.</p>
 <div class="grid">${["При выключении","При включении"].map((label,i)=>`<div class="box"><h3>${label}</h3>
 <select class="wide" style="width:100%;min-width:0" id="tone${i}" aria-label="Сигнал · ${label}"></select>
 <button class="wide outline" id="listen${i}">Проверить на панели</button>
 <div class="hint" id="saved${i}"></div>
 <details><summary>Свой файл</summary>
 <p class="hint">WAV, MP3 или другой формат браузера до 8 МБ. Сохранятся первые 1,5 с. После загрузки сигнал станет активным.</p>
 <input type="file" id="file${i}" accept="audio/*,.wav,.mp3" style="width:100%;margin:16px 0">
 <button class="wide" id="upload${i}">Загрузить в выключатель</button>

 <button class="wide outline compact" id="reset${i}">Удалить свой файл</button></details>
 <div class="hint" role="status" id="progress${i}"></div></div>`).join("")}</div></details></section></fieldset>
 <section id="notices" hidden>
<div class="box tx16"><h3>Уведомления</h3>
<div class="row"><select id="savedNotice" aria-label="Мои уведомления" class="grow"><option value="">Новое уведомление</option></select><button id="delNotice" hidden>Удалить</button></div>
<p class="hint">Начни с примера или собери свой сигнал. Основной свет не изменится.</p>
<div class="examples"><button data-eg="0">Звонок</button><button data-eg="1">Протечка</button><button data-eg="2">Стирка</button><button data-eg="3">Нет сети</button><button data-eg="4">Рассвет</button></div>
<label>Название<input id="noticeName" maxlength="50" value="Звонок в дверь"></label>
<div class="pair"><label>Подсветка<select id="kind"><option>Без подсветки</option><option>Ровный свет</option><option>Дыхание</option><option>Мигание</option><option>Обратный отсчёт</option><option>Рассвет</option><option>Анимация</option></select></label>
<label id="colorLine">Цвет<input id="noticeColor" type="color" value="#32bcff"></label>
<label id="sceneLine" hidden>Анимация<select id="noticeScene"></select></label></div>
<div class="pair" id="noticeTime"><label>Длительность<input type="number" min="1" max="86400" id="seconds" value="5"></label><label>Единицы<select id="units"><option value="1">секунды</option><option value="60">минуты</option></select></label></div>
<label>Звук<select id="chime"><option value="0">Без звука</option><option value="speech">Произнести текст</option><option value="file">Из библиотеки HA</option></select></label>
<label hidden id="speechLine">Что произнести<input id="words" maxlength="240" placeholder="Стирка завершена"></label>
<label hidden id="fileLine">Запись<select id="track"></select></label>
<div id="noticeSoundLevel">${slider("noticeVol","Громкость уведомлений")}<div class="hint" id="noticeMute"></div></div><label class="line">Вибрация<input type="checkbox" id="noticeBuzz"></label>
<div class="pair"><button id="tryNotice">Проверить на панели</button><button id="stopNotice">Остановить</button></div>
<button id="saveNotice" class="wide">Сохранить в HA</button><p class="hint" id="noticeHint" role="status">После сохранения выбери этот сценарий в действиях автоматизации HA.</p></div>
<div class="box gap tx16"><h3>Таймер на контуре</h3><p class="hint">Контур гаснет по кругу. По окончании вернётся обычная подсветка.</p>
<div class="pair"><label>Минуты<input type="number" id="timerMin" min="1" max="1440" value="5"></label><label>Цвет<input id="timerColor" type="color" value="#28c6ef"></label></div>
<div class="pair"><button id="startTimer">Запустить</button><button id="cancelTimer">Отменить</button></div><div class="hint" id="timerHint"></div></div></section><section id="device" hidden><details open class="box tx16"><summary>Состояние выключателя</summary><div id="health" class="txstats"></div></details>
<details class="box gap tx16"><summary>Резервная копия</summary>
<p class="hint">Сохраняет профили, анимации, звуки, расписание и уведомления. Свет и подключение к Wi-Fi не меняются. Файл может содержать личные записи.</p>
<button class="wide" id="makeCopy">Скачать копию</button>
<input hidden id="copyFile" type="file" accept=".json,application/json"><button class="wide outline" id="loadCopy">Восстановить из файла</button>
<div id="copyHint" class="hint" role="status"></div></details><div class="grid"><div class="box"><h3>Диагностика касаний</h3><div class="stats" id="counters"></div><button id="zero" class="wide">Начать отсчёт</button><p class="hint">Сброс только для этой карточки. Серия без новых сообщений означает, что прошивка не получила распознанных кадров панели.</p></div>
 <div class="box info"><h3>Память ESP32</h3><div id="heapReport" class="hint"></div><div class="bar"></div><h3>Как настроить контур</h3><p>Точка у профиля отмечает активный. Выбор профиля не переключает свет. Схема показывает сохранённый рисунок до анимации.</p><p>Нажимай номера для выбора нескольких LED. «Общий цвет» убирает индивидуальные цвета. Яркость точек умножается на яркость профиля.</p><p>«Снять выбор» снимает выделение. Его общий цвет виден на точках без личных настроек.</p><a href="/config/devices/device/1a125d8ade7065cdf44cefa87e44789c">Открыть устройство в HA ↗</a></div></div></section>
 <footer class="line"><span id="msg" role="status"></span><span>28 LED</span></footer></ha-card>`;
 const $=this.$;
 this.shadowRoot.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{this.shadowRoot.querySelectorAll("nav button").forEach(v=>{v.classList.toggle("active",b===v);$(v.dataset.tab).hidden=b!==v});if(b.dataset.tab==="notices")this.openNotices();if(b.dataset.tab==="studio")this.preview()});
 const add=(parent,txt,fn)=>{const b=document.createElement("button");b.textContent=txt;b.onclick=fn;$(parent).append(b);return b};
 this.dots=all.map(i=>{let s=sides.findIndex(a=>a.includes(i)),k=sides[s].indexOf(i)+2;
 const b=add("map","",()=>{const set=new Set(this.sel);set.has(i)?set.delete(i):set.add(i);this.choose(set)});
 b.className="led";b.style.gridArea=[1,k,9,k][s]+" / "+[k,9,k,1][s];b.title="LED "+i+" · "+names[s];b.innerHTML="<span>"+String(i).padStart(2,"0")+"</span>";return b});
 this.parts=[all,...sides].map((a,i)=>add("parts",["Все 28",...names][i],()=>this.choose(new Set(a))));
 this.colors=["#ff5868","#ff922e","#ffd679","#fffdfa","#2ae3ac","#268cff","#965aff","#fc55c5"].map(c=>{let b=add("palette","",()=>{$("color").value=c;this.change("rgb")});b.className="swatch";b.title=c;b.style.setProperty("--c",c);return b});
 this.refreshStudio=studio(this,add);this.refreshExtras=extras(this);$("create").onclick=$("goStudio").onclick;
 this.voice=this.cfg.voice||"tts.google_translate_ru_com";
 $("sampleTTS").textContent=["action: tts.speak","target:","  entity_id: "+this.voice,"data:","  media_player_entity_id: "+this.id("speech"),'  message: "Стирка завершена"'].join("\n");
 $("speechVol").oninput=()=>$("speechVolVal").textContent=$("speechVol").value+"%";
 $("speechVol").onchange=()=>{const volume_level=Number($("speechVol").value)/100;this.run(()=>this.send("speech","volume_set",{volume_level}))};
 $("phrase").oninput=()=>this.draw();
 $("speak").onclick=()=>this.run(()=>this.h.callService("tts","speak",{entity_id:this.voice,media_player_entity_id:this.id("speech"),message:$("phrase").value.trim()}));
 $("silence").onclick=()=>this.run(()=>this.send("speech","media_stop"));

 $("base").onclick=()=>this.choose(new Set());
 for(const [i,id] of ["off","on"].entries())$(id).onclick=()=>this.choose(new Set(),i);
 $("color").oninput=()=>this.change("rgb");$("level").oninput=()=>this.change("v");$("enabled").onchange=()=>this.change("on");
 $("apply").onclick=()=>this.run(()=>this.apply());
 $("inherit").onclick=()=>this.run(()=>this.patch(()=>null));
 $("undo").onclick=()=>this.run(()=>this.patch(i=>this.undo.before[i+1],true));
 $("speed").oninput=()=>$("speedVal").textContent=$("speed").value+"%";
 $("speed").onchange=()=>{const k="speed"+this.bank,value=Number($("speed").value);this.run(async()=>{await this.send(k,"set_value",{value});await this.wait(()=>Number(this.state(k))===value)})};
 for(const i of [0,1]){
   $("tone"+i).onchange=()=>{
     const option=$("tone"+i).value;
     $("progress"+i).textContent="";
     this.run(()=>this.chooseTone(i,option))
   };
   $("listen"+i).onclick=()=>this.run(()=>this.send("preview"+i,"press"));
   $("file"+i).onchange=()=>{$("progress"+i).textContent="";this.draw()};
   $("upload"+i).onclick=()=>{
     const file=$("file"+i).files[0];
     if(file&&(!Number(this.state("clips").split(",")[i])||confirm("Заменить твой сохранённый файл новым?")))this.run(()=>this.upload(i,file))
   };
   $("reset"+i).onclick=()=>{if(confirm("Удалить твой файл из памяти выключателя?"))this.run(()=>this.upload(i,null))};
 }
 $("effect").onchange=()=>{const option=$("effect").value;this.run(()=>this.send("fx"+this.bank,"select_option",{option}))};
 $("relay").onclick=()=>this.run(()=>this.send("relay","toggle"));
 for(const k of ["audio","motor","remote"])$(k).onchange=()=>{const action=$(k).checked?"turn_on":"turn_off";this.run(()=>this.send(k,action))};
 for(const k of ["volume","duration"]){$(k).oninput=()=>$(k+"Val").textContent=$(k).value+(k==="volume"?"%":" мс");$(k).onchange=()=>{const value=Number($(k).value);this.run(()=>this.send(k,"set_value",{value}))}}
 for(const k of ["beep","buzz"])$(k).onclick=()=>this.run(()=>this.send(k,"press"));
 $("zero").onclick=()=>{this.start=this.stats;this.draw()};
 }
 getCardSize(){return 10}
 getGridOptions(){return {columns:12,rows:"auto"}}

 id(k){return this.cfg.unit.entities[k]}
 pausePanel(){this.stopPreview();this.$("localPlayer").pause();this.$("panelAlias").hidden=true}

 state(k){return this.h.states[this.id(k)]?.state}
 set hass(h){this.h=h;if(!this.$)return;
 const speech=h.states[this.id("speech")]?.attributes;
 const key=[...Object.keys(ids).map(k=>this.state(k)),speech?.volume_level,speech?.is_volume_muted,h.states[this.voice]?.state].join("|"); if(key===this.last)return;this.last=key;
 this.maps=[decode(this.state("map0")),decode(this.state("map1"))];
 this.ready=this.maps.every(a=>a&&a[0])&&["on","off"].includes(this.state("relay"));
 if(this.ready&&!this.init){this.bank=Number(this.state("relay")==="on");this.init=true}
 this.stats=(this.state("stats")||"").split(",").map(Number);
 this.draw()}
 say(s,err=false){this.$("msg").textContent=s;this.$("msg").classList.toggle("error",err)}
 choose(set,b=this.bank){if(this.busy)return;this.sel=set;this.bank=b;this.changes={};this.draw()}
 get map(){return this.maps[this.bank]}
 get profile(){return this.bank?"on":"off"}
 item(i){return this.map[i+1]||{...this.map[0],v:255,on:true}}
 change(k){const $=this.$;
 this.changes[k]=k==="on"?$("enabled").checked:k==="v"?Math.round(255/100*Number($("level").value)):$("color").value.slice(1).match(/../g).map(x=>parseInt(x,16));
 if(k==="rgb"){const a=this.changes.rgb;const peak=Math.max(...a);if(peak)this.changes.rgb=a.map(v=>Math.round(v*255/peak));else{delete this.changes.rgb;this.changes.on=false;this.draw();return}} if(k!=="on"&&(k==="rgb"||this.sel.size<2))this.changes.on=true;
 this.draw()}
 draw(){
 const $=this.$,lit=this.state("relay")==="on";
 $("controls").disabled=this.busy||!this.ready;$("relay").disabled=$("controls").disabled;
 $("relay").innerHTML=icon("power")+"　"+(lit?"Включён":"Выключен");$("relay").classList.toggle("active",lit);
 const stats=this.stats?.length===4;
 $("zero").disabled=!stats;
 $("counters").innerHTML=stats?["Кадры панели","Нажатия","Переключения","Отфильтровано"].map((s,i)=>'<div><small>'+s+'</small><b>'+(this.stats[i]-(this.start?.[i]<=this.stats[i]?this.start[i]:0))+'</b></div>').join(""):"Ожидаю данные";
 if(!this.ready){this.say("Нет связи с картой подсветки",true);return}
 this.changes??={};
 const sel=this.sel, n=sel.size, m=this.map;
 const edited=Object.keys(this.changes).length>0;
 const master=n?m[0]:{...m[0],...this.changes};
 const vals=all.map(i=>({...this.item(i),...(sel.has(i)?this.changes:{})}));
 const val=n?vals[[...sel][0]]:master;
 const title=!n?"Профиль":n===1?"LED "+String([...sel][0]).padStart(2,"0"):n+" LED";
 $("scope").textContent=title;$("target").textContent=title;$("live").textContent=(this.bank===Number(lit)?"Активный":"Предпросмотр")+(master.on?" · "+Math.round(master.v/2.55)+"%":" · Выкл");
 $("base").style.visibility=n?"visible":"hidden";
 for(const k of ["off","on"]){$(k).classList.toggle("active",k===this.profile);$(k).classList.toggle("live",k===(lit?"on":"off"))}
 this.dots.forEach((b,i)=>{
 let p=vals[i];if(!m[i+1]&&!n)p={...master,v:255};
 const gain=master.on&&p.on?master.v*p.v/65025:0;
 const rgb=gain?p.rgb.map(x=>Math.round(x*(.32+.68*Math.sqrt(gain)))):[18,25,34];
 b.style.setProperty("--led",hex(rgb));b.style.setProperty("--glow",gain?hex(rgb):"transparent");b.style.setProperty("--ink",rgb[0]*.3+rgb[1]*.6+rgb[2]*.1>143?"#07131d":"#fff");
 b.classList.toggle("active",sel.has(i));b.setAttribute("aria-pressed",sel.has(i))});
 this.parts.forEach((b,i)=>{let a=[all,...sides][i];b.classList.toggle("active",a.length===n&&a.every(k=>sel.has(k)))});
 $("selected").textContent=n?("Выбрано "+n+" из 28 · нажми ещё раз, чтобы снять"):"Выбери LED на схеме или целую сторону";
 $("color").value=hex(val.rgb);$("hex").textContent=hex(val.rgb).toUpperCase();
 this.colors.forEach(b=>b.classList.toggle("active",b.title===hex(val.rgb)));
 $("level").value=Math.max(1,Math.round(val.v/2.55));$("levelVal").textContent=$("level").value+"%";
 $("enabled").checked=val.on;$("enabledText").textContent=val.on?"Вкл":"Выкл";
 const count=m.slice(1).filter(Boolean).length;
 $("explain").textContent=n?(new Set([...sel].map(i=>pack(vals[i]))).size>1?"Разные значения. Меняются только выбранные параметры.":"Яркость LED зависит от общей яркости профиля."):(count?"Общий цвет не меняет отдельные точки ("+count+" из 28). Для их перекраски нажми «Все 28».":"Цвет и яркость всего контура");
 $("inherit").hidden=!n;$("undo").disabled=this.undo?.bank!==this.bank;
 $("apply").disabled=!edited&&!n;
 const speed=this.state("speed"+this.bank);
 if(this.shadowRoot.activeElement!==$("speed")){$("speed").value=speed;$("speed").oninput()}
 const heap=this.state("heap")?.split(",").map(n=>Math.round(Number(n)/1024));
 $("heapReport").textContent=heap?.length===3?"Свободно "+heap[0]+" КиБ · минимум "+heap[1]+" КиБ · крупнейший блок "+heap[2]+" КиБ":"Ожидаю данные";
 const player=this.h.states[this.id("speech")],missing=!player||player.state==="unavailable";
 const talking=["playing","buffering","announcing"].includes(player?.state);
 const muted=player?.attributes.is_volume_muted;
 $("speaking").textContent=missing?"Нет связи":muted?"Без звука":talking?"Говорит":"Готов";
 const reason=missing?"Плеер недоступен":muted?"Звук плеера выключен":!this.h.states[this.voice]||this.h.states[this.voice].state==="unavailable"?"Сервис озвучки недоступен":talking?"Идёт объявление. Его можно остановить.":!$("phrase").value.trim()?"Введи текст для озвучки":"";
 $("ttsHint").textContent=reason;$("speak").disabled=!!reason;
 $("silence").disabled=!talking;
 $("speechVol").disabled=missing;
 if(this.shadowRoot.activeElement!==$("speechVol")){$("speechVol").value=Math.round(100*(player?.attributes.volume_level??0));$("speechVol").oninput()}
 const info=this.state("clips")?.split(",").map(Number);
 for(const i of [0,1]){
   const selector=$("tone"+i),tone=this.h.states[this.id("tone"+i)],opts=tone?.attributes?.options??[];
   const ready=opts.length===8&&opts.includes(tone.state)&&info?.length===7;
   if(selector.options.length!==opts.length)selector.replaceChildren(...opts.map(x=>new Option(x,x)));
   selector.disabled=$("listen"+i).disabled=!ready;
   if(ready){
     selector.options[7].disabled=!info[i];
     selector.value=tone.state;
   }
   $("saved"+i).textContent=!ready?"Жду данные выключателя":info[i]?"Свой файл · "+(info[i]/32000).toFixed(2)+" с":selector.selectedIndex===7?"Файла нет. Звучит Sonoff "+(i?4:2):"Свой файл не загружен";
   $("reset"+i).disabled=!ready||!info[i];
   $("upload"+i).disabled=!ready||!$("file"+i).files.length;
 }
 this.refreshStudio();this.refreshExtras();
 $("tempo").hidden=$("effect").selectedIndex<1;
 $("fxHint").textContent=["Рисунок без анимации","Плавное изменение яркости","Для движения задай разные цвета точек","Цвета меняются на всех включённых точках"][$("effect").selectedIndex]||"Цвета задаёт пресет из «Анимаций». Здесь регулируются яркость и скорость.";
 for(const k of ["audio","motor","remote"])$(k).checked=this.state(k)==="on";
 for(const k of ["volume","duration"])if(this.shadowRoot.activeElement!==$(k)){ $(k).value=this.state(k);$(k).oninput() }
 if(!this.busy)this.say(edited?"Есть изменения · нажми «Применить»":"Связь с выключателем установлена");
 }
 async run(fn){
 if(this.busy)return;this.busy=true;this.onBusy();this.say("Отправляю…");this.draw();
 let error;
 try{await fn()}catch(e){error=e.message||String(e);if(!$("device").hidden)$("copyHint").textContent=error;if(!$("notices").hidden)$("noticeHint").textContent=error;if(!$("feedback").hidden)$("soundHint").textContent=error;if(!$("leds").hidden&&$("nightMenu").open)$("nightHint").textContent=error;if(!this.$("studio").hidden){this.$("sceneStatus").textContent=error;this.$("bookMsg").textContent=error}for(const i of [0,1])this.$("progress"+i).textContent=""}
 this.busy=false;this.onBusy();this.draw();this.say(error||"Готово",!!error)
 }
 send(k,action,data={}){const entity_id=this.id(k);return this.h.callService(entity_id.split(".")[0],action,{entity_id,...data})}
 async wait(test){
 for(let i=0;i<60;i++){if(test())return;await new Promise(r=>setTimeout(r,90))}
 throw Error("Нет подтверждения от Sonoff. Проверь соединение.")
 }
 async chooseTone(i,option){
 const key="tone"+i;
 if(this.state(key)===option)return;
 await this.send(key,"select_option",{option});
 await this.wait(()=>this.state(key)===option)
 }
 async writePCM(i,bytes,progress){
 const token=1+Math.floor(Math.random()*2000000000);
 for(let pos=0;pos<Math.max(1,bytes.length);pos+=1536){
   progress.textContent="Запись · "+Math.floor(100*pos/Math.max(1,bytes.length))+"%";
   const payload=btoa(String.fromCharCode(...bytes.subarray(pos,pos+1536)));
   await this.h.callService("esphome",this.cfg.unit.base+"clip",{slot:i,token,pos,size_bytes:bytes.length,payload});
   await this.wait(()=>{
     const ack=this.state("clips")?.split(",").map(Number);
     if(ack?.[2]!==token)return false;
     if(ack[3]===-1)throw Error("Выключатель отклонил запись");
     return ack[3]===pos && (pos+1536<bytes.length || ack[i]===bytes.length);
   })
 }
 }
 async upload(i,file){
 const progress=this.$("progress"+i);
 let bytes=new Uint8Array(0);
 if(file){
   if(file.size>8*1024*1024)throw Error("Выбери файл до 8 МБ");
   progress.textContent="Подготовка звука…";
   const ctx=new OfflineAudioContext(1,24000,16000);
   const sound=await ctx.decodeAudioData(await file.arrayBuffer());
   const n=Math.min(24000,sound.length);
   const source=ctx.createBufferSource();source.buffer=sound;source.connect(ctx.destination);source.start();
   const mono=(await ctx.startRendering()).getChannelData(0);
   bytes=new Uint8Array(n*2);
   const view=new DataView(bytes.buffer);
   for(let j=0;j<n;j++){
     const gain=Math.min(1,j/48,(n-1-j)/80);
     view.setInt16(j*2,Math.round(32767*Math.max(-1,Math.min(1,mono[j]))*gain),true);
   }
   if(!bytes.some(Boolean))throw Error("В начале файла тишина. Выбери другой фрагмент.");
 }
 await this.writePCM(i,bytes,progress);
 this.$("file"+i).value="";
 const opts=this.h.states[this.id("tone"+i)].attributes.options;
 if(file)await this.chooseTone(i,opts[7]);
 else if(this.state("tone"+i)===opts[7])await this.chooseTone(i,opts[i?3:1]);
 progress.textContent=file?"Файл сохранён и выбран":"Файл удалён";
 }
 async apply(){
 if(this.sel.size)return this.patch(i=>({...this.item(i),...this.changes}));
 const p={...this.map[0],...this.changes};
 if(p.on)await this.send(this.profile,"turn_on",{brightness:p.v,rgb_color:p.rgb,transition:0});
 else await this.send(this.profile,"turn_off",{transition:0});
 await this.wait(()=>{let x=this.map?.[0];return x&&x.on===p.on&&(!p.on||Math.abs(x.v-p.v)<2&&x.rgb.every((v,i)=>Math.abs(v-Math.round(p.rgb[i]*255/Math.max(1,...p.rgb)))<=1))});
 this.changes={};
 }
 async patch(paint,undo=false){
 const set=undo?this.undo.set:this.sel;
 const before=this.map;
 const words=all.map(i=>set.has(i)?pack(paint(i)):"......");
 if(undo&&[...set].some(i=>pack(before[i+1])!==this.undo.words[i]))throw Error("Зона уже изменена с другого устройства");
 await this.h.callService("esphome",this.cfg.unit.base+"paint",{profile:this.bank,pixels:words.join("")});
 await this.wait(()=>this.map&&[...set].every(i=>pack(this.map[i+1])===words[i]));
 this.undo=undo?null:{bank:this.bank,before,words,set:new Set(set)};
 this.changes={};
 }
}
const unitTag="tx-ultimate-unit-v17";
const keysByName={"TX Daily": "daily", "TX Health": "health", "TX Audio Reply": "audioReply", "Профиль для настройки зон": "editBank", "Зона подсветки": "editZone", "TX Tone Off": "tone0", "TX Tone On": "tone1", "TX Studio C": "dirC", "TX Studio D": "dirD", "TX Speech": "speech", "TX Heap": "heap", "TX Transition Off": "transition0", "TX Hold Off": "hold0", "TX Fade Off": "fade0", "TX Intensity Off": "intensity0", "TX Test Transition Off": "test_transition0", "TX Transition On": "transition1", "TX Hold On": "hold1", "TX Fade On": "fade1", "TX Intensity On": "intensity1", "TX Test Transition On": "test_transition1", "TX Studio A": "dirA", "TX Studio B": "dirB", "TX Studio Reply": "reply", "TX Speed Off": "speed0", "TX Speed On": "speed1", "TX Clip Info": "clips", "TX Preview Off": "preview0", "TX Preview On": "preview1", "Свет": "relay", "Подсветка при выключенном свете": "off", "Подсветка при включённом свете": "on", "TX Map Off": "map0", "TX Map On": "map1", "TX Touch Stats": "stats", "Эффект при выключенном свете": "fx0", "Эффект при включённом свете": "fx1", "Звук касания": "audio", "Звук при управлении из HA": "remote", "Вибрация при касании": "motor", "Громкость сигнала": "volume", "Длительность вибрации": "duration", "Проверить звук": "beep", "Проверить вибрацию": "buzz"};
function inventory(entries,devices,services,areas){
 const nodes=new Map();
 for(const e of entries){
  if(e.platform!=="esphome"||!e.device_id||e.disabled_by)continue;
  const [hardware,,,name]=e.unique_id.split("/");
  const key=keysByName[name];
  if(!key||!e.entity_id.startsWith(ids[key].split(".")[0]+"."))continue;
  const mac=hardware.replaceAll(":","").toLowerCase();
  if(!/^[a-f0-9]{12}$/.test(mac))continue;
  let unit=nodes.get(mac);
  if(!unit){unit={mac,id:e.device_id,entities:{}};nodes.set(mac,unit)}
  if(unit.id!==e.device_id||unit.entities[key])unit.ambiguous=true;
  unit.entities[key]=e.entity_id
 }
 const list=[];
 for(const n of nodes.values()){
  if(!n.entities.relay||!n.entities.map0||!n.entities.map1||!n.entities.dirA)continue;
  const d=devices.find(x=>x.id===n.id);
  if(!d)continue;
  n.short=n.mac.slice(-6);
  n.key=n.mac;
  n.name=d.name_by_user||areas?.[d.area_id]?.name||d.name||"TX Ultimate";
  const suffix="_"+n.short+"_tx_scene";
  const match=Object.keys(services.esphome||{}).filter(k=>k.endsWith(suffix));
  if(match.length===1)n.base=match[0].slice(0,-5);
  n.complete=Object.keys(ids).every(k=>n.entities[k]);
  n.actions=n.base&&["scene","clip","paint","daily","notice","read_clip"].every(k=>services.esphome[n.base+k]);
  list.push(n)
 }
 for(const n of list){
  if(list.some(x=>x!==n&&x.short===n.short))n.ambiguous=true;
  n.error=n.ambiguous?"Совпадают идентификаторы панелей":!n.complete?"Нужна полная прошивка TX Ultimate V16.1 и включённые сущности":!n.actions?"Не найдены команды ESPHome для этой панели":""
 }
 return list.sort((a,b)=>a.name.localeCompare(b.name,"ru")||a.mac.localeCompare(b.mac))
}
class TxFleet extends HTMLElement{
 setConfig(c){
  this.cfg=c;
  if(this.shadowRoot)return;
  this.attachShadow({mode:"open"});
  this.shadowRoot.innerHTML='<style>:host{display:block}#fallback{max-width:940px;margin:12px auto;padding:18px;border-radius:20px;background:#111720;color:#eff4fa}button,select{font:inherit;background:#24303f;border:0;border-radius:10px;padding:10px;color:inherit;margin:4px;max-width:100%}</style><div id="fallback"><span>Ищу выключатели…</span><select aria-label="Выключатель" hidden></select><button>Обновить</button></div><div id="unit"></div>';
  this.hostBox=this.shadowRoot.getElementById("unit");this.fallback=this.shadowRoot.getElementById("fallback");
  this.fallback.querySelector("button").onclick=()=>this.discover();
  this.fallback.querySelector("select").onchange=e=>this.select(e.target.value);
  this.cache=new Map();this.units=[];this.aliases={};
  if(this.h)this.discover()
 }
 getCardSize(){return 10}
 connectedCallback(){if(this.h&&this.hostBox)this.discover()}
 disconnectedCallback(){clearTimeout(this.timer);this.panel?.pausePanel()}
 set hass(h){
  const prev=this.h;this.h=h;
  if(!this.hostBox)return;
  if(!prev)this.discover();
  else if(prev.devices!==h.devices||prev.entities!==h.entities||prev.services!==h.services||prev.areas!==h.areas){
   clearTimeout(this.timer);this.timer=setTimeout(()=>this.discover(),500)
  }
  if(this.panel){
   this.panel.hass=h;
   this.controls()
  }
 }
 async discover(){
  if(!this.h||this.loading||this.panel?.busy)return;
  this.loading=true;
  const ws=type=>this.h.callWS({type});
  const result=await Promise.all([ws("config/entity_registry/list"),ws("config/device_registry/list"),ws("get_services"),
    this.h.callWS({type:"frontend/get_user_data",key:"tx_panel_names_v1"}).then(x=>x.value||{},()=>({}))]).catch(()=>null);
  this.loading=false;
  if(this.panel?.busy)return;
  if(!result){this.unavailable("Не удалось получить устройства HA. Проверь подключение.");return}
  const [entries,devices,services,aliases]=result;
  this.aliases=aliases;this.units=inventory(entries,devices,services,this.h.areas);
  this.storageKey="tx-panel-"+(this.h.user?.id||"local");
  const saved=sessionStorage.getItem(this.storageKey);
  const mac=this.selected||[saved].find(m=>this.units.some(x=>x.mac===m))||this.units[0]?.mac;
  this.select(mac)
 }
 name(n){return this.aliases[n.mac]||n.name}
 options(el){
  const sig=JSON.stringify(this.units.map(n=>[n.mac,this.name(n),this.h.states[n.entities.relay]?.state==="unavailable",n.error]));
  if(el.dataset.list!==sig){
   el.dataset.list=sig;
   el.replaceChildren(...this.units.map(n=>{
    const same=this.units.filter(x=>this.name(x)===this.name(n)).length>1;
    const label=this.name(n)+(same?" · "+n.short.toUpperCase():"");
    return new Option(label+(n.error?" · недоступен":!["on","off"].includes(this.h.states[n.entities.relay]?.state)?" · нет связи":""),n.mac)
   }))
  }
  el.value=this.selected||""
 }
 unavailable(reason){
  this.panel?.pausePanel();this.panel=null;this.hostBox.replaceChildren();
  this.fallback.hidden=false;this.fallback.querySelector("span").textContent=reason;
  const el=this.fallback.querySelector("select");this.options(el);el.hidden=!this.units.length
 }
 select(mac){
  if(this.panel?.busy){this.controls();return}
  const n=this.units.find(x=>x.mac===mac);
  if(!n){this.unavailable(this.units.length?"Выбери доступный выключатель":"Совместимые выключатели пока не найдены");return}
  this.selected=mac;sessionStorage.setItem(this.storageKey,mac);
  if(n.error){this.unavailable(n.error);return}
  const old=this.panel,tab=old?.shadowRoot.querySelector("nav .active")?.dataset.tab;
  let p=this.cache.get(mac);
  const signature=JSON.stringify([n.base,Object.entries(n.entities).sort()]);
  if(!p||p.signature!==signature){
   p=document.createElement(unitTag);p.signature=signature;
   p.setConfig({voice:this.cfg.voice,unit:n});
   p.$("unitPicker").onchange=e=>this.select(e.target.value);
   p.$("scanPanels").onclick=()=>this.discover();
   p.$("editPanel").onclick=()=>{
    const box=p.$("panelAlias");box.hidden=!box.hidden;
    if(!box.hidden){p.$("aliasText").value=this.aliases[mac]||"";p.$("aliasText").focus()}
   };
   p.$("aliasSave").onclick=()=>p.run(async()=>{
    const key="tx_panel_names_v1",value={...(await this.h.callWS({type:"frontend/get_user_data",key})).value};
    const name=p.$("aliasText").value.trim();
    if(name)value[mac]=name;else delete value[mac];
    await this.h.callWS({type:"frontend/set_user_data",key,value});
    this.aliases=value;p.$("panelAlias").hidden=true;this.controls()
   });
   p.onBusy=()=>this.controls();
   this.cache.set(mac,p)
  }
  this.fallback.hidden=true;
  if(old!==p){
   old?.pausePanel();this.panel=p;this.hostBox.replaceChildren(p)
  }
  p.cfg.unit=n;
  p.hass=this.h;this.controls();
  if(tab&&old!==p&&p.ready&&p.shadowRoot.querySelector("nav .active")?.dataset.tab!==tab)p.shadowRoot.querySelector('[data-tab="'+tab+'"]').click();
  if(!p.$("studio").hidden)p.preview()
 }
 controls(){
  const p=this.panel;if(!p)return;
  const n=p.cfg.unit,el=p.$("unitPicker");this.options(el);
  p.cfg.label=this.name(n);
  p.$("panelId").textContent="TX ULTIMATE · "+n.short.toUpperCase();
  for(const k of ["unitPicker","scanPanels","editPanel","aliasSave"])p.$(k).disabled=!!p.busy;
  if(!p.ready)p.$("relay").textContent="Нет связи"
 }
}
customElements.define(unitTag,TxCard);
customElements.define(tag,TxFleet);

(window.customCards??=[]).push({type:tag,name:"Sonoff TX Ultimate",description:"Выбор выключателя, подсветка, звук и уведомления",preview:false});
})();



