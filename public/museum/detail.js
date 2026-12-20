/* 文物详情页渲染：按类别/ID 匹配差异化版式，逐字注入正文 */
let DATA = [];

/* 10 种气质色系 —— 按文物类别映射（深底 + 主色 + 强调色） */
const THEMES = {
  '青铜': {bg:'#0c1210', ink:'#e8e4d8', accent:'#b9c9a8', gold:'#cbb074', tag:'青绿铜锈'},
  '玉器': {bg:'#0d1412', ink:'#eaf0e8', accent:'#bcd6c4', gold:'#d8cf9a', tag:'温润如玉'},
  '陶器': {bg:'#160f0b', ink:'#f0e6da', accent:'#d8a273', gold:'#e0b47c', tag:'泥土之火'},
  '金器': {bg:'#171208', ink:'#f6ecd6', accent:'#e9c96a', gold:'#f0d98a', tag:'璀璨黄金'},
  '银器': {bg:'#101014', ink:'#ececf2', accent:'#c9ccd8', gold:'#e0d9b8', tag:'银辉'},
  '石刻': {bg:'#111110', ink:'#e8e6e0', accent:'#b8b3a6', gold:'#cfc3a0', tag:'磐石之志'},
  '甲骨': {bg:'#14100b', ink:'#efe6d4', accent:'#c9b48c', gold:'#dbb46f', tag:'刻骨铭心'},
  '简牍': {bg:'#151008', ink:'#efe2c8', accent:'#c8a874', gold:'#dcb877', tag:'尺牍之间'},
  '织物': {bg:'#160d11', ink:'#f3e2df', accent:'#d98d84', gold:'#e8b48c', tag:'丝缕经纬'},
  '绢帛': {bg:'#14100e', ink:'#f0e4da', accent:'#cf9e86', gold:'#e0b48c', tag:'帛画丹青'},
  '漆器': {bg:'#140c0b', ink:'#f2dfd8', accent:'#cf6a58', gold:'#e0a878', tag:'漆色朱丹'},
  '漆木': {bg:'#140e0a', ink:'#efe2d2', accent:'#c8865e', gold:'#dba66e', tag:'木漆之美'},
  '骨器': {bg:'#15100a', ink:'#efe4cf', accent:'#cbb28a', gold:'#dcb877', tag:'骨笛之声'},
  '骨/象牙': {bg:'#15110b', ink:'#efe6d4', accent:'#d6c49c', gold:'#e6c888', tag:'牙骨温润'},
};

/* 6 种差异化版式结构 —— 由 id 与类别共同决定，保证相邻页面不同 */
function layoutOf(r){
  const byId = [0,1,2,3,4,5][(r.id-1)%6];
  // 重磅文物固定使用英雄叙事/聚光版式，强化记忆点
  const spotlight = [10,18,23,28,41,42,50,17,7,14];
  const immersive = [1,3,16,20,33,36,45,24,26,30];
  if (spotlight.includes(r.id)) return 'spotlight';
  if (immersive.includes(r.id)) return 'immersive';
  return ['immersive','editorial','gallery','spotlight','verse','archive'][byId];
}

const LAYOUT_NAME = {
  immersive:'沉浸叙事', editorial:'杂志长文', gallery:'画廊细览',
  spotlight:'聚光凝视', verse:'诗文回响', archive:'档案考据'
};

function esc(s){ return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }

function paraHTML(p, i, ak){
  const cls = p.t==='interview' ? 'p-interview' : p.t==='quote' ? 'p-quote' : p.t==='classic' ? 'p-classic' : 'p-normal';
  let prefix = '';
  if(p.t==='interview') prefix = '<span class="para-mark">访谈</span>';
  else if(p.t==='classic') prefix = '<span class="para-mark">典籍</span>';
  return `<p class="detail-para ${cls} reveal" style="--ak:${ak}">${prefix}<span class="para-txt">${esc(p.s)}</span></p>`;
}

function factsHTML(r){
  return r.facts.map((f,i)=>`<div class="fact reveal d${i+1}"><span class="fact-idx">0${i+1}</span><span class="fact-val">${esc(f)}</span></div>`).join('');
}

