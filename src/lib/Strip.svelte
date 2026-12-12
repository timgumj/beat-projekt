<script>
 import {base} from './base.js';
 import Arrow from './Arrow.svelte';
 let {project,show}=$props();
 let start=$state(0),width=$state(1200);
 const total=$derived(project.images.length);
 const columns=$derived(Math.min(total,width<=1024?4:6));
 const visible=$derived(Array.from({length:columns},(_,j)=>(start+j)%total));
 function move(d){start=(start+d+total)%total}
</script>
<svelte:window bind:innerWidth={width}/>
<div class="rail" class:short={total<=columns} role="group" aria-label={'Bilder '+project.name}>
 {#if total>columns}<button class="step" aria-label="Vorherige Bilder" onclick={()=>move(-1)}><Arrow angle={225}/></button>{/if}
 <div class="strip" style:--cols={columns}>
 {#each visible as i (i)}
 <button aria-label={project.name+' Bild '+(i+1)+' vergrössern'} onclick={()=>show(project,i)}><img loading="lazy" src={base+'/'+project.images[i]} alt={project.name+' '+(i+1)}/></button>
 {/each}
 </div>
 {#if total>columns}<button class="step" aria-label="Weitere Bilder" onclick={()=>move(1)}><Arrow angle={45}/></button>{/if}
</div>
<style>
 .rail{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;align-items:center;gap:14px}
 .short{grid-template-columns:1fr}
 .strip{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:clamp(5px,.9vw,17px)}
 .strip button{overflow:hidden;background:#151515}
 img{aspect-ratio:1.28;max-height:34vh;transition:transform .32s}
 button:hover img{transform:scale(1.05)}
 .step{height:52px;min-width:0;padding:0;color:var(--lime);display:grid;place-items:center;transition:.2s}
 .step:hover,.step:focus-visible{color:black;background:var(--lime)}
 .step :global(svg){width:29px;height:29px}
 @media(max-width:700px){.rail:not(.short){grid-template-columns:30px minmax(0,1fr) 30px;gap:5px;margin-inline:-3vw}.step :global(svg){width:23px;height:23px}img{aspect-ratio:.86}}
</style>
