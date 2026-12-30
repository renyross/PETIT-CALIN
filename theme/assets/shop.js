const dialog=document.querySelector('dialog'),panel=document.querySelector('#panel'),demo=document.body.classList.contains('demo')
const products=new Map([...document.querySelectorAll('article')].map(a=>[a.dataset.id,a]))
let likes=JSON.parse(localStorage.getItem('pcLikes')||'{}'),basket=JSON.parse(localStorage.getItem('pcCart')||'[]')
function sync(){
 localStorage.setItem('pcLikes',JSON.stringify(likes))
 localStorage.setItem('pcCart',JSON.stringify(basket))
 document.querySelectorAll('[data-like]').forEach(x=>{if(x.matches('.action'))x.textContent=likes[x.dataset.like]?'Retirer des favoris ✓':'Ajouter aux favoris';x.classList.toggle('active',!!likes[x.dataset.like]);x.setAttribute('aria-pressed',!!likes[x.dataset.like])})
 if(demo)document.querySelector('#count').textContent=basket.length||''
}
let hoveringMenu=false
function show(title){
 if(!hoveringMenu && dialog.matches('.flyout')){
  dialog.close()
  dialog.classList.remove('flyout')
 }
 delete panel.dataset.resume
 dialog.classList.remove('expandedChat','mega','compactMenu')
 panel.replaceChildren()
 const h=document.createElement('h2');h.textContent=title;panel.append(h)
 if(!dialog.open){
  if(hoveringMenu)dialog.show()
  else dialog.showModal()
 }
}
function list(ids){
 if(!ids.length)panel.append('Aucun article pour le moment.')
 ids.forEach(id=>{const a=products.get(String(id));if(a)panel.append(a.cloneNode(true))})
}
function openPanel(t){
 show(t)
 if(t==='Menu')mega()
 if(t==='À propos'){
  panel.insertAdjacentHTML('beforeend','<div class="aboutPhoto"></div><h3>Petit Câlin · Tendresse et douceur</h3><p>Un ours qui reste sur le fauteuil, un lapin qui voyage dans le sac ou un renard offert pour un anniversaire… Chez Petit Câlin, nous aimons les peluches qui prennent une place dans le quotidien.</p><p>Parcourez nos collections par animal ou par occasion. Nos guides vous aident à choisir le format et à prendre soin de votre compagnon.</p><a href="'+(demo?'#collection':'/collections/all')+'">Découvrir les collections</a><a href="'+(demo?'':'/')+'#guides">Lire nos conseils</a>')
 }
 if(t==='Recherche'){
 panel.insertAdjacentHTML('beforeend','<form action="/search"><input type="search" name="q" placeholder="Rechercher une peluche" required><button>　→</button></form><div></div>')
 const f=panel.querySelector('form'),out=f.nextElementSibling
 if(demo)f.onsubmit=e=>e.preventDefault()
 f.q.focus()
 f.q.oninput=async()=>{const q=f.q.value.toLowerCase();out.replaceChildren();if(!q)return
 if(['doudou personnalisable','doudou personnalise'].includes(q.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,''))){const link=document.createElement('a');link.textContent='Doudou personnalisé';link.href=demo?'#collection-doudou-personnalise':'/collections/doudou-personnalise';out.append(link);return}
 if(demo){for(const a of products.values())if(a.textContent.toLowerCase().includes(q))out.append(a.cloneNode(true));if(!out.children.length)out.append('Aucun résultat')}
 else{const r=await fetch('/search/suggest.json?resources[type]=product&q='+encodeURIComponent(q));if(!r.ok)return;const data=await r.json();if(q!==f.q.value.toLowerCase())return;for(const p of data.resources.results.products){const a=document.createElement('a');a.href=p.url;a.textContent=p.title;out.append(a)}}}
 }
 if(t==='Favoris'){if(!Object.keys(likes).length)panel.append('Votre liste est vide.');for(const [id,p] of Object.entries(likes)){if(products.has(id))list([id]);else{const a=document.createElement('a');a.textContent=p.name;a.href=p.url;panel.append(a)}}}
 if(t==='Panier')renderBag()
 if(t==='Compte')accountPage()
 if(t==='Pays')countryPicker()

}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return
 const d=b.dataset
 if(b.matches('.close,a')&&dialog.open)dialog.close()
 if(d.step){
 const rail=b.parentNode.nextElementSibling
 if(rail.closest('.recommendations')&&rail.scrollWidth<=rail.clientWidth){
  if(Number(d.step)>0)rail.append(...Array.from(rail.children).slice(0,2))
  else rail.prepend(...Array.from(rail.children).slice(-2))
  return
 }
 const stops=Array.from(rail.children,c=>c.offsetLeft-rail.firstElementChild.offsetLeft)
 const position=Number(d.step)>0?stops.find(x=>x>rail.scrollLeft+2):stops.reverse().find(x=>x<rail.scrollLeft-2)
 rail.scrollTo({left:position??0,behavior:'smooth'})
 }
 if(d.family!==undefined){
  if(+d.family>=0){show('Menu');mega(+d.family)}
  else{
   show('Explorer')
   panel.insertAdjacentHTML('beforeend',`<div class="exploreMenu"><a href="${demo?'#collection':'/collections/all'}">Toutes nos collections</a><a href="${pageURL('blog')}">Le Journal</a><a href="${pageURL('carte')}">Carte cadeau</a><a href="${pageURL('faq')}">Centre d’aide</a><a href="${pageURL('suivre-ma-commande')}">Suivre ma commande</a><a href="${pageURL('coordonnees')}">Nous contacter</a><button data-panel="À propos">À propos</button></div>`)
  }
 }
 if(d.panel)openPanel(d.panel)
 if(d.group){location.hash='collection-'+[1,2,3,4,5,6][d.group]}
 if(d.open){dialog.close();location.hash='produit-'+d.open}
 if(d.like){const a=products.get(d.like)?.querySelector('.item');if(likes[d.like])delete likes[d.like];else likes[d.like]={name:a?.textContent||document.querySelector('h1').textContent,url:a?.href||location.href};if(dialog.open&&panel.firstChild.textContent==='Favoris')openPanel('Favoris')}
 if(d.add){for(let n=0;n<(b.matches('.action')?Math.min(99,Math.max(1,Math.floor(document.querySelector('.qty').value))):1);n++)basket.push(b.matches('.action')?selection:d.add);openPanel('Panier')}
 
 sync()
})
sync()
const label=a=>a.querySelector('.item').childNodes[1].textContent
const amount=a=>parseFloat(a.querySelector('strong').textContent.replace(',','.'))
const money=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'})
let selection
const catalog=document.querySelector('.catalog')
const palette=['#bd8751','#f5e8d4','#c46632','#34302e','#dfb67c','#ebb7b6','#f5eee1','#dd9954','#a86a35']
const shades=['Caramel','Ivoire','Roux','Noir','Miel','Rose','Crème','Abricot','Cannelle']
if(demo)for(const [id,card] of products){
 const colors=[...new Set([+id,1,5,3,0,4])]
 const dots=document.createElement('span')
 dots.className='dots'
 for(const n of colors){
 const dot=document.createElement('i')
 dot.style.backgroundColor=palette[n]
 dot.title=shades[n]
 dot.setAttribute('role','img')
 dot.setAttribute('aria-label',shades[n])
 dots.append(dot)
 }
 card.querySelector('.item').append(dots)
}
const categories=['Tous les produits','Ours en peluche','Animaux en peluche','Grands formats','Les petits compagnons','Tons pastel','Idées cadeaux','Lapins','Nouveautés']
const sets=[[0,1,2,3,4,5,6,7,8],[0,3],[2,4,7,8],[0,2,3,8],[4,5,6,7],[1,5,6],[0,1,5,6],[1,5],[4,5,6,7]]
function tile(i){
 const a=products.get(String(i)).cloneNode(true)
 return a.outerHTML
}
function draw(){
 const [page,key]=location.hash.slice(1).split('-'),detail=page==='produit',active=detail||page==='collection'
 document.body.className='demo '+(active?detail?'product-page':'collection':'index')
 document.querySelector('#accueil').hidden=active
 catalog.hidden=!active
 if(!active){catalog.replaceChildren();document.title='Petit Câlin';if(!location.hash)scrollTo(0,0);requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());return}
 scrollTo(0,0)
 const i=/^[0-8]$/.test(key)?Number(key):0
 const custom=leaves.find(v=>location.hash==='#collection-'+slug(v));const ids=custom?(matches[custom]||[]):sets[i];const a=products.get(String(i)),title=custom|| (detail?label(a):i?categories[i]:'Nos peluches')
 document.title=title+' — Petit Câlin'
 const path='<div class="crumb"><a href="#">Accueil</a>　/　<a href="#collection">Collections</a>　/　'+title+'</div>'
 if(detail){
 const pic=a.querySelector('.photo').outerHTML
 const colors=[...new Set([i,1,5,3,0,4])],sizes=['Petit · 20 cm','Standard · 30 cm','Grand · 45 cm']
 const desc=['Son ruban crème et ses petites oreilles rondes donnent à Basile son air si sage.','Avec ses longues oreilles tombantes, Lou se blottit dans le creux du bras.','Roux se reconnaît à ses oreilles pointues et à son plastron blanc.','Deux oreilles noires et un ventre tout rond, Bao a tout du panda.','Cookie a les oreilles tombantes et le pelage couleur miel.','Une lapine aux longues oreilles dans un rose délicat.','La toison bouclée de Nuage encadre son petit museau crème.','Miel porte de fines rayures rousses et de longues moustaches.','Une crinière cannelle entoure le visage rond de Léo.']
 catalog.innerHTML=path+`<div class="detail"><div>${pic}</div><div class="buy"><h1>${title}</h1><p>Petit Câlin · Peluches animales</p><h3></h3><details class="variants"><summary>Version · <em></em></summary><div class="options">${colors.map(c=>'<button class="tone" aria-label="'+shades[c]+'" style="background:'+palette[c]+'"></button>').join('')}</div>Format<div class="options">${sizes.map(s=>'<button>'+s+'</button>').join('')}</div></details><button class="action" data-add="${i}">Ajouter au panier</button><button class="action" data-like="${i}">Ajouter aux favoris</button><small>Modèle de démonstration · Photo en ${shades[i].toLowerCase()}, prix et variantes indicatifs.</small></div></div><div class="description"><div><h3>Description</h3>${desc[i]}</div>${pic}</div><h3>Vous aimerez aussi →</h3><div class="grid">${sets[0].filter(n=>n!==i).slice(0,4).map(tile).join('')}</div><div class="story"><div>PETIT CÂLIN<h2>Nos peluches</h2><a class="cta" href="#collection">Découvrir</a></div></div>`
 const choice=[0,1]
 function pick(){
 catalog.querySelectorAll('.options').forEach((el,k)=>Array.from(el.children).forEach((b,j)=>{b.classList.toggle('chosen',choice[k]===j);b.setAttribute('aria-pressed',j===choice[k]);b.onclick=()=>{choice[k]=j;pick()}}))
 const color=shades[colors[choice[0]]]
 selection={id:i,choice:color+' · '+sizes[choice[1]],price:amount(a)+[-6,0,12][choice[1]]}
 catalog.querySelector('em').textContent=color+' · '+sizes[choice[1]]
 catalog.querySelector('h3').textContent=money(selection.price)
 }
 pick();enhance()
 }else{
 collectionPage(ids,title,path,i,custom)
 prepareFilters()
 }
 sync()
}
const items=(s,p='')=>s.split('|').map(v=>v[0]==='>'?'>'+p+v.slice(1):p+v)
const menu={
 'Nos peluches':{
  'Incontournables':items('Toutes nos peluches|Nouveautés|Meilleures ventes|Promotions'),
  'Par taille':items('Petites peluches|Peluches moyennes|Grandes peluches|Peluches XXL'),
  'Par style':items('Peluches réalistes|Peluches originales|Peluches douces|Peluches pour adultes')},
 'Animaux':{
  'Animaux domestiques':items('Lapin|Chat|Chaton|Chien|Teckel'),
  'Animaux de la ferme':items('Cheval|Vache|Mouton|Cochon|Canard|Poule'),
  'Animaux de la forêt':items('Loup|Renard|Hérisson|Écureuil|Raton laveur|Sanglier|Souris|Chauve-souris|Marmotte'),
  'Animaux de la savane':items('Lion|Girafe|Éléphant|Hippopotame'),
  'Animaux exotiques':items('Capybara|Panda|Panda roux|Koala|Singe|Tigre|Paresseux'),
  'Animaux aquatiques':items('Loutre|Baleine|Requin|Pieuvre|Tortue|Phoque|Pingouin|Crocodile|Axolotl|Grenouille')},
 'Ours':{'Nos ours':items('Ours classiques|Oursons|Ours géants|Ours blancs'),'Par style':items('Ours réalistes|Ours personnalisés|Ours avec cœur|Ours vintage')},
 'Kawaii':{'Animaux kawaii':items('Chats kawaii|Lapins kawaii|Capybaras kawaii'),'Nourriture':items('Avocats|Sushis|Fruits|Bubble tea|Pâtisseries'),'Peluches originales':items('Pieuvres réversibles|Peluches squishy|Porte-clés peluche')},
 'Fantastique':{'Créatures fantastiques':items('Licornes|Dragons|Dinosaures'),'Univers imaginaires':items('Créatures magiques|Monstres mignons|Animaux imaginaires')},
 'Doudous & Bébés':{
  'Doudous animaux':items('Lapin|Ours|Renard|Loutre|Chat|Chien|Girafe|Vache|Éléphant|Koala|Lion|Oie|Mouton|Panda|Autres animaux'),
  'Par type':items('Doudous plats|Doudous langes|Doudous mouchoirs|Doudous au crochet|Doudous étiquettes'),
  'Par destinataire':items('Doudous bébé|Doudous fille|Doudous garçon|Doudous naissance'),
  'Matières':items('Gaze de coton|Doudous fourrure'),
  'Personnalisation':items('Doudous personnalisés|Doudous avec prénom|Doudous brodés'),
  'Accessoires':items('Attaches doudous|Attaches tétines|Range-doudous')},
 'Géantes':{'Peluches grand format':items('Grandes peluches|Peluches géantes|Peluches XXL'),'Par animal':items('Ours géants|Licornes géantes|Lapins géants|Chiens géants|Chats géants|Capybaras géants')},
 'Personnalisation':{'Peluches personnalisées':items('Avec prénom|Avec photo|Avec message'),'Doudous personnalisés':items('Doudous bébé personnalisés|Doudous brodés'),'Idées cadeaux':items('Cadeaux personnalisés|Coffrets personnalisés')},
 'Réconfort':{'Douceur & détente':items('Peluches lestées|Peluches lestées adultes|Peluches anti-stress'),'Chaleur':items('Peluches bouillottes|Doudous bouillottes'),'Apaisement':items('Peluches qui respirent|Doudous musicaux|Doudous bruit blanc|Peluches veilleuses')},
 'Cadeaux':{'Par occasion':items('Anniversaire|Saint-Valentin|Noël|Naissance|Fête des Mères|Fête des Pères'),'Par destinataire':items('Pour bébé|Pour enfant|Pour adulte|Pour couple'),'Nos sélections':items('Coffrets cadeaux|Cadeaux personnalisés|Cartes cadeaux')}
}
const roots=Object.keys(menu)
const destinations=['Toutes nos peluches','Animaux en peluche','Ours en peluche','Kawaii','Fantastique','Doudous','Peluches géantes','Peluches personnalisées','Réconfort','Idées cadeaux']
function collectionName(root,group,v){
 if(root==='Animaux')return 'Peluche '+v.toLowerCase()
 if(group==='Doudous animaux')return 'Doudou '+v.toLowerCase()
 return v
}
const leaves=[...new Set([...destinations,...roots.flatMap(root=>Object.entries(menu[root]).flatMap(([group,values])=>values.map(v=>collectionName(root,group,v))))])]
const slug=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'-')
const menuFamilies=[[0,1,2,3,4,6],[5,8],[9,7],[]]
function mega(index=-1,family=menuFamilies.find(ids=>ids.includes(index))||roots.map((_,k)=>k)){
 dialog.classList.toggle('compactMenu',index<0)
 dialog.classList.add('mega')
 const mobile=matchMedia('(max-width:767.98px)').matches
 const pics=[2,4,0,3,7,1,8,5,6,0]
 const thumb=k=>'<span class="photo" style="background-position:'+pics[k]%3*50+'% '+Math.floor(pics[k]/3)*50+'%"></span>'
 const url=v=>demo?'#collection-'+slug(v):v===leaves[0]?'/collections/all':'/collections/'+slug(v)
 const root=roots[index]
 const branch=index<0?'':`<div class="branches">
  <div class="branchTop">${thumb(index)}<strong>${root}</strong></div>
  <a class="discoverAll" href="${url(destinations[index])}">${thumb(index)}<span>Découvrir toute la collection</span></a>
  <div class="menuGroups">${Object.entries(menu[root]).map(([group,values])=>
   `<div class="${group==='Animaux domestiques'?'domestic':''}"><h4>${group}</h4>${values.map(v=>
    `<a href="${url(collectionName(root,group,v))}">${v}</a>`).join('')}</div>`).join('')}</div>
  </div>`
 const help='<div class="menuHelp"><h3>Centre d’aide</h3>'+[
 ['Suivre ma commande','suivre-ma-commande'],
 ['FAQ','faq'],
 ['Le Journal','blog'],
 ['Nous contacter','coordonnees']
 ].map(([label,path])=>'<a href="'+pageURL(path)+'">'+label+'</a>').join('')+'</div>'
 if(mobile){mobileNavigation(index,branch,help);return}
 const previous=panel.querySelector('.roots')?.scrollTop||0
 panel.innerHTML='<div class="roots"><div class="menuBrand"><span class="brandLogo" role="img" aria-label="Petit Câlin — tendresse et douceur"></span></div>'+family.map(k=>'<button aria-expanded="'+(k===index)+'" data-root="'+k+'">'+thumb(k)+roots[k]+'<span class="sign">'+(k===index?'−':'+')+'</span></button>').join('')+(family.length===roots.length?help:'')+'</div>'+branch
 panel.querySelector('.roots').scrollTop=previous
 panel.querySelectorAll('[data-root]').forEach(b=>{
 const k=+b.dataset.root
 let timer
 if(!mobile && k!==index){
  b.onpointermove=e=>{
   if(e.pointerType!=='mouse'||timer)return
   timer=setTimeout(()=>{if(dialog.open&&b.isConnected)mega(k,family)},120)
  }
  b.onpointerleave=()=>{clearTimeout(timer);timer=null}
 }
 b.onclick=()=>{
 clearTimeout(timer)
 mega(k===index?-1:k,family)
 const current=panel.querySelector('[data-root="'+k+'"]')
 current.focus({preventScroll:true})
 if(mobile)current.scrollIntoView({block:'start'})
 }
 })
}
document.querySelectorAll('.track').forEach(track=>{
 const slides=track.querySelector('.slides')
 track.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>{
 const direction=Number(btn.dataset.move)
 const end=slides.scrollWidth-slides.clientWidth
 const step=slides.children[1].offsetLeft-slides.children[0].offsetLeft
 const next=direction>0&&slides.scrollLeft>=end-2?0:direction<0&&slides.scrollLeft<2?end:slides.scrollLeft+direction*step
 slides.scrollTo({left:next,behavior:'smooth'})
 })
})
dialog.addEventListener('close',()=>dialog.classList.remove('mega','compactMenu'))
leaves.push('Douceur & Réconfort')
const matches={'Oursons':[0],'Ours classiques':[0],'Anniversaire':[0,2,4,5],'Meilleures ventes':[4,5,6,7],'Peluches douces':sets[0],'Petites peluches':sets[4],'Grandes peluches':sets[3],'Animaux en peluche':[1,2,3,4,5,6,7,8],'Toutes nos peluches':[0,1,2,3,4,5,6,7,8],'Nouveautés':[4,5,6,7],'Idées cadeaux':[0,1,5,6],'Ours en peluche':[0],'Petits oursons':[0],'Peluche lapin':[1,5],'Peluche chat':[7],'Peluche chaton':[7],'Peluche chien':[4],'Peluche mouton':[6],'Peluche renard':[2],'Peluche lion':[8],'Peluche panda':[3]}

