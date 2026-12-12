<script>
 import {base} from '../../lib/base.js';
 import Strip from '../../lib/Strip.svelte';
 import Arrow from '../../lib/Arrow.svelte';
 import Model from '../../lib/Model.svelte';
 import Hero from '../../lib/Hero.svelte';
 import {projects} from '../../lib/data.js';
 let enlarged=$state(false),dialog,active=$state(projects[0]),index=$state(0);
 function show(p,i){enlarged=false;active=p;index=i;dialog.showModal()}
 function next(d){enlarged=false;index=(index+d+active.images.length)%active.images.length}
 function keys(e){if(dialog?.open && ['ArrowLeft','ArrowRight'].includes(e.key))next(e.key==='ArrowLeft'?-1:1)}
</script>
<svelte:window onkeydown={keys}/>
<svelte:head><title>Neue Wohnformen — Beat Feurer</title></svelte:head>
<Hero project/>
<Model/>
<section id="ideen"><div class="grid"><div class="label">Gemeinsam statt einsam</div><div><h2>Das Wir ist das neue Ich.</h2><p class="lead">Einsamkeit betrifft Menschen jeden Alters. Wieso tun wir uns nicht zusammen?</p><p>Familien, Alleinlebende und ältere Menschen können einander im Alltag unterstützen. Diese vier Projekte zeigen unterschiedliche Wege, Wohnen und Gemeinschaft zu gestalten.</p></div></div>
{#each projects as p,i}<a class="index" href={'#'+p.id}><small>0{i+1}</small>{p.name}<span><Arrow angle={135}/></span></a>{/each}</section>
{#each projects as p,i}
<section class="project" id={p.id}>
 <div class="label">0{i+1} &nbsp; / &nbsp; {p.type}</div><h2>{p.name}</h2>
 {#if i===3}<a class="model-link" href="#hangmodell">Haus in 3D ansehen <Arrow angle={135}/></a>{/if}
 <Model site={['aerial','forest','center','drawing'][i]} poster={p.images[0]} name={p.name}/>
 <div class="line"><span>{i===3?'3D-Zeichnung · Geschosse und Dach':'3D-Studie · Ziehen zum Drehen, anklicken und scrollen zum Zoomen'}</span>
 {#if !i}<button class="under" onclick={()=>show(p,3)}>Original anzeigen <Arrow angle={45}/></button>{/if}
 <button onclick={()=>show(p,0)}>Galerie ({p.images.length}) <Arrow/></button></div>
 <div class="grid description"><h3>{p.subtitle}</h3><div><p>{p.text}</p><p>{p.more}</p>
 {#if i===2}<a class="under" href="https://www.youtube.com/watch?v=AeN0wVE-mCE">Videopräsentation <Arrow/></a>{/if}</div></div>
 <Strip project={p} {show}/>
 {#if i===3}<Model hang/>{/if}
</section>
{/each}
<dialog bind:this={dialog} aria-label="Bildergalerie"><div class="viewer">
 <div class="line"><span>{active.name}</span><button onclick={()=>dialog.close()}>Schliessen ×</button></div>
 <div class="zoom" class:enlarged><button aria-label={enlarged?"Verkleinern":"Vergrössern"} onclick={()=>enlarged=!enlarged}><img src={base+'/'+active.images[index]} alt={active.name}/></button></div>
 <div class="line"><button aria-label="Zurück" onclick={()=>next(-1)}><Arrow angle={225}/></button><span>{index<active.renders?'KI-Visualisierung':active.images[index].endsWith('.svg')?'Planzeichnung':active.id==='hang'&&index>=1&&index<=3?'KI-Restaurierung':'Original'} · {index+1} / {active.images.length}</span><button aria-label="Weiter" onclick={()=>next(1)}><Arrow angle={45}/></button></div>
 </div></dialog>