/* ============ 六种版式的结构生成 ============ */
function buildImmersive(r){
  return `
  <section class="d-hero immersive" style="--bg:${r._t.bg}">
    <div class="d-hero-bg" style="background-image:url('${r.img}')"></div>
    <div class="d-hero-veil"></div>
    <div class="d-hero-in">
      <div class="d-crumb"><a href="index.html">五十器物</a> / 第${r.season===1?'一':'二'}季 第${r.ep}集 / ${LAYOUT_NAME[r._layout]}</div>
      <div class="d-num">NO.${String(r.id).padStart(2,'0')}</div>
      <h1 class="d-title">${esc(r.name)}</h1>
      <p class="d-subtitle">${esc(r.subtitle)}</p>
      <div class="d-meta-line"><span>${esc(r.era)}</span><span class="dot">·</span><span>${esc(r.museum)}</span></div>
      <div class="d-hero-quote">“${esc(r.quote)}”</div>
    </div>
    <div class="d-scroll-hint">SCROLL <span>↓</span></div>
  </section>
  <section class="d-facts-band" style="--bg:${r._t.bg};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-facts-in">${factsHTML(r)}</div>
  </section>
  <section class="d-text-section" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-text-head reveal"><span class="d-ch-kicker">THE STORY · 解说词逐字</span><h2>听，它开口说话</h2></div>
    <div class="d-text-col">${r.paragraphs.map((p,i)=>paraHTML(p,i,r._t.accent)).join('')}</div>
  </section>
  <section class="d-quote-end" style="--bg:${r._t.bg};--ink:${r._t.ink};--gold:${r._t.gold}">
    <div class="d-quote-end-in reveal"><span class="q-mark">“</span><p>${esc(r.quote)}</p><span class="q-src">— ${esc(r.name)}</span></div>
  </section>`;
}

function buildEditorial(r){
  return `
  <section class="d-editor-hero" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-editor-grid">
      <div class="d-editor-copy">
        <div class="d-crumb"><a href="index.html">五十器物</a> / 第${r.ep}集 / ${LAYOUT_NAME[r._layout]}</div>
        <div class="d-num">NO.${String(r.id).padStart(2,'0')} · ${LAYOUT_NAME[r._layout]}</div>
        <h1 class="d-editor-title">${esc(r.name)}</h1>
        <p class="d-editor-sub">${esc(r.subtitle)}</p>
        <p class="d-editor-lede">${esc(r.paragraphs[0]?.s||'')}</p>
        <div class="d-meta-line"><span>${esc(r.era)}</span><span class="dot">·</span><span>${esc(r.museum)}</span></div>
      </div>
      <div class="d-editor-img reveal"><img src="${r.img}" alt="${esc(r.name)}" loading="eager"></div>
    </div>
  </section>
  <section class="d-facts-band slim" style="--bg:${r._t.bg};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-facts-in">${factsHTML(r)}</div>
  </section>
  <section class="d-text-section editorial-text" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-text-head reveal"><span class="d-ch-kicker">THE STORY · 解说词逐字</span><h2>器物自述</h2></div>
    <div class="d-text-col narrow">${r.paragraphs.slice(1).map((p,i)=>paraHTML(p,i,r._t.accent)).join('')}</div>
    <div class="d-drop-quote reveal"><span>“</span>${esc(r.quote)}<span>”</span></div>
  </section>`;
}

function buildGallery(r){
  return `
  <section class="d-gallery-hero" style="--bg:${r._t.bg};--ink:${r._t.ink};--gold:${r._t.gold}">
    <div class="d-gallery-frame reveal"><img src="${r.img}" alt="${esc(r.name)}" loading="eager"></div>
    <div class="d-gallery-cap">
      <div class="d-crumb"><a href="index.html">五十器物</a> / ${LAYOUT_NAME[r._layout]}</div>
      <h1 class="d-gallery-title">${esc(r.name)}</h1>
      <p class="d-gallery-sub">${esc(r.subtitle)}</p>
      <p class="d-gallery-meta">${esc(r.era)} · ${esc(r.museum)} · NO.${String(r.id).padStart(2,'0')}</p>
    </div>
  </section>
  <section class="d-facts-band slim" style="--bg:${r._t.bg};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-facts-in">${factsHTML(r)}</div>
  </section>
  <section class="d-text-section split-text" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-split-aside reveal">
      <span class="d-ch-kicker">DETAILS · 细节</span>
      <div class="d-split-quote">“${esc(r.quote)}”</div>
      <div class="d-split-tags">${r.facts.map(f=>`<span>${esc(f.split(' · ')[0])}</span>`).join('')}</div>
    </div>
    <div class="d-text-col">${r.paragraphs.map((p,i)=>paraHTML(p,i,r._t.accent)).join('')}</div>
  </section>`;
}