if(demo){window.addEventListener('hashchange',draw);draw()}
else{
 enhance();decorate()
}
function decorate(){
 const grid=catalog?.querySelector('.results')
 if(!grid)return
 if(grid.children.length>=7){
 grid.children[6].insertAdjacentHTML('beforebegin','<button class="sizeGuide">Guide des tailles</button>')
 grid.querySelector('.sizeGuide').onclick=()=>{show('Guide des tailles');panel.append('Mesurez la place disponible dans le sac ou sur le fauteuil. Pour une peluche assise, vérifiez si la hauteur indiquée comprend les oreilles.')}
 }
 sync()
}
function enhance(){
 const detail=catalog?.querySelector('.detail')
 if(!detail)return
 const buy=detail.querySelector('.buy'),gallery=detail.firstElementChild,desc=catalog.querySelector('.description'),photo=gallery.firstElementChild
 buy.prepend(catalog.querySelector('.crumb'))
 const fav=buy.querySelector('[data-like]')
 fav.className='wish';fav.setAttribute('aria-label','Mes favoris');fav.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5Z"/></svg>'
 buy.querySelector('h1').before(fav)
 gallery.className='gallery'
 if(photo){
 const secondary=desc.lastElementChild
 if(demo){secondary.className='closeups';secondary.removeAttribute('style');secondary.innerHTML='<div>'+photo.outerHTML+'</div><div>'+photo.outerHTML+'</div>'}
 gallery.append(secondary)
 }
 gallery.insertAdjacentHTML('afterbegin','<button class="similar">Produits similaires</button>')
 const price=buy.querySelector('h3')
 price.insertAdjacentHTML('beforebegin','<div class="anchors"><button>Description</button><button>Caractéristiques</button><button>Questions</button><button>Avis</button></div>')
 const models=demo?[...products.values()].sort((a,b)=>Number(b.dataset.id===fav.dataset.like)-Number(a.dataset.id===fav.dataset.like)):Array.from(catalog.querySelectorAll('.picks article'))
 price.insertAdjacentHTML('afterend','<div class="models"></div>')
 const thumbs=buy.querySelector('.models')
 for(const m of models.slice(0,6)){
 const thumb=m.querySelector('.photo,img')
 if(!thumb)continue
 const a=document.createElement('a');a.href=demo?'#produit-'+m.dataset.id:m.querySelector('.item').href;a.title=m.querySelector('.item').textContent;a.append(thumb.cloneNode());thumbs.append(a)
 }
 const add=buy.querySelector('.action')
 add.insertAdjacentHTML('beforebegin','<div class="order"><select class="qty" aria-label="Quantité" name="quantity">'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">Qté '+(i+1)+'</option>').join('')+'</select></div>')
 buy.querySelector('.order').append(add)
 buy.insertAdjacentHTML('beforeend','<button class="compare">Comparer les modèles</button><h3 class="questions">Une question sur cette peluche ?</h3>')
 const faq=document.querySelectorAll('#faq details')
 for(const el of Array.from(faq).slice(0,4))buy.append(el.cloneNode(true))
 desc.insertAdjacentHTML('beforeend','<div class="spec"></div>')
 const spec=desc.querySelector('.spec')
 spec.append(faq[2].cloneNode(true),faq[0].cloneNode(true),faq[1].cloneNode(true))
 const related=catalog.querySelector('.story')
 related.insertAdjacentHTML('beforebegin','<div class="reviews"><h3>L’avis de nos clients</h3>Aucun avis publié pour le moment.</div>')
 const picks=catalog.querySelector('.grid')
 picks.previousElementSibling.textContent='Modèles similaires'
 productLayout({detail,buy,desc,spec,related,picks,models,thumbs,fav,gallery,add})
 setupGallery(detail,buy,gallery,desc,spec,thumbs,photo)
 buy.querySelectorAll('.anchors button').forEach((el,k)=>el.onclick=()=>{
 const target=[buy.querySelector('.infoDesc'),spec.firstElementChild,buy.querySelector('.questions'),catalog.querySelector('.customerStories')][k]
 if(k<3)target.open=true
 target.scrollIntoView()
 })
 buy.querySelector('.compare').onclick=()=>{
 show('Comparer les modèles')
 for(const m of models){const row=m.querySelector('.item').cloneNode(true);row.classList.add('compareRow');panel.append(row)}
 }
}
document.querySelectorAll('[data-switch]').forEach(button=>button.onclick=()=>{
 const row=button.parentNode.nextElementSibling
 button.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===button))
 row.replaceChildren(...button.dataset.switch.split('').map(i=>products.get(i).cloneNode(true)));sync()
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(demo&&a?.hash==='#faq'&&!document.body.classList.contains('serviceOpen')){e.preventDefault();document.querySelector('#faq').scrollIntoView()}
})
function productLayout({detail,buy,desc,spec,related,picks,models,thumbs,fav,gallery,add}){
 const title=buy.querySelector('h1'),name=title.textContent.split(',')[0],id=Number(fav.dataset.like)
 const sub=buy.querySelector('p')
 if(demo){
 title.textContent=name
 sub.textContent='Peluche '+['ours','lapin','renard','panda','chien','lapin','mouton','chat','lion'][id]+' · '+shades[id]
 }
 const intro=document.createElement('div')
 intro.className='short'
 intro.textContent=desc.firstElementChild.textContent.replace(/^Description/,'').trim().split('. ')[0].slice(0,145)
 sub.after(intro)
 intro.insertAdjacentHTML('afterend','<div class="signature">Petit Câlin</div>')
 thumbs.insertAdjacentHTML('beforebegin','<div class="selectedModel">Modèle sélectionné · <b></b></div>')
 buy.querySelector('.selectedModel b').textContent=name
 if(!demo&&gallery.querySelector('img')){
 const self=document.createElement('a');self.href=location.href;self.append(gallery.querySelector('img').cloneNode());thumbs.prepend(self)
 }
 if(!add.disabled)add.textContent='Ajouter au panier'
 const order=buy.querySelector('.order')
 order.insertAdjacentHTML('beforebegin','<button type="button" class="shipping">Informations de livraison</button>')
 const note=buy.querySelector('small')
 if(note)desc.firstElementChild.append(note)
 const ref=demo?'PC-00'+(id+1):detail.dataset.ref
 if(ref){
 const code=document.createElement('p');code.textContent='Réf. '+ref;desc.querySelector('h3').after(code)
 }
 spec.querySelectorAll('summary')[0].textContent='Caractéristiques'
 spec.querySelectorAll('summary')[1].textContent='Dimensions et format'
 const shipping=spec.lastElementChild
 shipping.innerHTML='<summary>Livraison</summary>'
 if(detail.dataset.delivery){
 const a=document.createElement('a');a.href=detail.dataset.delivery;a.textContent='Consulter la politique d’expédition';shipping.append(a)
 }else shipping.append(demo?'Aucun envoi dans cette démonstration. Les tarifs et délais restent à confirmer.':'Les modalités disponibles dépendent de votre adresse de livraison.')
 buy.querySelector('.shipping').onclick=()=>{shipping.open=true;shipping.scrollIntoView({block:'center'})}
 const reviews=catalog.querySelector('.reviews')
 renderReviews(reviews,models)
 const others=models.filter(m=>m.dataset.id!==fav.dataset.like)
 function recommendations(){
 if(!others.length)return
 const wrap=document.createElement('div')
 wrap.className='shelf recommendations'
 wrap.innerHTML='<div class="heading"><div class="recTitle"><span class="eyebrow">Les coups de cœur</span><h3>Vous aimerez aussi</h3><p>D’autres compagnons à câliner ou à offrir.</p></div><button data-step="-1" aria-label="Précédent">←</button><button data-step="1" aria-label="Suivant">→</button></div><div class="rail"></div>'
 for(const original of others){
 const card=original.cloneNode(true)
 if(demo){
 const i=+card.dataset.id,item=card.querySelector('.item')
 item.childNodes[1].textContent=label(original).split(',')[0]
 item.querySelector('strong').insertAdjacentHTML('beforebegin','<span class="shade">'+shades[i]+'</span>')
 }
 wrap.lastElementChild.append(card)
 }
 if(others.length<=2)wrap.querySelectorAll('button[data-step]').forEach(x=>x.hidden=true)
 reviews.before(wrap)
 }
 recommendations()
 picks.previousElementSibling.remove();picks.remove()
 related.innerHTML='<div><h3>Une peluche à offrir ?</h3><button>Créer une carte de vœux →</button></div>'
 related.querySelector('button').onclick=()=>location.href=pageURL('carte')
 purchaseBar(detail,buy,add,name)

}
 document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{
  show(b.querySelector('strong').textContent)
  panel.append(b.querySelector('.cover').cloneNode(true),b.querySelector('[hidden]').textContent)
 })

