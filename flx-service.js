/* Shared theme gallery. Uses the same projects and category photos as index.html. */
(()=>{"use strict";
const gallery=document.querySelector('[data-flx-service-gallery]');
if(gallery&&typeof flxServiceProjects!=="undefined"){
 const anchor=gallery.closest('section')?.id||'bydleni';
 const fragment=document.createDocumentFragment();
 for(const p of flxServiceProjects){
  const photo=flxServicePhoto(p);
  const a=document.createElement('a');a.className='flx-kitchen-card';a.href='#projekt-'+encodeURIComponent(p.id);
  const img=document.createElement('img');img.src=photo;img.alt=p.title+' – '+flxServiceTheme+', realizace FLX';img.loading='lazy';img.decoding='async';
  const label=document.createElement('span');label.textContent=p.title.replace(/^Bytový interiér /,'')+' ';const arrow=document.createElement('b');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';label.append(arrow);
  a.append(img,label);
  a.addEventListener('click',e=>{const i=projects.findIndex(x=>x.id===p.id);if(i<0)return;e.preventDefault();modalTheme=flxServiceTheme;modalReturnHash='#'+anchor;openProject(i,photo);});
  fragment.append(a);
 }
 if(!fragment.childNodes.length){const p=document.createElement('p');p.textContent='Další tematické realizace postupně doplňujeme.';fragment.append(p);}
 gallery.replaceChildren(fragment);
}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');const config=a?.getAttribute('href')?.match(/^konfigurator-([a-z0-9-]+)\.html$/);if(config)window.FLXAnalytics?.event('service_configurator_click',{target_service:config[1]});});
})();