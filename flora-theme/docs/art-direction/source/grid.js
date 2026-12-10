(function(){
const H='<svg width="22" height="22" viewBox="0 0 24 24" fill="FILL" stroke="STROKE" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21c-4.2-2.6-7-6-7-9.6C5 8.4 7 6.6 9.3 6.6c1.2 0 2.1.5 2.7 1.3.6-.8 1.5-1.3 2.7-1.3C17 6.6 19 8.4 19 11.4c0 3.6-2.8 7-7 9.6z"/><path d="M12 8v4M9.5 3.5C10.5 5 11.3 6 12 7.9 12.7 6 13.5 5 14.5 3.5" fill="none"/></svg>';
const G=[
 ['bouquet-of-12-pink-roses','Bouquet of 12 Pink Roses','12 stems · 21.0 / stem',280,252,['Same-day']],
 ['30-red-roses-in-vase','30 red roses in vase','30 stems · 24.0 / stem',799,719,['Same-day']],
 ['heart-box-of-roses','Heart box of roses','Box · Romantic',899,809,[],'hov'],
 ['pure-elegance-white-lilies-in-vase','White Lilies in Vase','Lilies · Vase',699,629,[]],
 ['flowers-chocolate-and-balloon-arrangement','Flowers chocolate and Balloon Arrangement','Box · Chocolate · Balloon',999,899,[]],
 ['orange-roses-box','Orange roses box','Box · Roses',799,719,['−10%']],
 ['rosalia','Rosalia','Lilies · Same-day',389,350,['Same-day'],'',1],
 ['eid-mubarak-pink-crescent','Eid Mubarak Pink Crescent','Seasonal · Box',899,809,['Seasonal']],
];
window.buildGrid=function(sp){
 const map={};sp.forEach(x=>map[x.slug]=x.rgb);
 const g=document.getElementById('grid');
 G.forEach((p,i)=>{
  const rgb=map[p[0]]||[240,200,210];const mix=(k)=>rgb.map(v=>Math.round(v+(255-v)*k)).join(',');
  const c=document.createElement('div');c.className='pc'+(p[6]?' '+p[6]:'');
  c.style.background=`radial-gradient(90% 70% at 50% 45%,rgb(${mix(.72)}),rgb(${mix(.9)}))`;
  const no=document.createElement('span');no.className='no m';no.textContent='No. '+String(i*23+31).padStart(3,'0');c.appendChild(no);
  const tg=document.createElement('div');tg.className='tg';p[5].forEach(t=>{const b=document.createElement('span');b.className='badge m '+(t.startsWith('−')?'b-rose':'b-glass');b.textContent=t;tg.appendChild(b)});c.appendChild(tg);
  const ht=document.createElement('span');ht.className='heart';ht.innerHTML=H.replace('FILL',p[7]?'#E3245C':'none').replace('STROKE',p[7]?'#E3245C':'#1C1418');c.appendChild(ht);
  const im=document.createElement('div');im.className='im';const img=document.createElement('img');img.src='cut/'+p[0]+'.png';im.appendChild(img);c.appendChild(im);
  const bd=document.createElement('div');bd.className='bd';
  const h=document.createElement('h4');h.textContent=p[1];const m=document.createElement('div');m.className='m2';m.textContent=p[2];
  const r=document.createElement('div');r.className='r';const pr=document.createElement('span');pr.className='price';const s=document.createElement('s');s.textContent=p[3];pr.appendChild(s);pr.appendChild(document.createTextNode(p[4]+' MAD'));const pl=document.createElement('span');pl.className='plus';pl.textContent='+';r.appendChild(pr);r.appendChild(pl);
  bd.appendChild(h);bd.appendChild(m);bd.appendChild(r);c.appendChild(bd);
  if(p[6]==='hov'){bd.style.visibility='hidden';const q=document.createElement('div');q.className='qa glass';q.innerHTML='<b style="font-family:Bricolage Grotesque Variable;font-size:22px;font-stretch:85%;letter-spacing:-.02em">Heart box of roses</b><div class="m" style="color:var(--mute);margin-top:6px">Quick add · with a little extra</div><div class="sz"><span class="on">Card ✎</span><span>Ferrero +89</span><span>Teddy +404</span></div><div class="go2"><span>Add to basket</span><span class="price">809 MAD</span></div>';c.appendChild(q)}
  g.appendChild(c);
 });
};
})();