function buildSpotlight(r){
  return `
  <section class="d-spotlight" style="--bg:${r._t.bg};--ink:${r._t.ink};--gold:${r._t.gold}">
    <div class="d-spot-glow" aria-hidden="true"></div>
    <div class="d-spot-stage reveal"><img src="${r.img}" alt="${esc(r.name)}" loading="eager"></div>
    <div class="d-spot-copy">
      <div class="d-crumb"><a href="index.html">五十器物</a> / 第${r.ep}集 / ${LAYOUT_NAME[r._layout]}</div>
      <div class="d-num">NO.${String(r.id).padStart(2,'0')}</div>
      <h1 class="d-spot-title">${esc(r.name)}</h1>
      <p class="d-spot-sub">${esc(r.subtitle)}</p>
      <div class="d-meta-line"><span>${esc(r.era)}</span><span class="dot">·</span><span>${esc(r.museum)}</span></div>
    </div>
    <div class="d-scroll-hint">SCROLL <span>↓</span></div>
  </section>
  <section class="d-facts-band" style="--bg:${r._t.bg};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-facts-in">${factsHTML(r)}</div>
  </section>
  <section class="d-text-section center-text" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-text-head reveal"><span class="d-ch-kicker">THE STORY · 解说词逐字</span><h2>凝望这件器物</h2></div>
    <div class="d-text-col">${r.paragraphs.map((p,i)=>paraHTML(p,i,r._t.accent)).join('')}</div>
    <div class="d-quote-end-in reveal inline"><span class="q-mark">“</span><p>${esc(r.quote)}</p><span class="q-src">— ${esc(r.name)}</span></div>
  </section>`;
}

function buildVerse(r){
  return `
  <section class="d-verse-hero" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-verse-bg" style="background-image:url('${r.img}')"></div>
    <div class="d-verse-veil"></div>
    <div class="d-verse-in">
      <div class="d-crumb"><a href="index.html">五十器物</a> / ${LAYOUT_NAME[r._layout]}</div>
      <div class="d-num">NO.${String(r.id).padStart(2,'0')}</div>
      <div class="d-verse-lines">${esc(r.quote).split('，').map((s,i)=>`<span class="vline d${i+1}">${s}${i<esc(r.quote).split('，').length-1?'，':''}</span>`).join('')}</div>
      <div class="d-verse-name">— ${esc(r.name)} · ${esc(r.subtitle)}</div>
    </div>
  </section>
  <section class="d-text-section verse-text" style="--bg:${r._t.bg};--ink:${r._t.ink};--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-verse-portrait reveal"><img src="${r.img}" alt="${esc(r.name)}" loading="lazy"></div>
    <div class="d-text-head reveal"><span class="d-ch-kicker">THE STORY · 解说词逐字</span><h2>字字入心</h2></div>
    <div class="d-facts-in verse-facts">${factsHTML(r)}</div>
    <div class="d-text-col narrow">${r.paragraphs.map((p,i)=>paraHTML(p,i,r._t.accent)).join('')}</div>
  </section>`;
}

function buildArchive(r){
  return `
  <section class="d-archive-hero light-section" style="--ink:#232019;--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-archive-top">
      <div class="d-crumb dark"><a href="index.html">五十器物</a> / 第${r.ep}集 / ${LAYOUT_NAME[r._layout]}</div>
      <div class="d-archive-stamp">NO.${String(r.id).padStart(2,'0')}</div>
    </div>
    <div class="d-archive-grid">
      <div class="d-archive-img reveal"><img src="${r.img}" alt="${esc(r.name)}" loading="eager"></div>
      <div class="d-archive-info">
        <div class="d-archive-kicker">ARCHIVE · ${esc(r._t.tag)}</div>
        <h1 class="d-archive-title">${esc(r.name)}</h1>
        <p class="d-archive-sub">${esc(r.subtitle)}</p>
        <div class="d-archive-table">
          <div><span>年代</span><b>${esc(r.era)}</b></div>
          <div><span>馆藏 / 出土</span><b>${esc(r.museum)}</b></div>
          <div><span>类别</span><b>${esc(r.category)}</b></div>
          <div><span>集数</span><b>第${r.season===1?'一':'二'}季 第${r.ep}集</b></div>
        </div>
      </div>
    </div>
  </section>
  <section class="d-facts-band dark-facts" style="--bg:#181410;--accent:${r._t.accent};--gold:${r._t.gold}">
    <div class="d-facts-in">${factsHTML(r)}</div>
  </section>
  <section class="d-text-section archive-text light-section" style="--ink:#232019;--accent:#6b6350;--gold:#9a7f42">
    <div class="d-text-head reveal"><span class="d-ch-kicker">TRANSCRIPT · 解说词逐字</span><h2>档案释文</h2></div>
    <div class="d-text-col">${r.paragraphs.map((p,i)=>paraHTML(p,i,'#6b6350')).join('')}</div>
    <div class="d-archive-quote reveal"><span>“</span>${esc(r.quote)}<span>”</span></div>
  </section>`;
}

