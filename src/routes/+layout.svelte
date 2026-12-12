<script>
 import {base} from '../lib/base.js';
 import '../style.css';
 import Arrow from '../lib/Arrow.svelte';
 import {afterNavigate} from '$app/navigation';
 let {children}=$props();
 let menu=$state(false),y=$state(0);
 afterNavigate(()=>menu=false);
 const nav=[['Home','/'],['Bauphilosophie','/#philosophie'],['Projekte','/projekt/'],['3D-Modell','/projekt/#modell'],['Über Beat','/#beat'],['Angebote','/#angebote']];
</script>
<svelte:window bind:scrollY={y} onkeydown={e=>{if(e.key==='Escape')menu=false}}/>
{#snippet brand()}
<a class="brand" href="{base}/" aria-label="Beat Feurer Startseite"><svg viewBox="0 0 52 52" fill="currentColor" aria-hidden="true"><path d="M5 0H30C42 0 49 5 49 14C49 19 46.5 22 42 24.5C48.5 26.5 52 30.5 52 37C52 47 44 52 31 52H21V39H30C34 39 36 37.5 36 35C36 32.5 34 31 30 31H21V19H30C33.5 19 35 17.5 35 15C35 12.5 33 11 29.5 11H13V52H4Q0 52 0 48V5Q0 0 5 0Z"/></svg><span>Beat Feurer<small>Natürliches Bauen</small></span></a>
{/snippet}
<header class:solid={y>50} class:open={menu}>
 {@render brand()}
 <nav>{#each nav as link}<a href={base+link[1]} onclick={()=>menu=false}>{link[0]}</a>{/each}</nav>
 <a class="contact" href="#kontakt" onclick={()=>menu=false}>Kontakt <Arrow/></a>
 <button class="toggle" aria-expanded={menu} onclick={()=>menu=!menu}>{menu?'Schliessen':'Menü'}<span></span></button>
</header>
<main>{@render children()}</main>
<footer id="kontakt">
 <div class="label">Kontakt</div>
 <a class="mail" href="mailto:beat@beatfeurer.ch">beat@beatfeurer.ch <Arrow/></a>
 <div class="foot">
 <div>{@render brand()}<br>Binzhaldenstrasse 5a<br>CH-8636 Wald ZH<br><a href="tel:+41794412824">+41 79 441 28 24</a></div>
 <div>{#each nav as link}<a href={base+link[1]}>{link[0]}</a><br>{/each}</div>
 <div><a href="https://beatfeurer.ch/kontakt/">Kontaktformular <Arrow/></a><br><a href="https://beatfeurer.ch/">Newsletter <Arrow/></a><br><a href="https://beatfeurer.ch/impressum/">Impressum & Datenschutz <Arrow/></a></div>
 <a href="#top">Nach oben <Arrow angle={-45}/></a>
 </div>
 <div class="line"><span>© Beat Feurer</span><a href="https://zorawebdesign.com/">Design by ZoraWebDesign <Arrow/></a></div>
</footer>