document.querySelectorAll('.pc-block:not(.journal)').forEach(section=>{
 const row=section.querySelector('.pc-row'),cards=Array.from(row.children)
 const isFeature=section.classList.contains('feature')
 const desktop=()=>window.matchMedia('(min-width:768px)').matches
 let fixed,activeGroup=cards,index=0
 if(isFeature){
  const layout=document.createElement('div')
  layout.className='pc-layout'
  fixed=document.createElement('div')
  fixed.className='pc-fixed'
  row.before(layout)
  layout.append(fixed,row)
  fixed.append(cards[0])
 }
 const [prev,next]=section.querySelectorAll('[data-dir]')
 const viewport=window.matchMedia('(min-width:768px)')
 if(isFeature){
  viewport.addEventListener('change',()=>{renderFeature();update()})
  renderFeature()
 }
 function renderFeature(){
  if(!desktop()){row.replaceChildren(...activeGroup);row.scrollLeft=0;return}
  const head=activeGroup[index]
  const rest=activeGroup.slice(index+1).concat(activeGroup.slice(0,index))
  fixed.replaceChildren(head)
  row.replaceChildren(...rest)
  row.scrollLeft=0
 }
 function update(){
  if(isFeature&&desktop()){
   prev.disabled=index<=0
   next.disabled=index>=activeGroup.length-1
   return
  }
  prev.disabled=row.scrollLeft<2
  next.disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-2
 }
 row.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(row)
 for(const button of [prev,next])button.onclick=()=>{
  if(isFeature&&desktop()){
   const nextIndex=Math.max(0,Math.min(activeGroup.length-1,index+(button===next?1:-1)))
   if(nextIndex===index)return
   index=nextIndex
   renderFeature()
   update()
   return
  }
  const offsets=Array.from(row.children,c=>c.offsetLeft-row.firstElementChild.offsetLeft)
  const target=button===next?offsets.find(x=>x>row.scrollLeft+3):offsets.reverse().find(x=>x<row.scrollLeft-3)
  row.scrollTo({left:target??0,behavior:'smooth'})
 }
 section.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>{
  for(const tab of section.querySelectorAll('[data-tab]'))tab.setAttribute('aria-pressed',tab===btn)
  const group=[cards,[2,4,5,7,3],[1,6,0,3,7],[8,0,9,1]][btn.dataset.tab]
  activeGroup=group.map(n=>typeof n==='number'?cards[n]:n)
  index=0
  renderFeature()
  update()
 })
 update()
})

document.querySelector('.toTop').onclick=()=>window.scrollTo({top:0,behavior:'smooth'})
if(demo){
 const signup=document.querySelector('.club form')
 signup.onsubmit=e=>{e.preventDefault();signup.reset();signup.nextElementSibling.textContent='Démonstration · Aucune adresse enregistrée.'}
}