const BUILDERS = {immersive:buildImmersive, editorial:buildEditorial, gallery:buildGallery,
                  spotlight:buildSpotlight, verse:buildVerse, archive:buildArchive};

/* ============ 渲染主流程 ============ */
function getQueryId(){
  const m = location.search.match(/[?&]id=(\d+)/);
  if(m) return parseInt(m[1],10);
  const h = location.hash.match(/relic-(\d+)/);
  return h ? parseInt(h[1],10) : 1;
}

function render(){
  const id = Math.min(50, Math.max(1, getQueryId()));
  const r = DATA[id-1];
  r._t = THEMES[r.category] || THEMES['青铜'];
  r._layout = layoutOf(r);

  document.title = `${r.name} · ${r.subtitle} | 如果国宝会说话`;
  document.body.dataset.theme = r.category;
  document.body.style.setProperty('--bg', r._t.bg);
  document.body.style.setProperty('--gold', r._t.gold);

  document.getElementById('detailRoot').innerHTML = BUILDERS[r._layout](r);

  // 导航
  const prev = DATA[(id-2+50)%50], next = DATA[id%50];
  document.getElementById('dnNum').textContent = String(id).padStart(2,'0');
  document.getElementById('dnCat').textContent = `${r.category} · ${LAYOUT_NAME[r._layout]}`;
  document.getElementById('dnPrev').href = `relic.html?id=${prev.id}`;
  document.getElementById('dnPrev').title = prev.name;
  document.getElementById('dnNext').href = `relic.html?id=${next.id}`;
  document.getElementById('dnNext').title = next.name;

  // 右侧章节点（正文段落分节）
  const rail = document.getElementById('detailRail');
  const total = document.querySelectorAll('.detail-para').length;
  rail.innerHTML = Array.from({length:Math.min(total,12)},(_,i)=>`<i style="--i:${i}"></i>`).join('');

  // 底部预告
  document.getElementById('detailOutro').innerHTML = `
    <a class="outro-card" href="relic.html?id=${next.id}" style="--bg:${next._t?.bg||r._t.bg}">
      <div class="outro-img" style="background-image:url('${next.img}')"></div>
      <div class="outro-veil"></div>
      <div class="outro-copy"><span class="outro-kicker">下一件 · NO.${String(next.id).padStart(2,'0')}</span>
        <h3>${esc(next.name)}</h3><p>${esc(next.subtitle)}</p><span class="outro-go">继续细读 →</span></div>
    </a>
    <a class="outro-back" href="index.html">← 返回五十器物总览</a>`;

  initAnimations();
}

function initAnimations(){
  const items = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((es)=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:0.08, rootMargin:'0px 0px -40px 0px'});
  items.forEach(el=>io.observe(el));

  // 视差：英雄大图
  const bg = document.querySelector('.d-hero-bg, .d-verse-bg');
  if(bg){
    window.addEventListener('scroll',()=>{
      const y = window.scrollY;
      if(y < window.innerHeight*1.2) bg.style.transform = `translateY(${y*0.28}px) scale(1.08)`;
    },{passive:true});
  }
  // 进度条 + 导航显隐
  const prog = document.getElementById('scrollProgress');
  const nav = document.getElementById('detailNav');
  let last = window.scrollY;
  window.addEventListener('scroll',()=>{
    const y = window.scrollY;
    const h = document.body.scrollHeight - window.innerHeight;
    prog.style.width = (h>0? (y/h*100):0)+'%';
    nav.classList.toggle('scrolled', y>80);
    nav.classList.toggle('hide', y>last && y>300);
    last = y;
    // rail 高亮
    const railItems = document.querySelectorAll('.detail-rail i');
    if(railItems.length){
      const p = h>0? y/h : 0;
      const act = Math.min(railItems.length-1, Math.floor(p*railItems.length));
      railItems.forEach((it,i)=>it.classList.toggle('on', i<=act));
    }
  },{passive:true});
}

DATA = window.RELICS_DATA || [];
render();
