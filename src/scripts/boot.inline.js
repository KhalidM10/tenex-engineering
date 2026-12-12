var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!RM&&scrollY<60&&!(location.hash.length>1))document.documentElement.classList.add('boot');
