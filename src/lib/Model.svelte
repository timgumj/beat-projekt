<script>
 import {base} from './base.js';
 import {onMount,untrack} from 'svelte';
 import {scene} from './scene.js';
 let {hang=false,site='',poster='',name=''}=$props();
 let ready=$state(false);
 let mode=$state(untrack(()=>site==='drawing'?'drawing':'full')),switchView=()=>{};
 let canvas=$state(),paused=$state(false),failed=$state(false),reset=()=>{};
 onMount(()=>{
  if(site && location.hash==='#'+site+'-3d'){
   const target=canvas.parentElement;
   document.fonts.ready.then(()=>{
    if(target.isConnected&&location.hash==='#'+site+'-3d')target.scrollIntoView({behavior:'instant'})
   })
  }
  let model;
  const [az,pitch]=({slope:[-.18,.39],aerial:[.28,.84],forest:[.59,.32],center:[-.49,.36],drawing:[.58,.63]})[site]||[.58,.42];
  let angle=az,elev=pitch,dist=23,until=0,last=0,frame,visible=false,dirty=true;
  const pointers=new Map(),clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
  const size=()=>Math.max(1,1.37*canvas.clientHeight/canvas.clientWidth);
  const input=()=>{dirty=true;until=performance.now()+5200};
  const zoom=k=>{dist=clamp(dist*k,8.5,85*size());input()};
  reset=()=>{if(!model)return;angle=az;elev=pitch;dist=model.fit(angle,elev)*1.015;input()};
  switchView=(value)=>{
   if(value===mode||!model)return;
   model.dispose();mode=value;model=scene(canvas,mode);
   reset();elev=['0','1','2'].includes(mode)?1.21:mode==='drawing'?pitch:.4;
   dist=model.fit(angle,elev)*1.04;
  };
  paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now){
   if(!visible)return;
   const dt=Math.min(.052,(now-last)/1000);last=now;
   if(!paused&&!pointers.size&&now>until){
    angle+=dt*(site?.078:.118);
    const overhead=hang&&!['full','split'].includes(mode);
    elev+=((overhead?1.13:pitch)+(overhead?.13:site?.155:.21)*Math.sin(angle*2-.8)-elev)*dt*.64;
    const min=model.fit(angle,elev);
    const goal=min*(1.045+.038*Math.cos(2*angle));
    dist+=(goal-dist)*dt*1.25;
    dirty=true
   }
   if(dirty){model.draw(angle,elev,dist);dirty=false;ready=true}
   frame=requestAnimationFrame(tick)
  }
  const obs=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;cancelAnimationFrame(frame);
   if(!visible)return;
   if(!model){
    try{model=scene(canvas,site||(hang?mode:null));reset();until=performance.now()+1700}
    catch(err){console.error(err);failed=true;obs.disconnect();return}
   }
   dirty=true;frame=requestAnimationFrame(tick)
  },{rootMargin:'140px'});
  obs.observe(canvas);
  const ro=new ResizeObserver(()=>{if(model){dist=model.fit(angle,elev)*1.015;dirty=true}});ro.observe(canvas);
  const ctl=new AbortController();
  const on=(key,fn)=>canvas.addEventListener(key,fn,{signal:ctl.signal,passive:false});
  const span=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1};
  on('pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);input()});
  on('pointermove',e=>{
   let prev=pointers.get(e.pointerId);if(!prev)return;
   let d=pointers.size===2?span():0;
   pointers.set(e.pointerId,e);
   if(d)zoom(d/span());
   else{angle-=(e.clientX-prev.clientX)*.009;elev=clamp(elev+(e.clientY-prev.clientY)*.007,.035,1.46);input()}
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(name,e=>{pointers.delete(e.pointerId);input()});
  on('wheel',e=>{if(document.activeElement!==canvas&&!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0015,-.35,.35)))});
  on('dblclick',reset);
  on('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=', 'Home'].includes(e.key))return;
   e.preventDefault();input();
   if(e.key==='Home')reset();
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.13:.13;
   else if(e.key.startsWith('Arrow'))elev=clamp(elev+(e.key==='ArrowUp'?.09:-.09),.035,1.46);
   else zoom(e.key==='-'?1.12:.9)
  });
  return ()=>{visible=false;cancelAnimationFrame(frame);ctl.abort();obs.disconnect();ro.disconnect();model?.dispose()}
 })
