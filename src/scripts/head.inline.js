var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{if(!RM&&sessionStorage.getItem('tx'))document.documentElement.classList.add('tx')}catch(e){}