const giftDock=document.querySelector('.giftDock')
const giftButton=giftDock.querySelector('.giftTab')
document.querySelector('.dismissGift').onclick=()=>giftDock.hidden=true
const backTop=document.querySelector('.toTop')
document.querySelector('.chatDock').append(backTop)
function updateTop(){backTop.hidden=scrollY<400}
window.addEventListener('scroll',updateTop,{passive:true});updateTop()
function giftCard(){
 show('Mon panier cadeau')
 panel.insertAdjacentHTML('beforeend','<a href="'+pageURL('carte')+'">Créer une carte cadeau numérique</a><p>Choisissez une peluche et préparez une carte à imprimer pour accompagner votre cadeau.</p><div class="giftItems"></div><label>Votre petit mot<textarea maxlength="280" rows="3" placeholder="Pour toi…"></textarea></label><div class="greeting"><p></p>Petit Câlin</div><button class="cta">Imprimer ma carte</button>')
 const items=panel.querySelector('.giftItems')
 if(demo){
 for(const i of [0,1,5,2]){
 const card=products.get(String(i))
 const b=document.createElement('button')
 b.append(card.querySelector('.photo').cloneNode(),label(card)+' · '+money(amount(card))+' ＋')
 b.onclick=()=>{basket.push(String(i));sync();b.lastChild.textContent=label(card)+' · '+basket.filter(x=>String(x.id??x)===String(i)).length+' au panier'}
 items.append(b)
 }
 panel.insertAdjacentHTML('beforeend','<button class="cta" data-panel="Panier">Voir mon panier</button>')
 }else panel.insertAdjacentHTML('beforeend','<a href="/collections/all">Choisir une peluche</a><a href="/cart">Voir mon panier</a>')
 const input=panel.querySelector('textarea')
 input.oninput=()=>panel.querySelector('.greeting p').textContent=input.value||'Un câlin rien que pour toi !'
 input.oninput()
 panel.querySelector('.cta').onclick=()=>window.print()
}
const hideSpeech=document.querySelector('.hideSpeech')
if(hideSpeech)hideSpeech.onclick=()=>{
 document.querySelector('.speech').hidden=true
 hideSpeech.hidden=true
}
document.querySelectorAll('[data-chat]').forEach(button=>button.onclick=()=>{
 if(panel.querySelector('.chatTools')&&panel.dataset.resume){delete panel.dataset.resume;dialog.showModal();return}
 show('Basile')
 panel.insertAdjacentHTML('beforeend',`<div class="chatTools"><button aria-label="Agrandir">⤢</button><button aria-label="Réduire">−</button></div>
 <div class="chatScroll"><div class="chatInfo"><div><b>Bonjour !</b>Moi, c’est Basile, votre assistant virtuel chez Petit Câlin. Comment puis-je vous aider aujourd’hui ?</div><span class="basile"></span></div>
 <div class="topics"></div><div class="log" aria-live="polite"></div></div>
 <small>Ne partagez aucune donnée personnelle. <a href="${pageURL('politique-de-confidentialite')}">Confidentialité</a></small>
 <form class="ask"><input required maxlength="200" aria-label="Votre question" placeholder="Posez votre question…"><button aria-label="Envoyer">↑</button></form>`)
 const toolsBar=panel.querySelector('.chatTools')
 const [grow,minimize]=panel.querySelectorAll('.chatTools button')
 toolsBar.insertAdjacentHTML('afterbegin',demo?'<button class="chatLogin" data-panel="Compte">Se connecter</button>':'<a href="/account/login">Se connecter</a>')
 const scroll=panel.querySelector('.chatScroll')
 grow.onclick=()=>{
  const large=dialog.classList.toggle('expandedChat')
  grow.setAttribute('aria-label',large?'Restaurer':'Agrandir')
  grow.textContent=large?'⤡':'⤢'
  dialog.scrollTop=0
  scroll.scrollTop=log.childElementCount?scroll.scrollHeight:0
  panel.querySelector('.log').scrollTop=panel.querySelector('.log').scrollHeight
 }
 minimize.onclick=()=>{panel.dataset.resume='1';dialog.close()}
 const log=panel.querySelector('.log'),form=panel.querySelector('.ask')
 function say(message,me=false){
  const line=document.createElement('p');line.textContent=message
  if(me)line.className='mine'
  log.append(line);log.scrollTop=log.scrollHeight
 }

 function answer(question){
  if(!question.trim())return
  say(question,true)
  const q=question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const topic=[/taille|format|grand|petit|dimension/,/lav|entreti|nettoy/,/matier|materiau|compos/,/perso|brod|prenom/,/suiv|command|colis/].findIndex(x=>x.test(q))
  if(q.includes('trouver une peluche')){
   say('Explorez les peluches par animal, taille ou couleur.')
   const link=document.createElement('a');link.href=demo?'#collection':'/collections/all';link.textContent='Voir les peluches';log.append(link)
  }else if(q.includes('guide')&&!q.includes('taille')){
   say('Nos guides vous aident à choisir et entretenir votre peluche.')
   const link=document.createElement('a');link.href=demo?'#guides':'/#guides';link.textContent='Lire les guides gratuits';log.append(link)
  }else if(topic>=0)say(document.querySelectorAll('#faq details p')[topic].textContent)
  else if(/cadeau|offrir|choisir|anniversaire/.test(q)){
   say('Pour un cadeau, pensez à son animal préféré. Vous pouvez aussi imprimer une carte avec votre petit mot.')
   const gift=document.createElement('button');gift.textContent='Préparer un cadeau';gift.onclick=giftCard;log.append(gift)
  }else if(/bonjour|salut|merci/.test(q))say('Avec plaisir ! Quel sujet vous intéresse ?')
  else{
   say('Je n’ai pas de réponse précise. Vous pouvez consulter les informations de Mes Compagnons Chéris ici.')
   const a=document.createElement('a'),delivery=/livr|retour|envoi|expedi/.test(q)
   a.href=pageURL(delivery?'livraison':'coordonnees')
   a.textContent=delivery?'Livraison et retours':'Nous contacter';log.append(a)
  }
  log.scrollTop=log.scrollHeight
  scroll.scrollTop=scroll.scrollHeight
  dialog.scrollTop=dialog.scrollHeight
 }
 const topics=[
  ['Suivre ma commande','M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7 5l9 5'],
  ['Choisir la bonne taille','M2 16L16 2l6 6-14 14z M6 12l3 3 M10 8l3 3 M14 4l3 3'],
  ['Trouver une peluche','M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0'],
  ['••• Plus'],
  ['Livraison et retours','M2 17V5h13v12H7 M15 9h4l3 5v3h-2 M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  ['Lire les guides gratuits','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  ['Contacter le service client','M3 14v-3a9 9 0 0 1 18 0v7q0 4-9 4 M3 12h4v7H3z M21 12h-4v7h4z']
 ]
 for(const [topic,path] of topics){
  const b=document.createElement('button')
  if(path){
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="'+path+'"/></svg>'
   b.onclick=()=>answer(topic)
  }else{
   b.className='moreTopics'
   b.onclick=()=>{b.textContent=b.parentElement.classList.toggle('allTopics')?'••• Moins':'••• Plus'}
  }
  b.append(topic)
  panel.querySelector('.topics').append(b)
 }
 form.onsubmit=e=>{e.preventDefault();answer(form.elements[0].value);form.reset()}
 if(matchMedia('(min-width:768px)').matches)form.elements[0].focus()
})

function collectionPage(ids,title,path,i,custom){
 const tabs=categories.map((c,k)=>'<a class="'+(!custom&&k===i?'chosen':'')+'" href="#collection-'+k+'">'+c+'</a>').join('')
 const groups=[['Disponibilité',['En stock (démo)']],['Taille',['20 cm','30 cm','45 cm']],['Couleur',shades],['Univers',categories.slice(1)],['Type de produit',['Ours','Lapins','Autres animaux']]]
 const options=['Le plus pertinent', 'Meilleures ventes', 'Alphabétique, de A à Z', 'Alphabétique, de Z à A', 'Prix : faible à élevé', 'Prix : élevé à faible', 'Date, de la plus ancienne à la plus récente', 'Date, de la plus récente à la plus ancienne'].map(t=>'<option>'+t+'</option>').join('')
 const fields=groups.map(([group,values],k)=>'<details><summary>'+group+'</summary>'+values.map((v,j)=>'<label><input type="checkbox" name="g'+k+'" value="'+j+'"> '+v+'</label>').join('')+'</details>').join('')
 catalog.innerHTML=path+`<div class="intro"><h1>${title}</h1><p>Du petit lapin à glisser dans un sac à l’ours à serrer très fort, trouvez le compagnon qui vous ressemble.</p><div class="tabs">${tabs}</div></div>
 <div class="shopGrid"><form class="facets"><div class="filterTitle"><h3>Filtres</h3><button type="reset">Tout effacer</button></div>${fields}</form>
 <div class="inventory"><div class="sortLine"><span aria-live="polite"></span><select aria-label="Trier par">${options}</select></div><div class="grid results"></div><div class="pages"></div></div></div>
 <h2>Vous aimerez aussi</h2><div class="grid picks">${[...sets[0]].reverse().slice(0,5).map(tile).join('')}</div>
 <h2>Une peluche pour chaque moment</h2><p>Pour les trajets, comparez la taille de la peluche à celle du sac. Pour un cadeau, pensez à un animal lié à un souvenir partagé. Un renard peut rappeler une balade en forêt, un chat une rencontre de vacances.</p><p>Avant de choisir, vérifiez la composition et les indications d’entretien du modèle. Les prix et visuels de cet aperçu sont indicatifs.</p><a href="#guides"><u>Consulter nos guides d’achat</u></a>`
 const form=catalog.querySelector('.facets'),sort=catalog.querySelector('select'),pages=catalog.querySelector('.pages')
 function render(page=1){
 const data=new FormData(form)
 const accepts=(k,test)=>!data.has('g'+k)||data.getAll('g'+k).some(v=>test(+v))
 const size=data.getAll('g1').map(Number).sort()[0]??1
 const cost=n=>amount(products.get(String(n)))+[-6,0,12][size]
 const list=ids.filter(n=>accepts(2,v=>[n,1,5,3,0,4].includes(v))&&accepts(3,v=>sets[v+1].includes(n))&&accepts(4,v=>v===(n===0?0:[1,5].includes(n)?1:2)))
 const best=[4,5,6,7,0,1,2,3,8]
 const name=n=>label(products.get(String(n)))
 const compare=[null,(a,b)=>best.indexOf(a)-best.indexOf(b),
  (a,b)=>name(a).localeCompare(name(b),'fr'),(a,b)=>name(b).localeCompare(name(a),'fr'),
  (a,b)=>cost(a)-cost(b),(a,b)=>cost(b)-cost(a),(a,b)=>a-b,(a,b)=>b-a][sort.selectedIndex]
 if(compare)list.sort(compare)
 const count=Math.max(1,Math.ceil(list.length/24))
 catalog.querySelector('.sortLine span').textContent=list.length+' produit'+(list.length>1?'s':'')+' · Page '+page+' sur '+count
 const grid=catalog.querySelector('.results')
 grid.innerHTML=list.slice((page-1)*24,page*24).map(tile).join('')||'<p>Aucun modèle disponible pour cette sélection.</p>'
 grid.querySelectorAll('article').forEach(card=>{
 const id=+card.dataset.id
 card.querySelector('strong').textContent=money(cost(id))
 const quick=card.querySelector('[data-add]')
 if(size!==1||data.has('g2')){quick.removeAttribute('data-add');quick.dataset.open=id;quick.setAttribute('aria-label','Choisir les options')}
 })
 pages.replaceChildren()
 if(count>1)for(let k=1;k<=count;k++){const b=document.createElement('button');b.textContent=k;b.disabled=k===page;b.onclick=()=>render(k);pages.append(b)}
 decorate()
 }
 form.oninput=()=>render()
 form.onreset=()=>{sort.selectedIndex=0;setTimeout(()=>render(),0)}
 form.onsubmit=e=>e.preventDefault()
 sort.onchange=()=>render()
 render()
}

function setupGallery(detail,buy,gallery,desc,spec,thumbs,photo){
 const pictures=demo?['front','sideView','rearView','zoomView'].map(cls=>{
 const pic=photo.cloneNode();pic.classList.add(cls);return pic
 }):Array.from(gallery.querySelectorAll('img'))
 gallery.replaceChildren();thumbs.replaceChildren()
 gallery.className='album'
 const makeView=(pic,index)=>{
 const el=document.createElement('button');el.type='button';el.setAttribute('aria-label','Photo '+(index+1));el.append(pic.cloneNode());return el
 }
 const mobile=matchMedia('(max-width:767.98px)')
 const frame=document.createElement('div')
 frame.className='photoFrame'
 gallery.before(frame);frame.append(gallery)
 frame.insertAdjacentHTML('beforeend',`<div class="photoTools">
  <button aria-label="Photo précédente">‹</button><button aria-label="Photo suivante">›</button>
  <button aria-label="Agrandir la photo">⛶</button><output></output></div>`)
 const [prev,next,zoom]=frame.querySelectorAll('.photoTools button')
 let selected=0
 function mark(k){
  selected=k
  frame.querySelector('output').textContent=(k+1)+'/'+pictures.length
  prev.disabled=k===0;next.disabled=k===pictures.length-1
  Array.from(thumbs.children).forEach((el,j)=>el.setAttribute('aria-pressed',j===k))
  if(mobile.matches){
   const el=thumbs.children[k]
   thumbs.scrollLeft=el.offsetLeft-(thumbs.clientWidth-el.offsetWidth)/2
  }
 }
 function display(k){
  if(!pictures.length)return
  const ids=pictures.map((_,j)=>j)
  gallery.replaceChildren()
  for(const j of mobile.matches?ids:[k,...ids.filter(j=>j!==k)].slice(0,4)){
   const view=makeView(pictures[j],j);view.dataset.view=j
   view.onclick=()=>openViewer(pictures,j,buy.querySelector('h1').textContent)
   gallery.append(view)
  }
  choose(k)
 }
 function choose(k){
  if(mobile.matches)gallery.scrollLeft=gallery.children[k].offsetLeft-gallery.firstChild.offsetLeft
  mark(k)
 }
 pictures.forEach((pic,k)=>{const b=makeView(pic,k);b.onclick=()=>mobile.matches?choose(k):display(k);thumbs.append(b)})
 prev.onclick=()=>choose(selected-1)
 next.onclick=()=>choose(selected+1)
 zoom.onclick=()=>gallery.children[selected].click()
 frame.querySelector('.photoTools').hidden=!pictures.length
 const anchor=document.createComment('miniatures')
 thumbs.before(anchor)
 function layoutGallery(){
  if(mobile.matches)frame.append(thumbs)
  else anchor.after(thumbs)
  display(selected)
 }
 layoutGallery()
 const observer=new ResizeObserver(()=>{
  if(mobile.matches!==frame.contains(thumbs))layoutGallery()
 })
 observer.observe(frame)
 gallery.onscroll=()=>{
  if(!mobile.matches||!pictures.length)return
  const step=gallery.clientWidth+parseFloat(getComputedStyle(gallery).columnGap)
  mark(Math.min(pictures.length-1,Math.max(0,Math.round(gallery.scrollLeft/step))))
 }
 buy.querySelector('.selectedModel').remove()
 const order=buy.querySelector('.order')
 order.querySelector('select').remove()
 order.insertAdjacentHTML('afterbegin','<strong>Quantité</strong><div class="counter"><button type="button" aria-label="Réduire la quantité">−</button><input aria-label="Quantité" class="qty" name="quantity" type="number" min="1" max="99" value="1"><button type="button" aria-label="Augmenter la quantité">+</button></div>')
 const qty=order.querySelector('.qty')
 function change(delta){qty.value=Math.min(99,Math.max(1,Math.floor(+qty.value)+delta));qty.previousElementSibling.disabled=+qty.value===1;qty.nextElementSibling.disabled=+qty.value===99}
 qty.onchange=()=>change(0);qty.previousElementSibling.onclick=()=>change(-1);qty.nextElementSibling.onclick=()=>change(1);change(0)
 const methods=document.querySelector('.endTools div')
 if(methods?.children.length){
  const pay=methods.cloneNode(true);pay.className='payBox'
  pay.insertAdjacentHTML('afterbegin','<b>'+(demo?'Modes de paiement · Démonstration':'Modes de paiement')+'</b>')
  order.after(pay)
 }
 const faqs=buy.querySelectorAll(':scope > details:not(.variants)')
 const more=document.createElement('details');more.innerHTML='<summary>En savoir plus sur nos produits (FAQ)</summary>'
 more.append(...faqs)
 const info=document.createElement('div')
 info.className='productInfo'
 const about=document.createElement('details')
 about.className='infoDesc'
 about.innerHTML='<summary>Description</summary>'
 desc.querySelector('h3')?.remove()
 about.append(desc.firstElementChild)
 desc.remove()
 const [,size,shipping]=spec.children
 size.querySelector('summary').textContent='Dimensions et format'
 shipping.querySelector('summary').textContent='Livraison & retours'
 more.className='questions'
 buy.querySelector('.questions').remove()
 spec.firstElementChild.open=false
 info.append(about,spec,shipping,more)
 buy.append(info)
 const actions=document.createElement('div')
 actions.className='infoActions'
 actions.append(buy.querySelector('.compare'))
 const learn=document.createElement('button')
 learn.textContent='En savoir plus'
 const sections=[about,...spec.children,shipping,more]
 const syncLearn=()=>learn.setAttribute('aria-expanded',sections.every(row=>row.open))
 sections.forEach(row=>row.addEventListener('toggle',syncLearn))
 syncLearn()
 learn.onclick=()=>{
  const expand=!sections.every(row=>row.open)
  sections.forEach(row=>row.open=expand)
  if(expand)about.scrollIntoView({block:'center'})
 }
 actions.prepend(learn);buy.append(actions)
 const share=document.createElement('div')
 share.className='shareLinks'
 share.innerHTML='<b>Partager sur les réseaux</b>'
 {
  for(const [name,url] of [['Facebook','https://www.facebook.com/sharer/sharer.php?u='],['X','https://twitter.com/intent/tweet?url='],['Pinterest','https://pinterest.com/pin/create/button/?url=']]){
   const a=document.createElement(demo?'button':'a')
   a.setAttribute('aria-label',name)
   const icon=document.querySelector('.follow [aria-label="'+name+'"] svg')
   if(icon)a.append(icon.cloneNode(true));else a.textContent=name
   if(demo)a.onclick=()=>{show('Partager sur '+name);panel.append('Le partage sera disponible lorsque la boutique sera en ligne.')}
   else{a.href=url+encodeURIComponent(location.href);a.target='_blank';a.rel='noopener'}
   share.append(a)
  }
 }
 const copy=document.createElement('button')
 copy.textContent='⧉ Copier le lien'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent='Lien copié'}catch{const input=document.createElement('input');input.value=location.href;share.append(input);input.select()}}
 share.append(copy);buy.append(share)
 const benefits=document.createElement('div')
 benefits.className='benefits'
 benefits.innerHTML=[['Paiement','M5 10h14v12H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v4'],['Livraison','M2 17V5h13v12H7 M15 9h4l3 5v3h-2 M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],['Retours','M8 11l-6 6 6 6 M2 17h12a7 7 0 0 0 0-14h-2']].map(([label,path])=>'<button type="button"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+path+'"/></svg>'+label+'</button>').join('')
 benefits.querySelector('button').onclick=()=>{show('Paiement');panel.append(demo?'La démonstration ne traite aucun paiement.':'Les modes de paiement sont proposés au moment de la commande.')}
 for(const link of [...benefits.children].slice(1))link.onclick=()=>{shipping.open=true;shipping.scrollIntoView({block:'center'})}
 info.before(benefits)

}

