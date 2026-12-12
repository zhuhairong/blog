// Chalk sketches for the unit headers on the contents page, one per unit, drawn in the unit's colour.
// Each entry is the inside of an SVG with viewBox 0 0 600 180; keep the left ~200 px light (the unit title sits there
// on narrow screens). Classes, styled in lib/units.css:
//   d  a stroke that draws itself in when the unit scrolls into view (--k orders the strokes)
//   t  text or a filled shape that fades in
//   a  faint chalk white instead of the unit colour;  faint  even fainter
'use strict';
(() => {
  let k = 0;
  const P = (d, cls = '', extra = '') => `<path class="d ${cls}" pathLength="1" style="--k:${k++}" d="${d}" ${extra}/>`;
  const Tx = (x, y, s, size = 24, cls = '', anchor = 'start') => `<text class="t ${cls}" style="--k:${k++}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const reset = s => { k = 0; return s; };

  window.UNIT_ART = [
    // 1 三角函数入门：直角三角形与角 α —— 角确定，三边之比就确定。
    reset(P('M300 140H500') + P('M500 140V48') + P('M300 140L500 48') +   // 三边
      P('M484 140V126H500', 'a') +                                          // 直角记号
      P('M330 140A30 30 0 0 0 327.2 127.5', 'a') +                          // 角 α 的弧
      Tx(340, 134, 'α', 22, 'a') +
      Tx(510, 96, '对边', 22, 'a') +
      Tx(395, 130, '邻边', 20, 'a') +
      Tx(368, 84, '斜边', 20, 'a') +
      Tx(242, 172, '角确定，比值就确定', 22, 'a')),
  ];
})();