</script>
{#if site}
 <div class="inlineScene" class:home={site==='slope'} class:paper={site==='drawing'} class:ready id={site+'-3d'}>
  <img src={base+'/'+poster} alt={name} />
  {#if !failed}
   <canvas bind:this={canvas} tabindex="0" aria-label={name+' in 3D. Ziehen zum Drehen, anklicken und scrollen zum Zoomen.'}></canvas>
   <div class="tools">
    {#if site==='drawing'}<button onclick={()=>switchView(mode==='drawing'?'assembled':'drawing')}>{mode==='drawing'?'Zusammenfügen':'Geschosse trennen'}</button>{/if}
    <button onclick={()=>paused=!paused}>{paused?'Tour starten':'Tour pausieren'}</button>
    <button onclick={()=>reset()}>Zurücksetzen</button>
   </div>
  {/if}
 </div>
{:else}
<section class="study" id={hang?"hangstudie":"studie"}>
 {#if hang}
 <div class="label">Haus am Hang / 3D-Studie</div><h2>Vom Keller bis zum Dach.</h2>
 <div class="floors" id="hangmodell" style="scroll-margin-top:8px">
 {#each [['full','Gesamtansicht'],['split','Explosionsansicht'],['2','Obergeschoss'],['1','Erdgeschoss'],['0','Untergeschoss']] as view}
 <button aria-pressed={mode===view[0]} onclick={()=>switchView(view[0])}>{view[1]}</button>
 {/each}
 </div>
 {:else}<div class="label">Kühwies / 3D-Studie</div><h2>Ein Haus von allen Seiten.</h2>{/if}
 <div class="stage" id={hang?undefined:"modell"}>
 {#if failed}<img src={base+'/'+(hang?'9.jpg':'slope.png')} alt="Projektansicht"/><p>Für die interaktive Ansicht bitte WebGL 2 im Browser aktivieren.</p>
 {:else}
 <canvas bind:this={canvas} tabindex="0" aria-label="3D-Haus. Ziehen oder Pfeiltasten zum Drehen, Klick und Mausrad oder Plus und Minus zum Zoomen."></canvas>
 {/if}
 </div>
 {#if !failed}<div class="tools"><button onclick={()=>paused=!paused}>{paused?'Tour starten':'Tour pausieren'}</button><button onclick={()=>reset()}>Zurücksetzen</button></div>
 {/if}
 <div class="line"><span>Ziehen zum Drehen · Anklicken und scrollen oder mit zwei Fingern zoomen</span><span>Entwurfsstudie · Masse angenähert</span></div>
</section>
{/if}
<style>
 .inlineScene{position:relative;isolation:isolate;scroll-margin-top:12px;background:radial-gradient(ellipse at 48% 47%,#51554a,#272921 57%,#151613)}
 .inlineScene.paper{background:#f8f8f4}
 .inlineScene img{max-height:85svh;aspect-ratio:1672/941}
 .inlineScene.home img{max-height:85vh}
 .inlineScene.paper img{object-fit:contain}
 .inlineScene.ready img{visibility:hidden}
 .inlineScene canvas{position:absolute;inset:0;width:100%;height:100%;outline-offset:-3px;outline-color:var(--lime);cursor:grab;touch-action:none}
 .inlineScene canvas:active{cursor:grabbing}
 .inlineScene:not(.ready) .tools{visibility:hidden}
 .paper .tools button:last-child{background:#222;color:white}
 @media(max-width:760px){
  .inlineScene:not(.home) img{aspect-ratio:1}
  .inlineScene:not(.home) canvas{height:calc(100% - 44px)}
  .inlineScene .tools button{font-size:clamp(8px,2.4vw,11px);height:34px;padding:0 1.65vw}
  .inlineScene .tools{left:6px;bottom:6px}
  .inlineScene.home .tools button{height:25px;font-size:9px}
  .inlineScene.home canvas{height:calc(100% - 32px)}
 }
</style>