function prepareFilters(){
 const facets=document.querySelector('.facets')
 const heading=facets?.querySelector('h3')
 if(!heading)return
 heading.innerHTML='<button type="button" aria-expanded="false">Filtres</button>'
 const toggle=heading.firstElementChild
 const mobile=matchMedia('(max-width:800px)')
 const update=()=>{
  toggle.disabled=!mobile.matches
  toggle.setAttribute('aria-expanded',!mobile.matches||facets.classList.contains('expanded'))
 }
 const observer=new ResizeObserver(()=>{if(!heading.isConnected)observer.disconnect();else update()})
 observer.observe(heading)
 toggle.onclick=()=>{facets.classList.toggle('expanded');update()}
 update()
}
if(!demo)prepareFilters()

function welcomeOffer(gift=false){
 show(gift?'Offre spéciale':'Le club Petit Câlin')
 panel.insertAdjacentHTML('beforeend',`<div class="offer ${gift?'giftOffer':'clubOffer'}">
 <div class="offerPhoto"></div><form>
 <span>${gift?'Offre spéciale':'Le club Petit Câlin'}</span>
 <h3>${gift?'Profitez de 15 % de réduction sur tout le site':'Inscrivez-vous et profitez de 10 % sur votre premier achat'}</h3>
 <label>E-mail *<input required type="email" placeholder="Adresse e-mail"></label>
 ${gift?'':`<label class="consent"><input type="checkbox" required>J’accepte de recevoir les offres et nouveautés de Petit Câlin par e-mail.</label>
 <label>WhatsApp (facultatif)<input type="tel" placeholder="+33 6 12 34 56 78"></label>
 <label class="consent"><input type="checkbox">J’accepte de recevoir les nouveautés sur WhatsApp.</label>`}
 <button class="shopMore">${gift?'Afficher mon code':'M’inscrire'}</button>
 <small>Démo · Aucune donnée envoyée ou enregistrée.</small>
 <button type="button" class="decline">Non merci</button>
 ${gift?'<button type="button" class="personalize">Personnaliser une carte cadeau</button>':''}
 </form></div>`)
 const form=panel.querySelector('.offer form')
 form.querySelector('.decline').onclick=()=>dialog.close()
 if(gift)form.querySelector('.personalize').onclick=()=>{dialog.close();location.href=pageURL('carte')}
 form.onsubmit=e=>{
  e.preventDefault()
  form.innerHTML='<h3>Votre code de démonstration</h3><b>'+(gift?'CALIN15':'BIENVENUE10')+'</b><small>Ce code ne donne lieu à aucune remise réelle.</small><button type="button" class="shopMore">Continuer</button>'
  form.querySelector('button').onclick=()=>dialog.close()
 }
}
giftButton.onclick=()=>welcomeOffer(true)
setTimeout(()=>{
 try{
  if(sessionStorage.getItem('pcWelcome'))return
  if(document.body.classList.contains('serviceOpen')||dialog.open||document.hidden||document.activeElement!==document.body||!document.body.classList.contains('index'))return
  sessionStorage.setItem('pcWelcome','1')
  welcomeOffer()
 }catch{}
},7000)

function openViewer(pictures,index,title){
 const viewer=document.createElement('dialog')
 viewer.className='photoViewer'
 viewer.setAttribute('aria-label',title)
 viewer.innerHTML='<output aria-live="polite"></output><div class="fullPhoto"></div><div class="viewerTools"><button aria-label="Photo précédente">‹</button><button autofocus aria-label="Fermer">×</button><button aria-label="Photo suivante">›</button></div>'
 const [prev,close,next]=viewer.querySelectorAll('button')
 const frame=viewer.querySelector('.fullPhoto')
 function move(step){
  index=(index+step+pictures.length)%pictures.length
  frame.replaceChildren(pictures[index].cloneNode())
  viewer.querySelector('output').textContent=(index+1)+' / '+pictures.length
 }
 prev.hidden=next.hidden=pictures.length<2
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 close.onclick=()=>viewer.close()
 viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')move(1)
  if(e.key==='ArrowLeft')move(-1)
 }
 let x,y
 viewer.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 viewer.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x
  if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-y)))move(dx<0?1:-1)
 }
 viewer.onclose=()=>viewer.remove()
 document.body.append(viewer)
 move(0)
 viewer.showModal()
}

