/* Metal button hover: the chrome gradient settles, a glare sweeps across and the face turns translucent (see css .metal-btn:hover). */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = 'cubic-bezier(.22,1,.36,1)';
  document.querySelectorAll('.metal-btn').forEach(b => {
    const g = b.querySelector('.m-grad'), l = b.querySelector('.m-glare'); if (!g || !l) return;
    let ag, al;
    const enter = () => {
      const cur = getComputedStyle(g).transform;
      ag && ag.cancel(); g.style.animation = 'none';
      ag = g.animate([{ transform: cur === 'none' ? 'translateX(0px)' : cur }, { transform: 'translateX(0px)' }], { duration: 1000, easing: ease, fill: 'forwards' });
      al && al.cancel();
      al = l.animate([{ transform: 'translateX(0) skewX(-12deg)' }, { transform: `translateX(${Math.round(b.offsetWidth * 1.7)}px) skewX(-12deg)` }], { duration: 1000, easing: ease, fill: 'forwards' });
    };
    const leave = () => { ag && ag.cancel(); al && al.cancel(); ag = al = null; g.style.animation = ''; };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') enter(); });
    b.addEventListener('pointerleave', leave);
    b.addEventListener('focus', enter); b.addEventListener('blur', leave);
  });
})();
