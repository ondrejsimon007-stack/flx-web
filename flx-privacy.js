/* FLX – privacy controls and opt-in site analytics. */
(()=>{
"use strict";
// Fill with the FLX GA4 web stream ID only after configuring the account.
// Never put a Measurement Protocol API secret in this public file.
const MEASUREMENT_ID="";
const analyticsAvailable=/^G-[A-Z0-9]+$/.test(MEASUREMENT_ID);
const KEY="flx_privacy_v1", VERSION="2026-12-01:"+ (analyticsAvailable?MEASUREMENT_ID:"inactive"), MAX_AGE=15552000000;
let consent=null,started=false,observer=null,seen=new Set(),panel,settings,analyticsBox,mapsBox,lastFocus=null;
const safeId=s=>typeof s==="string"&&/^[a-z0-9_-]{1,100}$/i.test(s)?s:"";
const configId=()=>safeId((location.pathname.match(/konfigurator-([a-z0-9-]+)\.html$/i)||[])[1]);
const productId=()=>/produkt\.html$/i.test(location.pathname)?safeId(new URLSearchParams(location.search).get("p")):"";
const projectId=()=>location.hash.startsWith("#projekt-")?safeId(location.hash.slice(8)):"";
const cleanURL=()=>location.origin+location.pathname+(productId()?"?p="+productId():"");
function read(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.version===VERSION&&Number.isFinite(v.ts)&&Date.now()-v.ts>=0&&Date.now()-v.ts<MAX_AGE&&typeof v.maps==="boolean"&&typeof v.analytics==="boolean")return v;}catch(e){}return null;}
consent=read();
function allowed(){return analyticsAvailable&&consent?.analytics===true;}
function event(name,params={}){if(!allowed()||!started||!window.gtag)return;const permitted=["project_id","product_id","configurator_id","section_id","contact_type","target_service"];const clean={};for(const k of permitted){const v=safeId(params[k]);if(v)clean[k]=v;}window.gtag("event",name,{...clean,page_location:cleanURL()});}
window.FLXAnalytics={event};
function setupSections(){if(!("IntersectionObserver" in window)||observer)return;observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting&&allowed()&&!seen.has(entry.target)){seen.add(entry.target);const id=entry.target.closest("[id]")?.id;const section=entry.target.dataset.flxSection||id;if(safeId(section))event("section_view",{section_id:section});observer.unobserve(entry.target);}}},{threshold:0.35});for(const id of ["realizace","bydleni","produkty","konfiguratory","sluzby","onas","showroom","kontakt","konzultace"]){const el=document.getElementById(id);if(!el)continue;const heading=el.querySelector("h2,h3,.contact-kicker")||el;heading.dataset.flxSection=id;observer.observe(heading);}}
function startAnalytics(){
 if(!allowed()||started)return;
 window["ga-disable-"+MEASUREMENT_ID]=false;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};
 window.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.gtag("js",new Date());
 window.gtag("config",MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false, cookie_expires:15552000,cookie_update:false});
 started=true;
 const tag=document.createElement("script");tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(MEASUREMENT_ID);document.head.append(tag);
 let ref="";try{const u=new URL(document.referrer);ref=u.origin+u.pathname;}catch(e){}
 window.gtag("event","page_view",{page_location:cleanURL(),page_referrer:ref,page_title:document.title});
 if(productId())event("product_view",{product_id:productId()});
 if(configId())event("configurator_open",{configurator_id:configId()});
 if(projectId())event("project_view",{project_id:projectId()});
 setupSections();
}
function clearAnalyticsCookies(){for(const cookie of document.cookie.split(";")){const name=cookie.split("=")[0].trim();if(!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name))continue;for(const path of ["/",location.pathname.replace(/[^/]*$/,"")]){document.cookie=name+"=; Max-Age=0; path="+path+"; SameSite=Lax";for(const domain of [location.hostname,"."+location.hostname])document.cookie=name+"=; Max-Age=0; path="+path+"; domain="+domain+"; SameSite=Lax";}}}
function maps(){for(const box of document.querySelectorAll("[data-flx-map]")){const yes=consent?.maps===true,frame=box.querySelector("iframe"),cover=box.querySelector(".flx-map-cover");if(!frame||!cover)continue;if(yes){if(!frame.hasAttribute("src"))frame.src=frame.dataset.src;frame.hidden=false;cover.hidden=true;}else{if(frame.hasAttribute("src"))frame.removeAttribute("src");frame.hidden=true;cover.hidden=false;}}}
function save(analytics,mapsValue){const revoke=started&&!analytics;consent={version:VERSION,ts:Date.now(),analytics:analyticsAvailable&&analytics===true,maps:mapsValue===true};try{localStorage.setItem(KEY,JSON.stringify(consent));}catch(e){}if(revoke){window["ga-disable-"+MEASUREMENT_ID]=true;clearAnalyticsCookies();observer?.disconnect();}maps();hide();if(revoke){location.reload();return;}startAnalytics();}
function hide(){if(panel){panel.hidden=true;settings.hidden=true;}if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;}
function show(detail=false){if(!panel)return;lastFocus=document.activeElement;panel.hidden=false;settings.hidden=!detail;analyticsBox.checked=!!consent?.analytics&&analyticsAvailable;mapsBox.checked=!!consent?.maps;panel.querySelector(detail?"#flx-privacy-maps":"#flx-privacy-no").focus({preventScroll:true});}
function mount(){
 const style=document.createElement("style");style.textContent="#flx-privacy-panel{position:fixed;bottom:12px;left:12px;right:12px;max-width:680px;margin:auto;z-index:2147483000;background:#f7f7f4;color:#242724;border:1px solid #b9bdb3;box-shadow:0 6px 28px #0002;border-radius:8px;padding:18px;font:14px/1.5 Arial,sans-serif;max-height:85vh;overflow:auto;text-align:left}#flx-privacy-panel[hidden],#flx-privacy-detail[hidden],[data-flx-map] [hidden]{display:none!important}#flx-privacy-panel h2{font-size:20px!important;margin:0 0 7px!important;line-height:1.2!important;letter-spacing:-.03em}#flx-privacy-panel p{font-size:13px!important;line-height:1.5!important;margin:0 0 12px!important}#flx-privacy-panel a,.flx-privacy-links a{text-decoration:underline;text-underline-offset:3px;color:inherit}#flx-privacy-panel button,.flx-map-cover button{cursor:pointer;min-height:44px;background:#fff;color:#242724;border:1px solid #646d60;border-radius:5px;font:600 13px/1.25 Arial,sans-serif;padding:9px 13px}#flx-privacy-panel .flx-choice{display:grid;grid-template-columns:1fr 1fr;gap:8px}#flx-privacy-panel .flx-choice button{background:#242724;color:#fff;border-color:#242724}#flx-privacy-panel .flx-more-privacy{display:block;width:100%;margin-top:8px;background:transparent}#flx-privacy-detail{border-top:1px solid #d5d9d0;margin-top:12px;padding-top:12px}#flx-privacy-detail label{display:flex;align-items:flex-start;gap:9px;margin:9px 0;font-size:13px}#flx-privacy-detail input{width:18px!important;min-width:18px;height:18px;accent-color:#52684c;margin:2px 0}#flx-privacy-detail button{width:100%;margin-top:7px}.flx-privacy-links{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 18px;font-size:12px!important;padding:12px 5%;color:#656b63}.flx-privacy-links button{background:none;border:0;text-decoration:underline;text-underline-offset:3px;color:inherit;font:inherit;cursor:pointer;padding:7px 0}.flx-map-cover{min-height:240px;background:#f0f1ed;border:1px solid #d5d9d0;padding:20px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;text-align:center}.flx-map-cover p{max-width:340px;margin:0;font-size:13px!important;line-height:1.5!important}#flx-privacy-panel :focus-visible,.flx-privacy-links :focus-visible,.flx-map-cover :focus-visible{outline:2px solid #52684c;outline-offset:3px}@media(max-width:600px){#flx-privacy-panel{bottom:8px;left:8px;right:8px;padding:13px}#flx-privacy-panel h2{font-size:18px!important}#flx-privacy-panel button{font-size:12px;padding:8px 6px}.flx-map-cover{min-height:200px}}";
 document.head.append(style);
 panel=document.createElement("section");panel.id="flx-privacy-panel";panel.setAttribute("aria-label","Nastavení soukromí");panel.hidden=true;
 panel.innerHTML='<h2>Respektujeme vaše soukromí.</h2><p>Vaši volbu si zapamatujeme. Volitelné služby spouštíme až s vaším souhlasem. '+(analyticsAvailable?'Se souhlasem měříme návštěvnost prostřednictvím Google Analytics a můžeme načíst mapy Google.':'Zatím je volitelný pouze obsah Google Maps; měření návštěvnosti není aktivní.')+' <a href="soukromi.html">Informace o soukromí</a></p><div class="flx-choice"><button id="flx-privacy-no" type="button">Pouze nezbytné</button><button id="flx-privacy-yes" type="button">Povolit vše</button></div><button class="flx-more-privacy" id="flx-privacy-more" type="button">Podrobné nastavení</button><div id="flx-privacy-detail" hidden><label><input type="checkbox" checked disabled><span><strong>Nezbytné</strong> – zapamatování volby soukromí.</span></label><label><input id="flx-privacy-maps" type="checkbox"><span><strong>Externí mapy a virtuální prohlídka</strong> – Google může obdržet údaje o zařízení a použít vlastní cookies.</span></label><label><input id="flx-privacy-analytics" type="checkbox" '+(analyticsAvailable?'':'disabled')+'><span><strong>Statistiky návštěvnosti</strong> – '+(analyticsAvailable?'Google Analytics 4, bez reklamní personalizace.':'Připraveno, zatím neaktivní.')+'</span></label><button id="flx-privacy-save" type="button">Uložit vybrané nastavení</button></div>';
 document.body.append(panel);settings=panel.querySelector("#flx-privacy-detail");analyticsBox=panel.querySelector("#flx-privacy-analytics");mapsBox=panel.querySelector("#flx-privacy-maps");
 panel.querySelector("#flx-privacy-no").onclick=()=>save(false,false);
 panel.querySelector("#flx-privacy-yes").onclick=()=>save(analyticsAvailable,true);
 panel.querySelector("#flx-privacy-more").onclick=()=>{settings.hidden=!settings.hidden;if(!settings.hidden)mapsBox.focus();};
 panel.querySelector("#flx-privacy-save").onclick=()=>save(analyticsBox.checked,mapsBox.checked);
 const links=document.createElement("div");links.className="flx-privacy-links";links.innerHTML='<a href="soukromi.html">Ochrana osobních údajů a cookies</a><button type="button">Nastavení cookies</button>';links.querySelector("button").onclick=()=>show(true);
 const footer=document.querySelector("footer"),main=document.querySelector("main");if(footer)footer.after(links);else if(main)main.after(links);else document.body.append(links);
 document.querySelectorAll("[data-flx-map] button").forEach(b=>b.onclick=()=>show(true));
 maps();
 if(!consent&&!/soukromi\.html$/i.test(location.pathname))show(false);else startAnalytics();
 document.addEventListener("click",e=>{const a=e.target.closest?.("a[href]");if(!a)return;const h=a.getAttribute("href")||"";if(h.startsWith("tel:"))event("contact_click",{contact_type:"phone"});else if(h.startsWith("mailto:")&&!a.closest(".catalog-card"))event("contact_click",{contact_type:"email"});else if(h.includes("officepro.cz/partner/flx/navrhar"))event("partner_tool_open",{target_service:"officepro_configurator"});else if(h.includes("officepro.cz/partner/flx/sortiment"))event("partner_tool_open",{target_service:"officepro_shop"});});
 window.addEventListener("storage",e=>{if(e.key!==KEY)return;const next=read();if(started&&(!next||!next.analytics)){window["ga-disable-"+MEASUREMENT_ID]=true;clearAnalyticsCookies();location.reload();return;}consent=next;maps();if(!consent)show();else{hide();startAnalytics();}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();