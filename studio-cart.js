(()=>{"use strict";
const KEY="flx-inquiry-cart-v1";
const read=()=>{try{const data=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(data)?data:[]}catch{return []}};
const write=items=>{localStorage.setItem(KEY,JSON.stringify(items));};
function add(item){const items=read();const signature=JSON.stringify([item.id,item.variants]);const existing=items.find(x=>JSON.stringify([x.id,x.variants])===signature);
if(existing){existing.quantity=Math.min(999,existing.quantity+item.quantity)}else{items.push(item)}write(items)}
window.FLXInquiryCart={read,write,add};
})();