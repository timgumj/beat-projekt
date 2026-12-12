<script>import Arrow from './Arrow.svelte';let {items,slug}=$props()</script>
<div>{#each items as item,i}
<details name={slug} open={i===0}><summary><small>0{i+1}</small>{item[0]}</summary><p>{item[1]}</p><a class="under" href={'https://beatfeurer.ch/'+slug+'/#'+item[2]}>Mehr erfahren <Arrow/></a></details>
{/each}</div>