function renderReviews(box,models){
 const examples=demo?[
 ['ÉLODIE R.','Les photos de profil m’ont aidée à choisir. La peluche tient juste dans le petit sac de ma fille.'],
 ['ALEX M.','Mon fils l’a installée à côté de ses livres. Il la prend sur ses genoux chaque soir pour écouter son histoire.'],
 ['LOU B.','Le colis est arrivé juste avant l’anniversaire de ma nièce. Elle a tout de suite donné un prénom à sa peluche.'],
 ['CAMILLE D.','On hésitait entre deux tailles. Le modèle moyen laisse encore de la place sur le fauteuil.'],
 ['LÉA S.','La couleur est un peu plus claire que sur mon écran. Le tissu est très doux.'],
 ['ANNE P.','Ma petite-fille a reconnu son cadeau à travers le papier. Impossible de la faire attendre jusqu’au goûter !']
 ]:[]
 const scores=examples.map((_,i)=>i===4?4:5)
 const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n)
 box.className='customerStories'
 box.innerHTML='<h2>L’avis de nos clients</h2>'
 if(!demo){box.insertAdjacentHTML('beforeend','<p>Aucun avis publié pour le moment.</p>');return}
 box.insertAdjacentHTML('beforeend',`<div class="storyControls">
  <button aria-expanded="false">Lire tous les avis</button><small>Avis fictifs</small>
  <button>Ⅱ Pause</button>
 </div><div class="storyStage"><div class="storyRow"></div><button aria-label="Avis précédent">←</button><button aria-label="Avis suivant">→</button></div>`)
 const row=box.querySelector('.storyRow')
 examples.forEach(([author,comment],i)=>{
  const model=models[i],name=model.querySelector('.item strong').previousSibling.textContent.trim()
  const photo=model.querySelector('.photo').cloneNode()
  const avatar=`<span class="storyAvatar" aria-hidden="true" style="background-position:${i%3*50}% ${Math.floor(i/3)*100}%"></span>`
  const rating=`<span class="storyStars" aria-label="${scores[i]} sur 5">${stars(scores[i])}</span>`
  const card=document.createElement('button')
  card.innerHTML=`<span class="storyRating">${rating} ${scores[i]}</span><span class="storyText">${comment}</span><span class="readStory">Lire l’avis</span><b>${avatar}${author}<small>Il y a ${i+2} mois</small></b>`
  card.prepend(photo)
  row.append(card)
  card.onclick=()=>{
   const popup=document.createElement('dialog')
   popup.className='storyPopup'
   popup.setAttribute('aria-label','Avis de '+author)
   popup.innerHTML=`<button class="storyClose" aria-label="Fermer">×</button>
    <div class="storyMedia"><div class="storyImage"></div><button aria-label="Photo précédente">‹</button><button aria-label="Photo suivante">›</button><div class="storyThumbs"></div></div>
    <div class="storyBody">${rating}<div>${avatar}<span>${author}<small>Il y a ${i+2} mois · Avis fictif</small></span></div><p>${comment}</p><a href="#produit-${model.dataset.id}">${name}</a></div>`
   const strip=popup.querySelector('.storyThumbs')
   let current=0
   function select(k){
    current=(k+strip.children.length)%strip.children.length
    Array.from(strip.children).forEach((el,j)=>el.setAttribute('aria-pressed',j===current))
    popup.querySelector('.storyImage').replaceChildren(strip.children[current].firstChild.cloneNode())
   }
   ;['front','sideView','rearView','zoomView'].forEach((cls,k)=>{
    const thumb=document.createElement('button'),pic=photo.cloneNode()
    pic.classList.add(cls);thumb.append(pic);strip.append(thumb)
    thumb.setAttribute('aria-label','Vue '+(k+1))
    thumb.onclick=()=>select(k)
   })
   select(0)
   popup.querySelectorAll('.storyMedia>button').forEach((b,j)=>b.onclick=()=>select(current+(j?1:-1)))
   popup.onkeydown=e=>{
    if(e.key==='ArrowRight')select(current+1)
    if(e.key==='ArrowLeft')select(current-1)
   }
   popup.onclick=e=>{if(e.target===popup||e.target.closest('.storyClose,a'))popup.close()}
   popup.onclose=()=>popup.remove()
   document.body.append(popup);popup.showModal()
  }
 })
 const cards=Array.from(row.children),count=cards.length
 let active=0,hold=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=reduced.matches
 const [all,pause,prev,next]=box.querySelectorAll('.storyControls button,.storyStage>button')
 const updatePause=()=>pause.textContent=paused?'▷ Lecture':'Ⅱ Pause'
 updatePause()
 function layoutStories(){
  const expanded=row.classList.contains('showAll')
  cards.forEach((card,i)=>{
   if(expanded){delete card.dataset.pos;card.removeAttribute('aria-hidden');card.tabIndex=0;return}
   let d=(i-active+count)%count
   if(d>count/2)d-=count
   const hidden=Math.abs(d)>1
   card.dataset.pos=hidden?'hide':String(d)
   card.setAttribute('aria-hidden',hidden?'true':'false')
   card.tabIndex=hidden?-1:0
  })
 }
 pause.onclick=()=>{paused=!paused;updatePause()}
 all.onclick=()=>{
  const expanded=row.classList.toggle('showAll')
  all.setAttribute('aria-expanded',expanded)
  all.textContent=expanded?'Réduire les avis':'Lire tous les avis'
  for(const control of [pause,prev,next])control.hidden=expanded
  layoutStories()
 }
 function shift(direction,manual=true){
  active=(active+direction+count)%count
  layoutStories()
  if(manual)hold=performance.now()+3000
 }
 prev.onclick=()=>shift(-1)
 next.onclick=()=>shift(1)
 let touchX=0
 row.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;hold=Infinity},{passive:true})
 row.addEventListener('touchend',e=>{
  hold=performance.now()+2200
  if(row.classList.contains('showAll'))return
  const dx=e.changedTouches[0].clientX-touchX
  if(Math.abs(dx)>40)shift(dx<0?1:-1)
 },{passive:true})
 layoutStories()
 const timer=setInterval(()=>{
  if(!row.isConnected){clearInterval(timer);return}
  if(paused||row.classList.contains('showAll')||performance.now()<hold||row.matches(':hover,:focus-within')||document.querySelector('dialog[open]'))return
  shift(1,false)
 },3500)
}

const marketForm=document.querySelector('#marketForm')
const countrySelect=marketForm?.querySelector('select')
const regionNames=new Intl.DisplayNames('fr',{type:'region'})
const countryCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ')
const markets=countrySelect?[...countrySelect.options].map(o=>[o.value,o.text,o.dataset.money]):countryCodes.map(c=>[c,regionNames.of(c),'EUR €'])
markets.sort((a,b)=>a[1].localeCompare(b[1],'fr'))
function flag(c){return Array.from(c,x=>String.fromCodePoint(127397+x.charCodeAt(0))).join('')}
const market=document.querySelector('.market')
function setMarket(code){
 const current=markets.find(m=>m[0]===code)||markets[0]
 if(!current)return
 const [c,name,currency]=current
 market.innerHTML=flag(c)+' <span>'+currency+'</span> ⌄'
 market.title=name
 const foot=document.querySelector('.endTools>span')
 if(foot){
  const btn=document.createElement('button');btn.dataset.panel='Pays'
  btn.textContent=flag(c)+' '+name+' ('+currency+')';foot.replaceChildren(btn)
 }
}
setMarket(countrySelect?.value||localStorage.getItem('pcRegion')||'FR')
function countryPicker(){
 panel.insertAdjacentHTML('beforeend','<div class="countryList"><input type="search" aria-label="Pays d’expédition" placeholder="Rechercher le pays d’expédition"><div></div></div>')
 const input=panel.querySelector('input'),list=input.nextElementSibling
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.addEventListener('close',()=>dialog.onclick=null,{once:true})
 const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 input.oninput=()=>{
  list.replaceChildren()
  for(const [code,name,money] of markets){
   if(!normalize(name).includes(normalize(input.value.trim())))continue
   const b=document.createElement('button');b.textContent=flag(code)+'　'+name
   const span=document.createElement('span');span.textContent=money;b.append(span)
   b.onclick=()=>{
    if(countrySelect){countrySelect.value=code;marketForm.submit()}
    else{localStorage.setItem('pcRegion',code);setMarket(code)}
    dialog.close()
   }
   list.append(b)
  }
  if(!list.children.length)list.textContent='Aucun pays trouvé'
 }
 input.oninput();input.focus()
}
function accountPage(){
 panel.insertAdjacentHTML('beforeend',`<div class="loginPage"><span class="brandLogo" aria-label="Petit Câlin"></span><div><h1>Se connecter</h1><p>Se connecter ou créer un compte</p>
 ${demo?'<button class="shopLogin">Continuer avec <b>shop</b></button><div class="or">ou</div><form><div><input required type="email" placeholder="Adresse e-mail" aria-label="Adresse e-mail"><button aria-label="Continuer">→</button></div><label><input type="checkbox"> Envoyez-moi des nouvelles et des offres par e-mail</label></form><small role="status">Démo · Aucune donnée envoyée ni enregistrée.</small>':'<a class="shopLogin" href="/account/login">Continuer vers mon compte</a>'}
 </div></div>`)
 if(demo){
 const login=panel.querySelector('.loginPage')
 const preview=e=>{e.preventDefault();login.querySelector('form').reset();login.querySelector('small').textContent='Connexion simulée. Aucun compte créé.'}
 login.querySelector('form').onsubmit=preview
 login.querySelector('.shopLogin').onclick=preview
 }
}

