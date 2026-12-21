(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const burger = $('#burger');
  const menuOpen = () => burger.getAttribute('aria-expanded') === 'true';
  const closeNav = () => burger.setAttribute('aria-expanded','false');
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded',String(!menuOpen())));
  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && menuOpen()) closeNav();
  });
  document.addEventListener('focusin', e => {
    if (menuOpen() && !e.target.closest('#menu,#burger')) closeNav();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen()) {
      closeNav();
      burger.focus();
    }
  });
  matchMedia('(max-width:990px)').addEventListener('change',closeNav);

  // The full-size poster remains under the filmed half, including during buffering.
  const movie = $('#tiger'), toggle = $('#motion');
  let wanted = !reduce.matches && !navigator.connection?.saveData;
  let visible = false;
  movie.muted = true;
  toggle.hidden = false;
  function showState(running) {
    toggle.classList.toggle('playing',running);
    toggle.setAttribute('aria-label',running ? 'Остановить анимацию' : 'Включить анимацию');
  }
  movie.addEventListener('playing', () => {
    movie.classList.add('visible');
    showState(true);
  });
  movie.addEventListener('pause', () => showState(false));
  const fail = () => {
    wanted = false;
    movie.classList.remove('visible');
    toggle.hidden = true;
  };
  movie.addEventListener('error', fail);
  function sync() {
    if (!wanted || !visible || document.hidden || $('#checkout').open) {
      movie.pause();
      return;
    }
    movie.play().catch(error => {
      if (error.name === 'AbortError') return;
      wanted = false;
      showState(false);
      if (movie.error) fail();
    });
  }
  toggle.addEventListener('click',() => {
    wanted = movie.paused;
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe($('#checkout'),{attributes:true,attributeFilter:['open']});
  reduce.addEventListener('change',() => {
    if (reduce.matches) { wanted = false; sync(); }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  },{threshold:0}).observe($('.stage'));
  const story = $('.story');
  const steps = [...story.querySelectorAll('li')];
  let step = 0;
  function select(index) {
    if (index < 0 || index >= steps.length) return;
    step = index;
    story.style.setProperty('--frame',index);
    story.dataset.step = index;
    steps.forEach((element,i) => {
      element.classList.toggle('current',i===index);
      const button = element.querySelector('button');
      button.setAttribute('aria-expanded',String(i===index));
      button.setAttribute('aria-disabled',String(i===index));
      element.querySelector('.description').setAttribute('aria-hidden',String(i!==index));
    });
  }
  select(step);
  steps.forEach((item,index) => {
    const button = item.querySelector('button');
    button.addEventListener('click',() => select(index));
    button.addEventListener('keydown',e => {
      const next = {ArrowDown:(index+1)%3,ArrowUp:(index+2)%3,Home:0,End:2}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next);
      steps[next].querySelector('button').focus();
    });
  });
  let start;
  const album = $('.album');
  album.addEventListener('touchstart',e => { start = e.touches.length === 1 ? e.touches[0] : null },{passive:true});
  album.addEventListener('touchend',e => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    const dy = start.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)*1.5) select(step+Math.sign(dx));
    start = null;
  },{passive:true});
  if (!reduce.matches && Element.prototype.animate) {
    const enter = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        enter.unobserve(target);
        if (!reduce.matches && !target.matches(':focus-within')) {
          target.animate([{opacity:.42,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{
            duration:540,easing:'cubic-bezier(.21,.76,.26,1)'
          });
        }
      }
    });
    document.querySelectorAll('.quote-intro,.quote-panel,.album,.story-content,.service,.chats').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) enter.observe(el);
    });
  }
})();