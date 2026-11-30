(function(){
const nav=['Home','Courses','Paths','Live classes','Shop','Journal','Contact'];
document.querySelectorAll('[data-hdr]').forEach(el=>{
 const on=el.dataset.hdr;
 el.outerHTML=`<div class="hdr"><div class="brand"><span class="crest">A</span><div><b>ATELIER</b><span>ACADEMY OF DESIGN</span></div></div>
 <nav class="pills" style="margin-left:40px">${nav.map(n=>`<a class="${n===on?'on':''}">${n}</a>`).join('')}</nav>
 <div class="rt"><span class="circle"><i data-i="shopping-bag" data-s="17"></i>${el.dataset.cart?`<span class="n">${el.dataset.cart}</span>`:''}</span><span class="pillbtn"><i data-i="globe" data-s="16"></i>EN<i data-i="chevron-down" data-s="14"></i></span><span class="pillbtn"><i data-i="user" data-s="16"></i>${el.dataset.user||'Log in'}</span></div></div>`;
});
document.querySelectorAll('[data-foot]').forEach(el=>{
 el.outerHTML=`<footer class="panel foot"><div class="wrap">
 <div class="big"><div><span class="crest" style="width:54px;height:54px;border-radius:16px;background:var(--cta);display:grid;place-items:center;font-weight:800;font-size:24px;margin-bottom:30px">A</span><div class="h1" style="font-size:72px">Design is learned<br><span class="hi">by doing.</span></div></div>
  <div class="row"><a class="btn cta">Start a course</a><a class="btn ghost">Talk to an advisor</a></div></div>
 <div class="cols"><div><div class="brand"><span class="crest">A</span><div><b>ATELIER</b><span>ACADEMY OF DESIGN</span></div></div><p style="color:var(--on-panel-mut);font-size:14px;margin-top:14px;max-width:300px">Architecture, interiors and photography courses — online and in our Cairo studio.</p><div style="font-size:12px;font-weight:700;letter-spacing:.12em;margin-top:22px">GET THE APP</div><div class="stores"><span><i data-i="smartphone" data-s="18"></i><div>Download on the<b>App Store</b></div></span><span><i data-i="play" data-s="18"></i><div>Get it on<b>Google Play</b></div></span></div></div>
  <div><h5>Learn</h5><a>All courses</a><a>Learning paths</a><a>Live classes</a><a>Mock exams</a></div><div><h5>Academy</h5><a>About</a><a>Instructors</a><a>Journal</a><a>Verify a certificate</a></div><div><h5>Support</h5><a>Student dashboard</a><a>Free lessons</a><a>Contact</a><a>Refund policy</a></div></div>
 <div class="langs"><i data-i="globe" data-s="16"></i>Language<span class="on">English</span><span>العربية</span><span>Türkçe</span><span>Français</span></div>
 <div class="legal"><span>© 2026 Atelier Academy</span><span class="row" style="gap:22px"><span>Privacy</span><span>Terms</span><span>Refunds</span><span>Cookies</span><span>Delete account</span></span></div></div></footer>`;
});
})();