let discount=0
async function renderBag(cart){
 if(!demo&&!cart){
  const r=await fetch('/cart.js')
  if(!r.ok){location.href='/cart';return}
  cart=await r.json()
  if(!dialog.open||panel.querySelector('h2')?.textContent!=='Panier')return
 }
 const lines=new Map()
 const format=demo?money:n=>n.toLocaleString('fr-FR',{style:'currency',currency:cart.currency})
 if(demo)basket.forEach(item=>{
  const id=String(item.id??item),card=products.get(id),key=JSON.stringify(item)
  if(item.id==='gift'){
   if(lines.has(key)){lines.get(key).qty++;return}
   const image=document.createElement('span');image.className='brandLogo'
   lines.set(key,{id,item,qty:1,name:'Carte cadeau Petit Câlin',choice:'Numérique · Démo',price:item.price,image});return
  }
  if(!card)return
  if(lines.has(key)){lines.get(key).qty++;return}
  lines.set(key,{id,item,qty:1,name:label(card),choice:item.choice||shades[+id],price:item.price??amount(card),image:card.querySelector('.photo,img').cloneNode()})
 })
 else cart.items.forEach(item=>{
  const image=new Image();if(item.image)image.src=item.image
  lines.set(item.key,{qty:item.quantity,name:item.product_title,choice:item.variant_title||'',price:item.final_price/100,image})
 })
 const count=demo?basket.length:cart.item_count
 if(!demo)document.querySelector('#count').textContent=count||''
 const sum=demo?[...lines.values()].reduce((s,l)=>s+l.qty*l.price,0):cart.total_price/100
 panel.innerHTML=`<div class="bagDrawer"><h2>VOTRE PANIER <span>${count}</span></h2><div class="bagBody"><p>${!count?'Votre panier est vide.':demo?'Livraison simulée · Aucun envoi':'Livraison calculée à la commande'}</p><div class="lines"></div></div><div class="bagFoot"></div></div>`
 const body=panel.querySelector('.bagBody'),foot=panel.querySelector('.bagFoot')
 for(const [key,line] of lines){
  const row=document.createElement('div')
  row.className='bagItem'
  row.innerHTML='<div><small>PETIT CÂLIN</small><h3></h3><p></p><span></span><div class="adjust"><button aria-label="Diminuer">−</button>'+line.qty+'<button aria-label="Augmenter">+</button><button>Retirer</button></div></div><b>'+format(line.price*line.qty)+'</b>'
  row.prepend(line.image)
  row.querySelector('h3').textContent=line.name
  row.querySelector('p').textContent=line.choice
  row.querySelector('div span').textContent=format(line.price)
  row.querySelectorAll('button').forEach((btn,k)=>btn.onclick=async()=>{
   const quantity=k===2?0:line.qty+(k===1?1:-1)
   if(demo){
    basket=basket.filter(v=>JSON.stringify(v)!==key).concat(Array(quantity).fill(line.item))
    sync();renderBag()
   }else{
    const r=await fetch('/cart/change.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:key,quantity})})
    if(r.ok)renderBag(await r.json());else location.href='/cart'
   }
  })
  body.querySelector('.lines').append(row)
 }
 const choices=[...products.values()].filter(a=>!Array.from(lines.values()).some(l=>l.id===a.dataset.id))
 if(choices.length){
 body.insertAdjacentHTML('beforeend','<div class="extrasTitle">Compléter avec <button aria-label="Précédent">‹</button><button aria-label="Suivant">›</button></div><div class="extras"></div>')
 const rail=body.lastElementChild
 body.querySelectorAll('.extrasTitle button').forEach((b,k)=>b.onclick=()=>rail.scrollBy({left:(k?1:-1)*rail.clientWidth*.85,behavior:'smooth'}))
 for(const card of choices){
 const image=card.querySelector('.photo,img')
 if(!image)continue
 const block=document.createElement('div')
 const link=card.querySelector('.item').cloneNode(true)
 link.querySelector('.dots')?.remove()
 block.append(link)
 if(demo){const add=document.createElement('button');add.dataset.add=card.dataset.id;add.textContent='Ajouter';block.append(add)}
 rail.append(block)
 }
 }
 if(!count){discount=0;foot.innerHTML='<a class="shopMore" href="'+(demo?'#collection':'/collections/all')+'">Découvrir la collection</a>';return}
 foot.innerHTML=`<div class="bagOptions"><details><summary>Note de commande</summary><textarea aria-label="Note de commande"></textarea></details><details><summary>Réductions (code)</summary><form><input aria-label="Code" required placeholder="Code"><button>Appliquer</button></form><small role="status"></small></details></div><div class="bagTotal">Total <b>${format(sum*(1-discount))}</b></div><div class="finish"><button>Voir le panier</button><button class="shopMore">Commander</button></div>`
 const note=foot.querySelector('textarea')
 note.value=demo?sessionStorage.getItem('pcNote')||'':cart.note||''
 note.onchange=()=>{if(demo)sessionStorage.setItem('pcNote',note.value);else fetch('/cart/update.js',{method:'POST',body:new URLSearchParams({note:note.value})})}
 foot.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const code=e.target.elements[0].value.trim().toUpperCase()
  if(!demo){location.href='/discount/'+encodeURIComponent(code)+'?redirect=/cart';return}
  discount=code==='CALIN15' ? 0.15 : code==='BIENVENUE10' ? 0.1 : 0
  foot.querySelector('small').textContent=discount?'Remise simulée de '+discount*100+' %':'Code inconnu'
  foot.querySelector('.bagTotal b').textContent=format(sum*(1-discount))
 }
 const [view,order]=foot.querySelectorAll('.finish button')
 view.onclick=()=>{if(!demo)location.href='/cart';else{panel.firstElementChild.classList.toggle('bagSummary');view.textContent=panel.firstElementChild.classList.contains('bagSummary')?'Voir les suggestions':'Voir le panier';body.scrollTop=0}}
 order.onclick=()=>{if(!demo)location.href='/checkout';else{show('Récapitulatif');panel.append(body.querySelector('.lines').cloneNode(true));panel.querySelectorAll('.adjust').forEach(n=>n.remove());panel.append('Total '+format(sum*(1-discount))+' · Démonstration sans paiement.');panel.insertAdjacentHTML('beforeend','<button class="shopMore" data-panel="Panier">Retour au panier</button>')}}
}
document.querySelector('header [aria-label="Compte"]').onclick=e=>{if(!demo){e.preventDefault();openPanel('Compte')}}
if(!demo){
 document.querySelector('header [aria-label="Panier"]').onclick=e=>{e.preventDefault();openPanel('Panier')}
 const productForm=document.querySelector('.buy form[action*="/cart/add"]')
 if(productForm)productForm.onsubmit=async e=>{
  e.preventDefault()
  const response=await fetch('/cart/add.js',{method:'POST',body:new FormData(productForm)})
  if(response.ok)openPanel('Panier')
  else{show('Panier');panel.append('Ce modèle est indisponible pour la quantité choisie.')}
 }
}

const promoBar=document.querySelector('.bar')
if(promoBar){
 const offers=Array.from(document.querySelectorAll('.perks>div'),el=>el.querySelector('strong').textContent)
 if(offers.length){
  const strip=document.createElement('div')
  strip.className='mobileOffers'
  strip.innerHTML='<button aria-label="Annonce précédente">‹</button><span aria-live="polite"></span><button aria-label="Annonce suivante">›</button>'
  let index=0
  const announce=()=>strip.querySelector('span').textContent=offers[index]
  strip.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{index=(index+(i?1:-1)+offers.length)%offers.length;announce()})
  announce();promoBar.append(strip)
 }
}
document.querySelector('.heroCopy h1')?.insertAdjacentHTML('afterend','<p class="mobileIntro">Des peluches toutes douces à offrir ou à garder près de soi.</p>')

