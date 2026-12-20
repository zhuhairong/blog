/* 精品叙事引擎 · 数据驱动 50 件
 * 镜头由 compile_showcase.js 从逐字原文编译（window.SHOWCASE_SCENES）。
 * 图片优先 v2 修复版分镜图；逐字全文折叠；视差 / 渐显 / 数字滚动 / 章节导航。
 */
(function(){
  const root = document.getElementById('scRoot');
  const params = new URLSearchParams(location.search);
  const id = Math.max(1, Math.min(50, parseInt(params.get('id')||'10',10)||10));
  const R = (window.RELICS_DATA||[]).find(r=>r.id===id);
  const SCENES = (window.SHOWCASE_SCENES||{})[id];
  const pad = n => String(n).padStart(2,'0');
  if(!R || !SCENES){ root.innerHTML='<div class="sc-empty">未找到该文物数据</div>'; return; }

  const esc = x => String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  document.title = R.name+' · '+R.subtitle+' | 如果国宝会说话';

  // 导航
  const numEl = document.getElementById('scNum');
  numEl.innerHTML = 'NO.'+pad(id)+' <span>/ 50</span>';
  document.getElementById('scPrev').href = 'showcase.html?id='+(id>1?id-1:50);
  document.getElementById('scNext').href = 'showcase.html?id='+(id<50?id+1:1);
  document.getElementById('scChapters').innerHTML = SCENES.filter(s=>s.kind!=='ending').map(s=>'<a href="#'+s.id+'">'+esc(s.tag.split(' · ')[0])+'</a>').join('');

  // 构建镜头
  let html='';
  SCENES.forEach((sc,i)=>{
    html += `<section class="sc-scene kind-${sc.kind}" id="${sc.id}" data-i="${i}">`;
    html += `<div class="sc-bg" style="background-image:url('${sc.img}')"></div><div class="sc-veil"></div>`;
    html += `<div class="sc-chapter">${esc(sc.tag)}</div>`;
    html += `<div class="sc-inner">`;

    if(sc.kind==='cover'){
      html += `<div class="sc-kicker">${esc(sc.kicker)}</div>
        <h1 class="sc-title">${esc(R.name)}</h1>
        <div class="sc-subtitle">${esc(sc.sub||R.subtitle)}</div>
        <div class="sc-cover-line">“${esc(sc.line)}”</div>
        <div class="sc-scroll"><span>向下滚动 · 走进${esc(R.name)}</span><b>↓</b></div>`;
    } else if(sc.kind==='number'){
      html += `<div class="sc-line">${esc(sc.line)}</div>
        <div class="sc-number"><span class="sc-big" data-count="${esc(sc.big)}">0</span><span class="sc-unit">${esc(sc.unit)}</span></div>
        ${sc.body?`<div class="sc-para">${esc(sc.body)}</div>`:''}
        ${sc.note?`<div class="sc-note">${esc(sc.note)}</div>`:''}`;
    } else if(sc.kind==='split'){
      html += `<div class="sc-split-grid">
          <figure class="sc-figure"><img src="${sc.figure||R.img}" alt="${esc(R.name)}"></figure>
          <div class="sc-split-text">
            <div class="sc-line">${esc(sc.line)}</div>
            ${sc.body?`<div class="sc-para">${esc(sc.body)}</div>`:''}
            ${sc.note?`<div class="sc-note">${esc(sc.note)}</div>`:''}
          </div>
        </div>`;
    } else if(sc.kind==='ending'){
      html += `<div class="sc-line">${esc(sc.line)}</div>
        ${sc.sub?`<div class="sc-ending-sub">${esc(sc.sub)}</div>`:''}
        <div class="sc-kicker">${esc(sc.kicker)}</div>
        <div class="sc-end-actions">
          <a class="sc-cta" href="story.html?id=${id}">逐字分镜 · ${pad(id)} 屏</a>
          <a class="sc-cta sc-cta-ghost" href="index.html">返回五十器物</a>
        </div>`;
    } else {
      html += `<div class="sc-line">${esc(sc.line)}</div>
        ${sc.body?`<div class="sc-para">${esc(sc.body)}</div>`:''}
        ${sc.note?`<div class="sc-note">${esc(sc.note)}</div>`:''}`;
    }
    html += `</div></section>`;
  });

  // 逐字全文折叠
  const P = R.paragraphs;
  html += `<section class="sc-fulltext" id="scFull">
    <button class="sc-ft-toggle" id="scFtToggle" aria-expanded="false">
      <span>展开 · 逐字解说词全文（${P.length} 段）</span><b>＋</b>
    </button>
    <div class="sc-ft-body" id="scFtBody">
      ${P.map((p,i)=>`<div class="sc-ft-para"><span class="ft-no">${pad(i+1)}</span><p>${esc(p.s)}</p></div>`).join('')}
      <div class="sc-ft-facts">${(R.facts||[]).map(f=>`<span>${esc(f)}</span>`).join('')}</div>
      <div class="sc-ft-src">内容逐字依据央视《如果国宝会说话》解说词 · ${esc(R.name)}</div>
    </div>
  </section>`;
  root.innerHTML = html;

  // ===== 交互 =====
  const sections = [...root.querySelectorAll('.sc-scene')];
  const progress = document.getElementById('scProgress');
  const bgEls = [...root.querySelectorAll('.sc-bg')];
  const nav = document.getElementById('scNav');
  const chapterLinks = [...document.querySelectorAll('#scChapters a')];
  const contentScenes = sections.filter(s=>!s.classList.contains('kind-cover'));

  function onScroll(){
    const y = window.scrollY;
    const total = Math.max(1, document.body.scrollHeight - window.innerHeight);
    progress.style.width = (y/total*100)+'%';
    nav.classList.toggle('solid', y>80);
    sections.forEach((sec,i)=>{
      const r = sec.getBoundingClientRect();
      if(r.top < window.innerHeight && r.bottom > 0){
        bgEls[i].style.transform = 'scale(1.1) translateY('+(r.top*0.12)+'px)';
      }
    });
    let active=-1;
    contentScenes.forEach((sec,i)=>{ if(sec.getBoundingClientRect().top <= window.innerHeight*0.5) active=i; });
    chapterLinks.forEach((a,i)=>a.classList.toggle('on', i===Math.max(0,active)));
  }
  window.addEventListener('scroll', onScroll, {passive:true});

  // 渐显 + 数字滚动
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(!en.isIntersecting) return;
      en.target.classList.add('in');
      const big = en.target.querySelector('[data-count]');
      if(big && !big.dataset.done){
        big.dataset.done='1';
        const end = parseFloat(big.dataset.count);
        if(!isNaN(end)){
          const t0=performance.now(); const dur=1600;
          function tick(t){
            const k = Math.min(1,(t-t0)/dur); const e = 1-Math.pow(1-k,3);
            big.textContent = (end*e).toFixed(2);
            if(k<1) requestAnimationFrame(tick); else big.textContent = String(big.dataset.count);
          }
          requestAnimationFrame(tick);
        }
      }
      obs.unobserve(en.target);
    });
  },{threshold:0.25});
  sections.forEach(sec=>obs.observe(sec));

  // 图片加载失败兜底：v2 修复图 → 旧分镜图 → 文物本体图
  bgEls.forEach((el,i)=>{
    const img = new Image();
    const src = (el.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)||[])[1];
    if(!src) return;
    const oldSrc = src.replace('scenes_v2/','scenes/');
    const finalSrc = src.replace('scenes_v2/','scenes/').replace(/houmuwu_x\d+_\w+/,'houmuwu.png');
    img.onerror = function(){
      if(!this.dataset.oldTried && oldSrc!==src){ this.dataset.oldTried='1'; this.src=oldSrc; return; }
      el.style.backgroundImage = "url('"+R.img+"')";
    };
    img.src = src;
  });

  // 全文展开
  const toggle = document.getElementById('scFtToggle');
  const body = document.getElementById('scFtBody');
  toggle.addEventListener('click',()=>{
    const open = toggle.getAttribute('aria-expanded')==='true';
    toggle.setAttribute('aria-expanded', open?'false':'true');
    body.classList.toggle('open', !open);
    toggle.querySelector('b').textContent = open?'＋':'－';
  });

  // 键盘 ← / → 切换上一件/下一件（复用 scPrev/scNext 的 href 循环逻辑；输入框聚焦时不劫持）
  document.addEventListener('keydown', e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    const t = e.target;
    if(t && (t.tagName==='INPUT' || t.tagName==='TEXTAREA' || t.tagName==='SELECT' || t.isContentEditable)) return;
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    window.location.href = (e.key==='ArrowLeft'
      ? document.getElementById('scPrev')
      : document.getElementById('scNext')).href;
  });

  onScroll();
})();
