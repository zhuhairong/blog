/* 总览页引擎 · 图鉴（类别/搜索/年代排序）+ 文明长卷（50 件真实年代时间轴）+ 博古地图（在线腾讯地图 / 离线降级馆藏分布）
 * 数据源：data.js（RELICS_DATA）+ data/era_index.js（ERA_INDEX/ERA_PERIODS）+ data/map_points.js（MAP_POINTS）
 * 铁律：file:// 直接可跑，全部数据内联为 JS，无 fetch、无模块、无构建依赖。 */
(function(){
  var DATA = window.RELICS_DATA || [];
  var ERA = window.ERA_INDEX || {};          /* id -> {order, period} */
  var PERIODS = window.ERA_PERIODS || [];    /* 分组元信息（渲染顺序） */
  var POINTS = window.MAP_POINTS || [];
  var grid = document.getElementById('grid');
  var cntAll = document.getElementById('cntAll');
  var glSearch = document.getElementById('glSearch');
  var glSortBtn = document.getElementById('glSort');
  var glCount = document.getElementById('glCount');

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function eraOrder(r){ var e=ERA[String(r.id)]; return e?e.order:999; }

  /* ---------- 图鉴 draw：类别 × 关键词 × 年代排序 ---------- */
  var curCat='all', curKw='', eraSort=false;
  function matchKw(r,kw){
    var hay=(r.name+' '+(r.subtitle||'')+' '+(r.era||'')+' '+(r.museum||'')).toLowerCase();
    return hay.indexOf(kw)>=0;
  }
  function draw(){
    grid.innerHTML='';
    var list=DATA.filter(function(r){
      if(curCat!=='all' && r.category!==curCat) return false;
      if(curKw && !matchKw(r,curKw)) return false;
      return true;
    });
    if(eraSort) list=list.slice().sort(function(a,b){return eraOrder(a)-eraOrder(b)});
    list.forEach(function(r){
      var a=document.createElement('a');
      a.className='card';
      a.href = 'showcase.html?id='+r.id;
      a.setAttribute('data-cat',r.category||'');
      a.innerHTML='<img src="'+r.img+'" alt="'+esc(r.name)+'" loading="lazy">'+
        '<div class="shade"></div><div class="no">NO. '+String(r.id).padStart(2,'0')+'</div>'+
        '<div class="meta"><h4>'+esc(r.name)+'</h4><p>'+esc(r.subtitle||'')+' · '+esc((r.era||'').split(' · ')[0])+'</p></div>';
      grid.appendChild(a);
    });
    if(window.__obs){ grid.querySelectorAll('.card').forEach(function(c){window.__obs.observe(c)}) }
    if(glCount) glCount.textContent='当前 '+list.length+' 件';
  }
  if(cntAll) cntAll.textContent=DATA.length;
  draw();
  document.getElementById('filters').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    this.querySelectorAll('button').forEach(function(x){x.classList.remove('active')});
    b.classList.add('active'); curCat=b.dataset.f; draw();
  });
  if(glSearch) glSearch.addEventListener('input',function(){ curKw=this.value.trim().toLowerCase(); draw(); });
  if(glSortBtn) glSortBtn.addEventListener('click',function(){
    eraSort=!eraSort;
    this.classList.toggle('on',eraSort);
    this.setAttribute('aria-pressed',eraSort?'true':'false');
    draw();
  });

  /* ---------- 文明长卷：按 ERA_PERIODS 分组渲染 50 件真实年代 ---------- */
  var tlBody=document.getElementById('tlBody');
  if(tlBody && PERIODS.length){
    var html='';
    PERIODS.forEach(function(pd){
      var items=DATA.filter(function(r){ var e=ERA[String(r.id)]; return e && e.period===pd.name; })
                    .sort(function(a,b){return eraOrder(a)-eraOrder(b)});
      if(!items.length) return;
      var chips=items.slice(0,4).map(function(r){
        return '<a class="tl-chip" href="showcase.html?id='+r.id+'"><img src="'+r.img+'" alt="'+esc(r.name)+'" loading="lazy"><span>'+esc(r.name)+'</span></a>';
      }).join('');
      var more=items.length>4?'<span class="tl-more">+'+(items.length-4)+' 件</span>':'';
      html+='<div class="tl-row reveal">'
        +'<div class="tl-card"><div class="tl-year">'+esc(pd.years)+'</div>'
        +'<h3>'+esc(pd.name)+' <em>'+items.length+' 件</em></h3>'
        +'<p>'+esc(pd.note)+'</p>'
        +'<div class="tl-chips">'+chips+more+'</div></div>'
        +'<div class="tl-fig"><img src="'+items[0].img+'" alt="'+esc(items[0].name)+'" loading="lazy"></div>'
        +'<div class="dot"></div></div>';
    });
    tlBody.innerHTML=html;
  }

  /* ---------- 博古地图：在线（腾讯地图 GL JS）/ 离线降级（省市聚类卡片） ---------- */
  var bmapStage=document.querySelector('.bmap-stage');
  var bmapCanvas=document.getElementById('bmapCanvas');
  var bmapFb=document.getElementById('bmapFallback');
  var bmapGroups=document.getElementById('bmapGroups');
  var bmapDone=false;
  function drawFallback(){
    if(!bmapGroups || bmapGroups.dataset.done) return;
    bmapGroups.dataset.done='1';
    /* 按 province 聚合（museum 原文存于 place 字段，不改写） */
    var byProv={};
    POINTS.forEach(function(p){ (byProv[p.province]=byProv[p.province]||[]).push(p); });
    var provs=Object.keys(byProv).sort(function(a,b){return byProv[b].length-byProv[a].length||a.localeCompare(b,'zh')});
    bmapGroups.innerHTML=provs.map(function(pv){
      var items=byProv[pv].slice().sort(function(a,b){return eraOrder({id:a.id})-eraOrder({id:b.id})});
      var chips=items.map(function(p){
        return '<a class="bmap-chip" href="showcase.html?id='+p.id+'" title="'+esc(p.place)+'">'+esc(p.name)+'</a>';
      }).join('');
      return '<div class="bmap-group reveal"><div class="bmap-ghead"><h4>'+esc(pv)+'</h4><span>'+items.length+' 件</span></div><div class="bmap-gchips">'+chips+'</div></div>';
    }).join('');
  }
  function goFallback(){
    if(bmapDone) return; bmapDone=true;
    if(bmapStage) bmapStage.style.display='none';
    if(bmapFb) bmapFb.hidden=false;
    drawFallback();
    if(window.__obs){ bmapFb.querySelectorAll('.reveal').forEach(function(el){window.__obs.observe(el)}) }
  }
  function goOnline(){
    if(bmapDone) return;
    try{
      var map=new TMap.Map('bmapCanvas',{
        center:new TMap.LatLng(34.6,108.6), zoom:4
      });
      /* 自定义鎏金 marker：内联 SVG data URI，不引用任何官方 demo 图片 */
      var pin="data:image/svg+xml,"+encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='30' viewBox='0 0 24 30'>"+
        "<path d='M12 0C5.4 0 0 5.4 0 12c0 8.4 12 18 12 18s12-9.6 12-18C24 5.4 18.6 0 12 0z' fill='%23C9A96A'/>"+
        "<circle cx='12' cy='11.6' r='4.6' fill='%230A0908'/></svg>");
      var ms=new TMap.MultiMarker({
        map:map,
        styles:{ pin:new TMap.MarkerStyle({width:24,height:30,anchor:{x:12,y:30},src:pin}) },
        geometries:POINTS.map(function(p){return {id:String(p.id),styleId:'pin',position:new TMap.LatLng(p.lat,p.lng)}})
      });
      var info=new TMap.InfoLayer({map:map,positions:[]});
      var byId={}; POINTS.forEach(function(p){byId[String(p.id)]=p});
      ms.on('click',function(e){
        var p=byId[e.geometry.id]; if(!p) return;
        info.setPositions([{position:new TMap.LatLng(p.lat,p.lng),
          value:'<div class="bmap-pop"><h4>'+esc(p.name)+'</h4><p>'+esc(p.place)+'</p><a href="showcase.html?id='+p.id+'">查看叙事 →</a></div>'}]);
      });
      map.on('click',function(e){ if(!e.geometry) info.setPositions([]); });
      bmapDone=true;
    }catch(err){ goFallback(); }
  }
  /* file:// 双击时代理必不可达 → 直接降级且不加载 SDK（控制台零噪音）；
   * http/https 下先设 _TMapSecurityConfig（占位符由 WorkBuddy 运行时替换，逐字保留）
   * 再动态注入 gljs 脚本——注入顺序由代码保证：先 config 后 SDK；URL 不带 key、不调 setConfig、不用 mapStyleId */
  if(bmapCanvas){
    if(location.protocol==='file:'){
      goFallback();
    }else{
      window._TMapSecurityConfig = {
        serviceHost: 'http://127.0.0.1:__WB_HTTP_PORT__/_TMapService/_wbt/__WB_TMAP_SECRET__',
      };
      var sdk=document.createElement('script');
      sdk.id='tmapSdk';
      sdk.src='https://map.qq.com/api/gljs?v=1.exp';
      sdk.addEventListener('load',function(){ typeof TMap!=='undefined'?goOnline():goFallback() });
      sdk.addEventListener('error',goFallback);
      document.head.appendChild(sdk);
      setTimeout(function(){ typeof TMap!=='undefined'?goOnline():goFallback() },9000);
    }
  }

  /* ---------- progress + nav state（章节计数动态化） ---------- */
  var progress=document.getElementById('progress'), nav=document.getElementById('nav'), navIdx=document.getElementById('navIdx');
  var sections=[];
  document.querySelectorAll('[data-od-id]').forEach(function(s){if(s.id!=='nav')sections.push(s)});
  var SEC_TOTAL=String(sections.length).padStart(2,'0');
  function onScroll(){
    var y=window.scrollY;
    var total=Math.max(1,document.body.scrollHeight-window.innerHeight);
    progress.style.width=(y/total*100)+'%';
    var onLight=false, current=1;
    sections.forEach(function(s,idx){
      if(s.getBoundingClientRect().top<=window.innerHeight*0.55){current=idx+1; onLight=(s.getAttribute('data-light')==='true')}
    });
    nav.classList.toggle('solid',y>60);
    nav.classList.toggle('on-light',onLight);
    navIdx.textContent=String(current).padStart(2,'0')+' / '+SEC_TOTAL;
    // parallax
    var hb=document.getElementById('heroBg'); if(hb && y<window.innerHeight*1.2) hb.style.transform='scale(1.06) translateY('+(y*0.16)+'px)';
    var sb=document.getElementById('sceneBg'); if(sb){var r=document.getElementById('scene').getBoundingClientRect(); if(r.top<window.innerHeight&&r.bottom>0) sb.style.transform='scale(1.08) translateY('+(r.top*0.1)+'px)'}
    // axis（时间轴轴线随滚动延展，适配动态行结构）
    var tl=document.getElementById('tl'); if(tl){var tr=tl.getBoundingClientRect(); var p=(window.innerHeight*0.5-tr.top)/tr.height; p=Math.max(0,Math.min(1,p)); document.getElementById('axisFill').style.height=(p*100)+'%'}
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* ---------- reveal observer ---------- */
  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');obs.unobserve(en.target)}})
  },{threshold:.12});
  window.__obs=obs;
  document.querySelectorAll('.reveal').forEach(function(el){obs.observe(el)});
  grid.querySelectorAll('.card').forEach(function(c){obs.observe(c)});
})();
