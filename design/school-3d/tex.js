const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
const css='<style>*{margin:0}</style>';
await p.setViewportSize({width:1540,height:200});
await p.setContent(css+`<div dir=rtl style="width:1540px;height:200px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;font-size:112px;line-height:1;position:relative"><i style="position:absolute;inset:12px;border:4px solid #000;border-radius:10px"></i><i style="position:absolute;left:44px;top:88px;width:24px;height:24px;border-radius:50%;background:#000"></i><i style="position:absolute;right:44px;top:88px;width:24px;height:24px;border-radius:50%;background:#000"></i></div>`);
await p.waitForTimeout(300);await p.screenshot({path:'plaque.png'});
await p.setViewportSize({width:512,height:512});let s='';for(let i=0;i<60;i++){const m=i%5==0;s+=`<rect x="${m?250:254}" y="22" width="${m?12:4}" height="${m?48:20}" fill="#1c1a18" transform="rotate(${i*6} 256 256)"/>`}
await p.setContent(css+`<svg width=512 height=512 style="background:#f4f0e6">${s}<g fill="#1c1a18"><rect x="245" y="120" width="22" height="160" rx="6" transform="rotate(${(7+24/60)*30} 256 256)"/><rect x="249" y="54" width="14" height="230" rx="5" transform="rotate(144 256 256)"/><circle cx=256 cy=256 r=20 /></g></svg>`);
await p.screenshot({path:'clock.png'});await b.close()})()
