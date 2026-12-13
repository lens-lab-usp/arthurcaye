const mast = document.querySelector('#mast');
const toggle = mast.querySelector('.toggle');
const nav = mast.querySelector('.nav');
const hero = document.querySelector('.hero');
const langSwitch = mast.querySelector('.lang a:not([aria-current])');
const sections = Array.from(document.querySelectorAll('main > section'));
const navItems = Array.from(nav.querySelectorAll('a'));
const compactScreen = matchMedia('(max-width:760px)');
const main = document.querySelector('main');
const footer = document.querySelector('footer');

let active = '';
let open = false;

function menu(show,returnFocus=false){
  open = show;
  document.body.classList.toggle('menu-open',show);
  toggle.setAttribute('aria-expanded',String(show));
  main.inert = footer.inert = show;
  if (show) navItems[0].focus({preventScroll:true});
  if (returnFocus) toggle.focus({preventScroll:true});
}
toggle.addEventListener('click',()=>menu(!open));
mast.addEventListener('click', e=>{if (e.target.closest('a') && open) menu(false)});
document.addEventListener('keydown', e=>{if(e.key==='Escape' && open) menu(false,true)});
compactScreen.addEventListener('change',()=>{if(open)menu(false)});
function update(){
  if(open)return;
  const y=Math.max(scrollY,0);
  mast.classList.toggle('compact',y>=hero.offsetHeight-(compactScreen.matches?65:81));
  const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).at(-1)?.id || 'inicio';
  if(active!==current){
    active=current;
    langSwitch.hash = current==='inicio' ? '' : current;
    for (const link of navItems){
      if (link.hash==='#'+current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
}
document.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);
window.addEventListener('pageshow',update);
update();

for(const opener of document.querySelectorAll('[data-modal]')){
  const panel=document.getElementById(opener.dataset.modal);
  opener.setAttribute('aria-haspopup','dialog');
  opener.setAttribute('aria-controls',panel.id);
  opener.addEventListener('click',()=>{
    panel.showModal();
    panel.scrollTop=0;
  });
  panel.querySelector('[data-dismiss]').addEventListener('click',()=>panel.close());
  panel.addEventListener('click',event=>{
    if(event.target!==panel) return;
    const rect=panel.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) panel.close();
  });
}
const photos = Array.from(document.querySelectorAll('.photo-controls button'));
function showImage(target){
  for(const b of photos){
    const show = target===b;
    b.setAttribute('aria-pressed',String(show));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !show;
  }
}
photos.forEach(b=>b.addEventListener('click',()=>showImage(b)));
const album=document.querySelector('.album');
let origin;
album.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){origin=null;return}
  origin=e.touches[0];
},{passive:true});
album.addEventListener('touchend',e=>{
  if(!origin || !e.changedTouches.length)return;
  const end=e.changedTouches[0];
  const dx=end.clientX-origin.clientX;
  const dy=end.clientY-origin.clientY;
  if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2){
    const current=photos.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    showImage(photos[(current+(dx>0?-1:1)+photos.length)%photos.length]);
  }
  origin=null;
},{passive:true});
