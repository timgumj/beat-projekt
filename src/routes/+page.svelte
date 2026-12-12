<script>
 import {base} from '../lib/base.js';
 import Model from '../lib/Model.svelte';
 import Arrow from '../lib/Arrow.svelte';
 import Hero from '../lib/Hero.svelte';
 import Rows from '../lib/Rows.svelte';
 import {projects,principles,services} from '../lib/data.js';
</script>
<svelte:head><title>Beat Feurer — Natürliches Bauen</title></svelte:head>
<Hero/>
<section id="philosophie" class="dark">
 <div class="grid"><div class="label">Bauphilosophie</div><div><h2>Eine andere Welt ist möglich.</h2><p class="lead">Das Haus ist unsere dritte Haut. Es darf atmen und uns Schutz bieten. Und es soll zeigen, wer wir sind.</p><p>Was gibt uns Geborgenheit? Für mich beginnt es mit dem Blick ins Grüne. Der Garten, das Licht und die Materialien bestimmen mit, wie wir uns zu Hause fühlen.</p></div></div>
 <div class="expand"><Model site="slope" name="Holzhäuser am Hang in Kühwies" poster="slope.png"/></div>
 <div class="split"><h2>Was ein Haus ausmacht<em>.</em></h2>
 <Rows items={principles} slug="bauphilosophie"/></div>
</section>
<section class="archive">
 <div class="grid"><div class="label">Neue Wohnformen</div><div><h2>Gemeinsam statt einsam</h2><p class="lead">Wie können mehrere Generationen füreinander da sein und trotzdem ihren eigenen Rückzugsort haben?</p><a class="under" href="{base}/projekt/">Alle Projekte <Arrow/></a></div></div>
 <div class="cards">{#each projects as p,i}<a href={base+'/projekt/#'+p.id}><div><img loading="lazy" src={base+'/'+p.images[0]} alt={p.name}/></div><h3>{p.name} <Arrow/></h3><span>0{i+1} &nbsp; / &nbsp; {p.type}</span></a>{/each}</div>
</section>
<aside><div class="label">Kühwies / Interaktiv</div><h2>Rundgang in 3D<em>.</em></h2><a class="action" href="{base}/projekt/#modell"><span>Modell erkunden</span><b><Arrow/></b></a></aside>
<section id="beat" class="bio">
 <img src="{base}/beat.jpg" alt="Beat Feurer im Grünen" loading="lazy"/>
 <div><div class="label">Über Beat</div><h2>Beat Feurer</h2><h3>Verbunden mit Herz und Seele</h3>
 <p>Ich bin ein naturverbundener, bodenständiger Herzensmensch. In Ihr Wohnprojekt bringe ich meine langjährige Erfahrung im Bauen ein, vom architektonischen Entwurf bis zur energetischen und emotionalen Wirkung eines Raums.</p>
 <p>Meine Kindheit in Japan hat meinen Blick auf das Wohnen geprägt. Heute verbinde ich Wohn- und Architekturpsychologie mit Feng Shui, Vaastu und spiritueller Baubegleitung. Mit Proportionen, Materialien und der Ausrichtung des Hauses möchte ich Räume schaffen, in denen Sie sich wohlfühlen und Ihre Ideen entfalten können.</p>
 <a class="under" href="https://beatfeurer.ch/uber-beat/">Mehr über mich <Arrow/></a></div>
</section>
<section class="dark" id="angebote"><div class="grid"><div class="label">Meine Angebote</div><h2>Ich begleite Sie vom ersten Gedanken bis zum eigenen Haus.</h2></div><Rows items={services} slug="begleitungen"/></section>


