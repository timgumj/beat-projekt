<script>
 import {base} from './base.js';
 import Arrow from './Arrow.svelte';
 let {project=false}=$props();
 const slides=[['hero','Kühwies','Österreich','kuehwies'],['forest','Gibswil','Schweiz','gibswil'],['center','Transformation Center','Sozialprojekt','zentrum']];
 let current=$state(0);
</script>
<div id="top" class="hero">
 {#each slides as s,k}<img class:active={k===current} src={base+'/'+s[0]+'.png'} alt={s[1]+' – Visualisierung'} aria-hidden={current!==k} fetchpriority={k===0?'high':'low'}>{/each}
 <div class="headline">
 <div class="label">{project?'Projektarchiv / 04':'Natürliches Bauen'}</div>
 <h1>{project?'Neue':'Wohnen als'}<br>{project?'Wohnformen':'Kraftquelle'}<em>.</em></h1>
 <a class="action" href={project?'#modell':base+'/projekt/'}><span>{project?'3D-Modell ansehen':'Projekte entdecken'}</span><b><Arrow angle={project?135:0}/></b></a>
 </div>
 <div class="picks" aria-label="Projektvorschau">
 {#each slides as slide,i}
 <button aria-pressed={i===current} onclick={()=>current=i} onmouseenter={()=>current=i}>
 <img src={base+'/'+slide[0]+'.png'} alt=""/><span><small>{slide[2]}</small>{slide[1]}</span><Arrow angle={45}/></button>
 {/each}
 </div>
 <div class="heronote">{project?'Vier Entwürfe für ein Leben zwischen Gemeinschaft und Rückzug.':'Ich entwerfe Häuser aus Holz, die sich in die Landschaft einfügen und zu den Menschen passen, die darin leben.'}</div>
 <a class="scroll" href={project?'#modell':'#philosophie'}><Arrow angle={135}/> Scrollen</a>
</div>
