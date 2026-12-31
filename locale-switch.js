(() => {function setup(){for(const a of document.querySelectorAll('.locale-switch,[data-language-switch],a[href^="index.en.html"],a[href="index.html"]')){ if(!a.closest('nav')&&!a.classList.contains('locale-switch')) continue;
a.addEventListener('click',()=>{let h=location.hash;if(!h){let candidates=[...document.querySelectorAll('#title,#intro,#enables,#joint,#sync,#edit,#reuse,#convert,#extra-showcases,#works,#representation,#skill,#render,#finale')];let last=candidates.filter(x=>x.getBoundingClientRect().top<=innerHeight*.35).pop();h=last?'#'+last.id:''}a.href=a.getAttribute('href').split('#')[0]+h;});}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