function pageURL(key){return (demo?'':'/')+'#page-'+key}
function purchaseBar(detail,buy,add,name){
 const dock=document.createElement('div')
 dock.className='purchaseDock'
 dock.innerHTML='<button class="fold" aria-expanded="true" aria-label="Afficher ou réduire la barre d’achat">⌄</button><div><b></b><small></small> <button class="modify">Changer</button><strong></strong></div><button class="pcPrimary"></button>'
 detail.after(dock)
 const image=detail.querySelector('.gallery .photo,.gallery img,.album .photo,.album img')
 if(image)dock.children[1].before(image.cloneNode())
 dock.querySelector('b').textContent=name
 const action=dock.lastElementChild
 function refresh(){
  dock.querySelector('small').textContent=buy.querySelector('.variants em')?.textContent||buy.querySelector('p').textContent
  dock.querySelector('strong').textContent=buy.querySelector('h3').textContent
  action.textContent=add.textContent;action.disabled=add.disabled
 }
 refresh()
 new MutationObserver(refresh).observe(buy,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled']})
 dock.querySelector('.fold').onclick=e=>e.currentTarget.setAttribute('aria-expanded',!dock.classList.toggle('folded'))
 dock.querySelector('.modify').onclick=()=>{
  const target=buy.querySelector('.variants')||buy
  target.open=true;target.scrollIntoView({block:'center'})
 }
 action.onclick=()=>add.click()
 const updateBar=()=>dock.classList.toggle('visible',add.getBoundingClientRect().bottom<0)
 window.addEventListener('scroll',updateBar,{passive:true})
 updateBar()
 if(demo)window.addEventListener('hashchange',()=>window.removeEventListener('scroll',updateBar),{once:true})
}

function mobileNavigation(index,branch,help){
 dialog.classList.remove('compactMenu')
 panel.innerHTML='<div class="phoneMenu"><div class="phoneContent"></div></div>'
 const content=panel.querySelector('.phoneContent')
 if(index>=0){
  content.innerHTML='<button class="goBack">‹　'+roots[index]+'</button>'+branch
  content.querySelector('.goBack').onclick=()=>mega()
  return
 }
 const groups=menuFamilies
 content.innerHTML='<button class="findPlush" data-panel="Recherche"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>　Que cherchez-vous aujourd’hui ?</button><div class="phoneTabs"></div><div class="phoneLinks"></div>'
 const tabs=content.querySelector('.phoneTabs'),links=content.lastElementChild
 function choose(i){
  panel.dataset.tab=i
  Array.from(tabs.children).forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
  const ids=groups[i]
  const featured=[0,5,9,1][i]
  links.innerHTML='<div class="tileStrip"><button data-section="'+featured+'">'+roots[featured]+'</button></div>'+
   ids.map(id=>'<button data-section="'+id+'">'+roots[id]+'<span>›</span></button>').join('')+
   '<a href="'+(demo?'#collection':'/collections/all')+'">Toutes nos collections</a><a href="'+pageURL('carte')+'">Carte cadeau</a>'+help
  links.querySelectorAll('[data-section]').forEach(el=>el.onclick=()=>mega(+el.dataset.section))
 }
 ;['Peluches','Doudous','Cadeaux','Explorer'].forEach((title,i)=>{
  const tab=document.createElement('button');tab.textContent=title;tab.onclick=()=>choose(i);tabs.append(tab)
 })
 choose(Number(panel.dataset.tab)||0)
}

const journal=document.querySelector('.journal')
if(journal){
 const controls=document.createElement('div')
 controls.className='journalArrows pc-controls'
 controls.innerHTML='<button data-dir="-1" aria-label="Article précédent">‹</button><button data-dir="1" aria-label="Article suivant">›</button>'
 journal.querySelector('.pc-head').append(controls)
 const posts=journal.querySelector('.posts')
 function adjust(){
  controls.firstChild.disabled=posts.scrollLeft<2
  controls.lastChild.disabled=posts.scrollLeft+posts.clientWidth>=posts.scrollWidth-2
 }
 controls.querySelectorAll('button').forEach(el=>el.onclick=()=>posts.scrollBy({left:(posts.children[1].offsetLeft-posts.children[0].offsetLeft)*Number(el.dataset.dir),behavior:'smooth'}))
 posts.onscroll=adjust;new ResizeObserver(adjust).observe(posts)
 journal.insertAdjacentHTML('beforeend','<a class="toJournal pc-cta" href="'+pageURL('blog')+'">Découvrir le journal</a>')
}

const servicePages={
 blog:['Le Journal de Petit Câlin','Des idées cadeaux, des conseils d’entretien et des histoires de peluches.'],
 carte:['Carte cadeau numérique','Choisissez un montant et écrivez un petit mot à imprimer.'],
 faq:['Centre d’aide','Une question sur une peluche ou sur votre commande ?'],
 'suivre-ma-commande':['Suivre ma commande','Retrouvez votre numéro de commande dans le message de confirmation.'],
 coordonnees:['Coordonnées','Pour vous orienter, choisissez le sujet de votre demande.','Une question sur une peluche','Indiquez le nom du modèle, sa taille et le coloris qui vous intéresse. Consultez le journal pour comparer les formats.','Une commande en cours','Pour une commande réelle, répondez au message de confirmation de votre boutique. Ne communiquez jamais vos informations bancaires.','Contacter Petit Câlin','Cette démonstration ne dispose pas encore d’une adresse de service client.'],
 'politique-de-cookies':['Politique de cookies','Cette page décrit les préférences enregistrées par la démonstration dans votre navigateur.','Panier et favoris','Le stockage local conserve les références de vos peluches, les quantités et votre pays de livraison pour vos prochaines visites.','Pendant la visite','La note du panier et l’affichage de l’offre de bienvenue utilisent le stockage de session.','Gérer vos choix','Vous pouvez effacer ces informations dans les préférences du site ou les réglages de votre navigateur.'],
 'conditions-generales-utilisation':['Conditions générales d’utilisation','Petit Câlin permet de parcourir une sélection de peluches et de tester une expérience d’achat.','Utilisation du catalogue','Les photos, les variantes, les disponibilités et les prix sont présentés à titre illustratif. Les avis de la démo sont fictifs.','Vos créations','Vous pouvez personnaliser et imprimer une carte pour un proche. Utilisez un message que vous êtes autorisé à partager.','Assistance','Le centre d’aide donne accès aux guides, au suivi simulé et aux informations de livraison.'],
 'mentions-legales':['Mentions légales','Petit Câlin est le nom présenté sur cette vitrine de démonstration.','Édition','L’identité juridique de l’éditeur, son adresse, son immatriculation et le responsable de publication restent à confirmer avant l’ouverture de la boutique.','Hébergement','La vitrine publique est diffusée via GitHub Pages. La version locale fonctionne directement dans le navigateur.','Illustrations et avis','Les visuels illustrent les modèles présentés. Les témoignages et portraits associés sont fictifs.'],
 'conditions-generales-de-vente':['Conditions générales de vente','Version de démonstration. Aucune vente réelle ne peut être conclue ici.','Produits et tarifs','Les montants en euros évoluent selon le format sélectionné. Vérifiez la taille, la couleur et la quantité dans votre panier.','Validation du panier','La simulation ne déclenche ni encaissement ni expédition. Les cartes imprimées n’ont aucune valeur monétaire.','Avant ouverture','Les modalités contractuelles de paiement, livraison, rétractation, garanties et médiation devront être validées par le vendeur.'],
 'politique-de-confidentialite':['Politique de confidentialité','La démo conserve vos choix de navigation sur votre appareil.','Données utilisées','Le panier, les favoris et le pays sont enregistrés dans le navigateur. Le texte de la carte reste dans la page. Les formulaires de démonstration ne créent pas de compte.','Services externes','Les liens vers des réseaux sociaux ouvrent des services tiers. Leurs propres règles de confidentialité s’appliquent lorsque vous les consultez.','Suppression','Utilisez les préférences pour effacer les données de démonstration. Les coordonnées du responsable des traitements sont à compléter avant ouverture.'],
 livraison:['Expédition, livraison et retours','Délais et tarifs illustratifs de Petit Câlin.','Préparation','Comptez 24 à 48 h hors week-ends et jours fériés pour préparer une commande.','Livraison','Le tarif indicatif est de 4,90 €. La livraison est offerte dès 75 € et le délai estimé est de 8 à 15 jours ouvrés après expédition.','Un colis en retard ?','Consultez le suivi de votre transporteur depuis votre e-mail d’expédition. Aucun colis ne part de la démonstration.'],
 'retours-remboursements':['Retours, échanges et remboursements','La boutique présente un délai indicatif de 14 jours pour changer d’avis.','Préparer un retour','Retrouvez votre référence de commande et le nom de la peluche. Attendez la confirmation de l’adresse de retour avant tout envoi.','Changer de modèle','Précisez la taille et la couleur souhaitées pour permettre au service client de vérifier la disponibilité.','Remboursement','La démo ne prélève aucun paiement. Aucun remboursement bancaire ne peut donc être effectué ici.'],
 'preferences-cookies':['Préférences de cookies','Gérez les données de Petit Câlin enregistrées sur cet appareil.']
}
function serviceRoute(){
 const key=location.hash.slice(6)
 const data=location.hash.startsWith('#page-')&&Object.hasOwn(servicePages,key)?servicePages[key]:null
 document.querySelector('.servicePage')?.remove()
 document.body.classList.toggle('serviceOpen',!!data)
 if(!data)return
 const page=document.createElement('section')
 page.className='servicePage'
 document.querySelector('main').after(page)
 document.title=data[0]+' — Petit Câlin'
 page.innerHTML='<div class="crumb"><a href="'+(demo?'#':'/')+'">Accueil</a>　/　'+data[0]+'</div><h1>'+data[0]+'</h1><p>'+data[1]+'</p><div class="pageInside"></div>'
 const area=page.lastElementChild
 const link=(slug,title=servicePages[slug][0])=>'<a href="'+pageURL(slug)+'">'+title+'</a>'
 for(let i=2;i<data.length;i+=2)area.insertAdjacentHTML('beforeend','<h2>'+data[i]+'</h2><p>'+data[i+1]+'</p>')
 if(key==='blog'&&journal){
  page.classList.add('readingPage')
  const list=journal.querySelector('.posts').cloneNode(true)
  list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>journal.querySelectorAll('[data-guide]')[i].click())
  area.append(list)
  const lead=list.firstElementChild
  area.prepend(lead)
  lead.classList.add('leadGuide')
  const copy=lead.querySelector('.guideText')
  copy.append(lead.querySelector('.abstract'),lead.querySelector('.readButton'))
  lead.insertAdjacentHTML('afterend','<h2>Conseils et guides d’achat</h2>')
 }
 if(key==='faq'){
  area.innerHTML='<div class="helpLinks">'+link('suivre-ma-commande')+link('livraison')+link('retours-remboursements')+link('coordonnees')+'</div><h2>Questions fréquentes</h2>'
  area.append(document.querySelector('#faq .faqList').cloneNode(true))
 }
 if(key==='suivre-ma-commande'){
  area.innerHTML=demo?'<form class="tracking"><label>Numéro de démonstration<input required value="PC-1001"></label><button class="pcPrimary">Voir le suivi</button><p role="status"></p></form>':'<a class="pcPrimary" href="/account">Voir mes commandes</a>'
  if(demo)area.firstChild.onsubmit=e=>{
   e.preventDefault()
   area.querySelector('[role=status]').textContent=area.querySelector('input').value.trim().toUpperCase()==='PC-1001'?'Commande fictive PC-1001 · Confirmée ✓　Préparée ✓　En cours de livraison':'Utilisez PC-1001 pour découvrir le suivi simulé. Pour un colis réel, consultez votre e-mail d’expédition.'
  }
 }
 if(key==='suivre-ma-commande')area.insertAdjacentHTML('beforeend',`<h2>Questions sur le suivi</h2>
  <details><summary>Où retrouver ma référence ?</summary><p>Ouvrez votre e-mail de confirmation et cherchez le numéro près du récapitulatif des articles.</p></details>
  <details><summary>Le suivi ne change plus, que faire ?</summary><p>Vérifiez la dernière date indiquée par le transporteur. Si la date de livraison prévue est dépassée, contactez la boutique avec votre référence.</p></details>
  <details><summary>Pourquoi plusieurs colis ?</summary><p>Quand les articles partent séparément, chaque colis peut avoir son propre lien de suivi. Consultez chaque e-mail d’expédition.</p></details>`)
 if(key==='preferences-cookies'){
  area.innerHTML='<button class="pcPrimary">Effacer le panier, les favoris et les préférences</button><p role="status"></p>'
  area.firstChild.onclick=()=>{
   basket=[];likes={};sync()
   for(const k of ['pcLikes','pcCart','pcRegion'])localStorage.removeItem(k)
   for(const k of ['pcNote','pcWelcome'])sessionStorage.removeItem(k)
   if(demo)setMarket('FR')
   area.querySelector('p').textContent='Les données locales de la démonstration ont été effacées.'
  }
 }
 if(key==='carte')giftPage(page,area)
 page.insertAdjacentHTML('beforeend','<div class="relatedPages">'+['faq','blog','coordonnees','livraison','retours-remboursements','preferences-cookies'].filter(k=>k!==key).map(k=>link(k)).join('')+'</div>')
 window.scrollTo(0,0)
}
function giftPage(page,area){
 page.classList.add('giftPage')
 const amounts=[25,50,100,200]
 const options=amounts.map(n=>'<button type="button" data-value="'+n+'">'+n+' €</button>').join('')
 area.innerHTML=`<div class="voucherGrid"><div class="giftStrip">${options}</div>
 <div class="voucher"><span class="brandLogo"></span><small>CARTE CADEAU</small><strong></strong><p></p><small>Petit Câlin · Démonstration sans valeur d’achat</small></div>
 <div class="giftFields"><h2>Carte cadeau numérique</h2><h3></h3><p>Un lapin aux longues oreilles ou un ours tout doux ? Laissez votre proche choisir son compagnon.</p>
 <b>Montant</b><div class="giftChoices">${options}</div>
 <details><summary>Personnaliser l’aperçu</summary><label>Pour<input maxlength="30" placeholder="Prénom"></label><label>Votre petit mot<textarea maxlength="140" placeholder="Un câlin rien que pour toi !"></textarea></label><button class="printGift">Imprimer la carte</button></details>
 <button class="pcPrimary">${demo?'Ajouter au panier':'Imprimer la carte'}</button>
 <small>Simulation uniquement. Aucun paiement, envoi ou bon d’achat réel.</small></div></div>
 <div class="giftPack"></div><h2>Comment offrir votre carte ?</h2>
 <p>Choisissez le montant, ajoutez un prénom et quelques mots, puis imprimez votre création. Le message reste sur cette page. Seul le montant est repris dans le panier de démonstration.</p>`
 let value=25
 const pack=area.querySelector('.giftPack'),plush=products.get('0')
 const add=()=>{basket.push({id:'gift',price:value});sync();openPanel('Panier')}
 if(demo&&plush){
  pack.innerHTML='<b>Un ours à glisser avec la carte</b><strong></strong><button class="pcPrimary">Ajouter le duo au panier</button>'
  pack.prepend(plush.querySelector('.photo').cloneNode())
  pack.querySelector('button').onclick=()=>{basket.push('0');add()}
 }
 function update(){
  area.querySelectorAll('[data-value]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.value===value))
  area.querySelector('h3').textContent=money(value)
  area.querySelector('.voucher strong').textContent=value+' €'
  area.querySelector('.voucher p').textContent=[area.querySelector('input').value,area.querySelector('textarea').value].filter(Boolean).join(' · ')||'Un câlin rien que pour toi !'
  if(pack.firstChild)pack.querySelector('strong').textContent=money(value+amount(plush))
 }
 area.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{value=+b.dataset.value;update()})
 area.oninput=update
 area.querySelector('.printGift').onclick=()=>window.print()
 area.querySelector('.giftFields .pcPrimary').onclick=demo?add:()=>window.print()
 update()
}
window.addEventListener('hashchange',serviceRoute)
serviceRoute()

const shortcuts=document.querySelector('header .shortcuts')
if(shortcuts){
 let opening,closing
 const dismiss=()=>{
  clearTimeout(opening)
  if(dialog.open && dialog.matches('.flyout'))dialog.close()
 }
 const leave=()=>{
  clearTimeout(opening)
  closing=setTimeout(dismiss,230)
 }
 shortcuts.querySelectorAll('[data-family]').forEach(button=>{
  button.addEventListener('pointerenter',event=>{
   if(event.pointerType!=='mouse'||innerWidth<768||dialog.matches(':modal'))return
   clearTimeout(closing)
   opening=setTimeout(()=>{
    if(dialog.matches(':modal'))return
    dialog.classList.add('flyout')
    dialog.style.setProperty('--menu-top',Math.round(button.getBoundingClientRect().bottom)+'px')
    hoveringMenu=true
    try{button.click()}finally{hoveringMenu=false}
   },140)
  })
  button.addEventListener('pointerleave',leave)
 })
 dialog.addEventListener('pointerenter',()=>clearTimeout(closing))
 dialog.addEventListener('pointerleave',()=>{if(dialog.matches('.flyout'))leave()})
 dialog.addEventListener('close',()=>{if(!dialog.open)dialog.classList.remove('flyout')})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()})
 document.addEventListener('pointerdown',e=>{if(!dialog.contains(e.target))dismiss()})
 window.addEventListener('scroll',dismiss)
 window.addEventListener('resize',dismiss)
}
