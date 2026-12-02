/* =====================================================================
   JAVASCRIPT – Portfolio de Doguy ZENG KOUEREY
   Tout le code est dans une fonction qui s’exécute seule (IIFE) pour ne
   pas polluer le reste de la page.
   Contenu : thème clair/sombre, menu mobile, texte qui s’écrit,
   apparitions au défilement, compteurs, jauges, timelines, filtres,
   copie de l’e-mail et formulaire de contact.
   ===================================================================== */
(function(){
// Raccourcis : $ sélectionne un élément, $$ en sélectionne plusieurs
var d=document,root=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
// Vrai si le visiteur a demandé moins d’animations : on les désactive alors
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Signale au CSS que JavaScript fonctionne (active les animations d’apparition)
root.classList.add('js');

// THÈME : le bouton alterne clair/sombre et mémorise le choix dans le navigateur (localStorage)
var tb=$('#theme');
function isDark(){return root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches)}
function icon(){tb.innerHTML='<svg class="i"><use href="#i-'+(isDark()?'sun':'moon')+'"/></svg>'}
try{var t=localStorage.getItem('theme');if(t)root.dataset.theme=t}catch(e){}
icon();
tb.addEventListener('click',function(){var n=isDark()?'light':'dark';root.dataset.theme=n;icon();try{localStorage.setItem('theme',n)}catch(e){}});

// MENU MOBILE : le bouton hamburger ouvre et ferme la liste de liens
var nav=$('#nav'),bg=$('#burger');
function closeMenu(){nav.classList.remove('open');bg.setAttribute('aria-expanded','false');bg.innerHTML='<svg class="i"><use href="#i-menu"/></svg>'}
bg.addEventListener('click',function(){var o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.innerHTML='<svg class="i"><use href="#i-'+(o?'x':'menu')+'"/></svg>'});
$$('a',nav).forEach(function(a){a.addEventListener('click',closeMenu)});

// TEXTE QUI S’ÉCRIT : modifiez les phrases de la liste « roles » pour changer ce qui s’affiche à l’accueil
var roles=['Étudiant en Ingénierie de Conception','Développeur web et logiciel','Formateur en Bureautique','Futur ingénieur en informatique'],tp=$('#typed'),ri=0,ci=0,del=false;
function type(){
  var w=roles[ri];
  if(reduce){tp.textContent=w;return}
  tp.textContent=w.slice(0,ci);
  if(!del&&ci<w.length){ci++;setTimeout(type,70)}
  else if(!del){del=true;setTimeout(type,1500)}
  else if(ci>0){ci--;setTimeout(type,35)}
  else{del=false;ri=(ri+1)%roles.length;setTimeout(type,300)}
}
type();

// COMPTEUR ANIMÉ : monte de 0 jusqu’à la valeur de l’attribut data-count
function count(el){var to=+el.dataset.count,s=null;function f(ts){if(!s)s=ts;var p=Math.min((ts-s)/1200,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}reduce?el.textContent=to:requestAnimationFrame(f)}
// APPARITIONS : quand un élément entre à l’écran, on lui ajoute la classe .in, on lance les compteurs et on remplit les jauges
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting||!root.classList.contains('ready'))return;var el=e.target;el.classList.add('in');
  $$('[data-count]',el).forEach(count);if(el.dataset.count)count(el);
  $$('[data-w]',el).forEach(function(b){b.style.width=b.dataset.w+'%'});io.unobserve(el)})},{threshold:.15});
$$('[data-r],.tl li').forEach(function(el){io.observe(el)});

// SUIVI DU DÉFILEMENT : barre de progression, bouton retour, liens du menu
var pr=$('#progress'),top=$('#top'),links=$$('nav a'),secs=links.map(function(a){return $(a.getAttribute('href'))});
// À chaque défilement : met à jour la barre, le bouton retour, les timelines et le lien actif du menu
function onScroll(){
  var y=scrollY,h=root.scrollHeight-innerHeight;
  pr.style.transform='scaleX('+(h>0?y/h:0)+')';
  top.classList.toggle('show',y>600);
  $$('.tl').forEach(function(tl){var r=tl.getBoundingClientRect(),p=(innerHeight*.7-r.top)/r.height;tl.style.setProperty('--p',Math.max(0,Math.min(1,p)))});
  var cur=-1;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<innerHeight*.4)cur=i});
  links.forEach(function(a,i){a.classList.toggle('on',i===cur)});
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
top.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

// FILTRES : un clic sur un bouton cache les cartes dont data-cat ne correspond pas
$$('[data-filter]').forEach(function(bar){
  var box=$('#'+bar.dataset.filter);
  bar.addEventListener('click',function(e){
    var b=e.target.closest('.fb');if(!b)return;
    $$('.fb',bar).forEach(function(x){x.classList.toggle('on',x===b)});
    $$('[data-cat]',box).forEach(function(c){
      var ok=b.dataset.f==='all'||c.dataset.cat===b.dataset.f;
      c.classList.toggle('hide',!ok);
      if(ok){c.classList.add('in');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
    });
  });
});

// MESSAGE DE CONFIRMATION : s’affiche 2 secondes puis disparaît
var toast=$('#toast'),tt;
function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},2200)}
// Bouton « Copier » : place l’adresse e-mail dans le presse-papiers
$('#copy').addEventListener('click',function(){
  var m='doguyzeng@gmail.com';
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(m).then(function(){say('Adresse copiée')},function(){say(m)})}else{say(m)}
});
// FORMULAIRE : aucun serveur, ouvre la messagerie du visiteur avec le message prérempli (mailto)
$('#form').addEventListener('submit',function(e){
  e.preventDefault();var f=e.target,
  s=encodeURIComponent('Message depuis votre portfolio – '+f.nom.value),b=encodeURIComponent(f.msg.value+'\n\n'+f.nom.value+' ('+f.mail.value+')');
  say('Ouverture de votre messagerie…');location.href='mailto:doguyzeng@gmail.com?subject='+s+'&body='+b;
});
// BOUTON MÉMOIRE : tant que le mémoire n'est pas publié, on affiche un message au lieu de télécharger
$('#memoire').addEventListener('click',function(){say('Téléchargement disponible après la soutenance')});

// Met à jour l’année du pied de page automatiquement
$('#year').textContent=new Date().getFullYear();
// SQUELETTE DE LA PHOTO : tant que l'image n'est pas chargée, on affiche une zone grise animée
var pimg=$('.photo img'),pwrap=pimg&&pimg.parentNode;
if(pimg&&!pimg.complete){
  pwrap.classList.add('skeleton');
  var ready=function(){pwrap.classList.remove('skeleton')};
  pimg.addEventListener('load',ready);pimg.addEventListener('error',ready);
}

// ÉCRAN DE CHARGEMENT : disparaît quand tout est chargé, ou après 4 s au maximum (connexion très lente)
var ld=$('#loader');
function hideLoader(){
  if(!ld)return;
  var l=ld;ld=null;
  root.classList.add('ready');                       // autorise les animations d'apparition
  l.classList.add('done');setTimeout(function(){l.remove()},600);
  // On ré-observe les éléments pour lancer les animations de l'accueil, maintenant visibles
  $$('[data-r],.tl li').forEach(function(el){io.unobserve(el);io.observe(el)});
}
if(d.readyState==='complete')hideLoader();
else{addEventListener('load',hideLoader);setTimeout(hideLoader,4000)}
})();
