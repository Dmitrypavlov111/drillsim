/* ============================================================================
 * TASK-13 (part 1) — Isolated SVG icon set for simulator tool cards.
 * Dark-interface style. Palette: #f59e0b (amber), #22d3ee (cyan), #10b981 (emerald).
 * Usage:  document.getElementById('slot').innerHTML = window.SvgIcons.calculator;
 * Each value is a self-contained inline <svg> string (no external deps).
 * ==========================================================================*/
(function (w) {
  'use strict';

  var AMBER   = '#f59e0b';
  var CYAN    = '#22d3ee';
  var EMERALD = '#10b981';
  var GRID    = '#1e293b'; // subtle grid / guide lines for dark UI
  var STROKE  = 'rgba(148,163,184,.35)';

  var SVG_OPEN =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" ' +
    'width="100%" height="100%" role="img" aria-hidden="true" ' +
    'style="display:block;background:transparent">';

  /* ------------------------------------------------------------------
   * 1. Калькулятор моментов — bar chart + trend line + torque gauge dot
   * ----------------------------------------------------------------*/
  var calculator =
    SVG_OPEN +
      // baseline & axis
      '<path d="M14 66 H108" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M14 66 V14" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
      // faint gridlines
      '<path d="M14 50 H108 M14 34 H108 M14 18 H108" stroke="' + GRID + '" stroke-width="1"/>' +
      // bars (moment arms)
      '<rect x="22" y="44" width="12" height="22" rx="2" fill="' + CYAN + '" opacity=".85"/>' +
      '<rect x="42" y="32" width="12" height="34" rx="2" fill="' + AMBER + '" opacity=".9"/>' +
      '<rect x="62" y="40" width="12" height="26" rx="2" fill="' + EMERALD + '" opacity=".85"/>' +
      '<rect x="82" y="22" width="12" height="44" rx="2" fill="' + CYAN + '" opacity=".7"/>' +
      // trend polyline over the bars
      '<polyline points="28,40 48,28 68,36 88,16" fill="none" stroke="' + AMBER + '" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="28" cy="40" r="2.6" fill="#0b1220" stroke="' + AMBER + '" stroke-width="1.8"/>' +
      '<circle cx="48" cy="28" r="2.6" fill="#0b1220" stroke="' + AMBER + '" stroke-width="1.8"/>' +
      '<circle cx="68" cy="36" r="2.6" fill="#0b1220" stroke="' + AMBER + '" stroke-width="1.8"/>' +
      '<circle cx="88" cy="16" r="3" fill="' + AMBER + '"/>' +
    '</svg>';

  /* ------------------------------------------------------------------
   * 2. ГСМ (fuel & lubricants) — canister with drop + level gauge bar
   * ----------------------------------------------------------------*/
  var gsm =
    SVG_OPEN +
      // canister body
      '<rect x="26" y="26" width="40" height="40" rx="5" fill="none" stroke="' + CYAN + '" stroke-width="2.5"/>' +
      // cap & handle neck
      '<rect x="38" y="18" width="16" height="8" rx="2" fill="' + CYAN + '"/>' +
      // fluid inside (level)
      '<path d="M28.5 46 h35 v15 a4.5 4.5 0 0 1 -4.5 4.5 h-26 a4.5 4.5 0 0 1 -4.5 -4.5 z" ' +
        'fill="' + EMERALD + '" opacity=".8"/>' +
      // level marks
      '<path d="M60 34 h4 M60 42 h4" stroke="' + STROKE + '" stroke-width="1.6" stroke-linecap="round"/>' +
      // big drop
      '<path d="M86 24 C86 24 74 40 74 49 a12 12 0 0 0 24 0 C98 40 86 24 86 24 Z" ' +
        'fill="' + AMBER + '"/>' +
      '<path d="M80 48 a6 6 0 0 0 4 6" fill="none" stroke="#0b1220" stroke-width="2" ' +
        'stroke-linecap="round" opacity=".55"/>' +
      // baseline
      '<path d="M20 70 H104" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
    '</svg>';

  /* ------------------------------------------------------------------
   * 3. ЧРП ABB (variable frequency drive) — gear + sine wave (frequency)
   * ----------------------------------------------------------------*/
  var chrp =
    SVG_OPEN +
      // enclosure panel
      '<rect x="14" y="14" width="56" height="52" rx="6" fill="none" stroke="' + CYAN + '" stroke-width="2.5"/>' +
      // gear (rotor) built from circle + teeth
      '<g transform="translate(42,40)" stroke="' + AMBER + '" stroke-width="3" stroke-linecap="round">' +
        '<circle r="11" fill="none"/>' +
        '<circle r="3.5" fill="' + AMBER + '" stroke="none"/>' +
        '<path d="M0 -18 V-13 M0 13 V18 M-18 0 H-13 M13 0 H18 ' +
          'M-12.7 -12.7 L-9.2 -9.2 M9.2 9.2 L12.7 12.7 ' +
          'M12.7 -12.7 L9.2 -9.2 M-9.2 9.2 L-12.7 12.7"/>' +
      '</g>' +
      // output frequency sine wave
      '<path d="M78 40 q6 -22 12 0 t12 0 t12 0" fill="none" stroke="' + EMERALD + '" ' +
        'stroke-width="2.6" stroke-linecap="round"/>' +
      // "Hz" indicator dots on panel
      '<circle cx="22" cy="22" r="2.4" fill="' + EMERALD + '"/>' +
      '<circle cx="30" cy="22" r="2.4" fill="' + AMBER + '"/>' +
      // cable from panel to wave
      '<path d="M70 40 H78" stroke="' + STROKE + '" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';

  /* ------------------------------------------------------------------
   * 4. Мануал (manual / documentation) — open book + bookmark + lines
   * ----------------------------------------------------------------*/
  var manual =
    SVG_OPEN +
      // left page
      '<path d="M60 22 C50 16 36 16 22 20 V62 C36 58 50 58 60 64 Z" ' +
        'fill="none" stroke="' + CYAN + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      // right page
      '<path d="M60 22 C70 16 84 16 98 20 V62 C84 58 70 58 60 64 Z" ' +
        'fill="none" stroke="' + CYAN + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      // spine
      '<path d="M60 22 V64" stroke="' + CYAN + '" stroke-width="2"/>' +
      // text lines (left)
      '<path d="M30 30 h20 M30 38 h20 M30 46 h14" stroke="' + STROKE + '" stroke-width="2" stroke-linecap="round"/>' +
      // text lines (right)
      '<path d="M70 30 h20 M70 38 h20 M70 46 h14" stroke="' + STROKE + '" stroke-width="2" stroke-linecap="round"/>' +
      // bookmark ribbon
      '<path d="M84 18 v16 l5 -4 5 4 V18 Z" fill="' + AMBER + '"/>' +
      // highlight / check mark
      '<path d="M34 52 l4 4 8 -8" fill="none" stroke="' + EMERALD + '" stroke-width="2.6" ' +
        'stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  /* ------------------------------------------------------------------
   * 5. Износ (wear) — pie/donut gauge + descending wear curve
   * ----------------------------------------------------------------*/
  var wear =
    SVG_OPEN +
      // donut gauge (left): track + progress arc ~68%
      '<circle cx="38" cy="40" r="20" fill="none" stroke="' + GRID + '" stroke-width="8"/>' +
      '<path d="M38 20 a20 20 0 1 1 -14 34" fill="none" stroke="' + AMBER + '" ' +
        'stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="38" cy="40" r="6" fill="' + EMERALD + '"/>' +
      // descending wear curve (right)
      '<path d="M66 66 H110" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M66 66 V16" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M70 24 C82 26 92 40 106 60" fill="none" stroke="' + CYAN + '" ' +
        'stroke-width="2.6" stroke-linecap="round"/>' +
      // area under curve
      '<path d="M70 24 C82 26 92 40 106 60 L106 66 H70 Z" fill="' + CYAN + '" opacity=".14"/>' +
      '<circle cx="70" cy="24" r="2.8" fill="' + CYAN + '"/>' +
      '<circle cx="106" cy="60" r="2.8" fill="' + AMBER + '"/>' +
    '</svg>';

  /* ------------------------------------------------------------------
   * 6. Манифольд (high-pressure manifold) — pipes, valves, pressure gauges
   * ----------------------------------------------------------------*/
  var manifold =
    SVG_OPEN +
      // main horizontal pipe
      '<rect x="16" y="44" width="88" height="10" rx="3" fill="none" stroke="' + CYAN + '" stroke-width="2.5"/>' +
      // vertical risers
      '<path d="M34 44 V24 M60 44 V20 M86 44 V24" stroke="' + CYAN + '" stroke-width="2.5" stroke-linecap="round"/>' +
      // flanges / joints
      '<rect x="28" y="20" width="12" height="6" rx="1.5" fill="' + CYAN + '"/>' +
      '<rect x="80" y="20" width="12" height="6" rx="1.5" fill="' + CYAN + '"/>' +
      // valve wheels (handwheels) on risers
      '<g stroke="' + AMBER + '" stroke-width="2.4" fill="none" stroke-linecap="round">' +
        '<circle cx="34" cy="34" r="5"/>' +
        '<path d="M34 29 V39 M29 34 H39"/>' +
        '<circle cx="86" cy="34" r="5"/>' +
        '<path d="M86 29 V39 M81 34 H91"/>' +
      '</g>' +
      // central pressure gauge
      '<circle cx="60" cy="14" r="9" fill="#0b1220" stroke="' + EMERALD + '" stroke-width="2.4"/>' +
      '<path d="M60 14 L64 9" stroke="' + AMBER + '" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="60" cy="14" r="1.6" fill="' + EMERALD + '"/>' +
      // flow arrows inside pipe
      '<path d="M44 49 l6 0 m-3 -3 l3 3 l-3 3 M70 49 l6 0 m-3 -3 l3 3 l-3 3" ' +
        'stroke="' + EMERALD + '" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      // base supports
      '<path d="M22 54 V64 M98 54 V64" stroke="' + STROKE + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M16 64 H104" stroke="' + STROKE + '" stroke-width="1.5" stroke-linecap="round"/>' +
    '</svg>';

  w.SvgIcons = {
    calculator: calculator, // Калькулятор моментов
    gsm:        gsm,        // ГСМ
    chrp:       chrp,       // ЧРП ABB
    manual:     manual,     // Мануал
    wear:       wear,       // Износ
    manifold:   manifold,   // Манифольд

    // Convenience helper: pick an icon by card key (with aliases).
    get: function (key) {
      var map = {
        calculator: calculator, 'calc': calculator, 'moment': calculator,
        gsm: gsm, 'fuel': gsm,
        chrp: chrp, 'abb': chrp, 'vfd': chrp,
        manual: manual, 'docs': manual,
        wear: wear,
        manifold: manifold
      };
      return map[String(key).toLowerCase()] || '';
    }
  };
})(typeof window !== 'undefined' ? window : this);
