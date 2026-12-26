// Wait for DOM before initializing — needed for standalone files
document.addEventListener('DOMContentLoaded', function() {

  // ---------- i18n ----------
  // Glyphs shown inline in the install instructions, so the text can point at
  // the actual button instead of describing it. Our own markup — these strings
  // are rendered with data-i18n-html rather than textContent.
  var ICO_SHARE = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>';
  var ICO_MENU = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  var I18N = {
    en: {
      badge: 'Peptide Reconstitution Tool',
      title: 'Peptide Dose Calculator',
      subtitle: 'Calculate the exact draw volume for your reconstituted peptide.',
      peptide: 'Peptide',
      optional: '(optional)',
      selectPeptide: 'Select peptide',
      nasalOnly: 'Nasal-use peptides only',
      warnNotNasal: '<strong>{p}</strong> is not used as a nasal spray, so it is not in this list. Your numbers were kept: pick a nasal peptide or check the values yourself.',
      step1: 'Total Vial Amount',
      step2: 'Bacteriostatic Water',
      step2spray: 'NaCl (Saline)',
      step2units: 'Target Units',
      step3: 'Desired Dose',
      modeSyringe: 'Syringe',
      modePen: 'Pen',
      modeSpray: 'Nose Spray',
      penDial: 'Dial to',
      penSub: '≈ {ml} ml per dose',
      penNote: 'Pen units are the same as on a U100 insulin syringe (1 unit = 0.01 ml).',
      penReplay: 'Tap to replay the dial.',
      penDialAria: 'Pen dial set to {n} units',
      syringeAria: 'Syringe drawn to {n} units',
      syringeReplay: 'Tap to replay the draw.',
      sprayAria: 'Nasal spray, {n} {w}',
      sprayReplay: 'Tap to replay the sprays.',
      blendAria: 'Blend vial, {mg} mg in {ml} ml',
      blendReplay: 'Tap to swirl it.',
      step4: 'Syringe Type',
      step4spray: 'Spray Volume',
      sprayTake: 'Take',
      spraySingular: 'spray',
      sprayPlural: 'sprays',
      step5: 'Syringe Volume',
      solveFor: 'I want to calculate',
      solveUnits: 'Draw units',
      solveWater: 'BAC water',
      solveDescUnits: 'Enter your BAC water amount and get the units to draw per dose.',
      solveDescWater: 'Enter the units you want to draw and get how much BAC water to mix into the vial.',
      enterTargetUnits: 'Units (e.g. 10)',
      bacResult: 'Mix with',
      reverseSub: 'draw {u} units ({ml} ml) per dose',
      enterMlPerPump: 'ml per pump',
      enterMlCap: 'ml (e.g. 0.3, 0.5, 1.0)',
      sprayOnDevice: '{n} sprays of {ml} ml each',
      sprayPerDose: '1 spray of {ml} ml = <strong>{mg} {u}</strong> of your peptide',
      warnSprayOverdose: 'One spray ({s} ml) exceeds the required dose volume ({v} ml). Use a spray device with a smaller volume per pump.',
      units: 'units',
      enterMg: 'Enter mg',
      enterIU: 'Enter IU',
      enterMl: 'Enter ml',
      enterDose: 'Enter dose',
      enterUnitsPerMl: 'Units/ml (e.g. 40, 100)',
      empty: 'Select all values to calculate your dose',
      legendRecommended: 'Recommended for selected peptide',
      drawTo: 'Draw to',
      onSyringe: 'on a {t} · {c} ml ({u}u) syringe',
      reset: 'Reset',
      errorOverflow: 'Dose exceeds the {c} ml ({n}u) syringe capacity. Use a larger syringe or split into multiple injections.',
      warnTooSmall: 'Draw volume is under 1 unit, so measurement accuracy may be poor. Consider increasing your reconstitution volume.',
      warnPenWholeUnits: 'Pens dial in whole units, but this dose lands on {u} units. Set the pen to the nearest whole number ({r} units), or adjust your dose or BAC water so it lands exactly on a whole unit.',
      warnWholeUnits: 'Drawing {u} units is not accurate: syringes are only marked in whole units. Change your BAC water or dose so the draw lands on a whole number ({r} units is closest).',
      warnWholeSprays: 'This needs {u} sprays, but you can only take whole sprays. Change your saline amount or dose so it lands on a whole number of sprays ({r} is closest).',
      disclaimerTitle: 'Disclaimer:',
      disclaimer: "This calculator is intended for informational and educational purposes only. It does not constitute medical advice or a prescription. Always follow your healthcare provider's instructions and consult a qualified professional before administering any peptide or medication.",
      peptideName: 'Peptide',
      other: 'Other',
      a2hsTitle: 'Use as an app',
      a2hsSub: 'Add this calculator to your home screen. It opens fullscreen like a native app.',
      a2hsIosLabel: 'iPhone / iPad',
      a2hsAndroidLabel: 'Android',
      a2hsIos: 'Open this page in Safari, tap the Share button ' + ICO_SHARE + ', scroll down and choose "Add to Home Screen".',
      a2hsAndroid: 'Open this page in Chrome, tap the menu ' + ICO_MENU + ' in the top-right corner and choose "Add to Home screen" (or "Install app").',
      shareTitle: 'Share this calculator',
      shareAction: 'Share',
      shareCopy: 'Copy link',
      shareWithSettings: 'Include my current settings in the link',
      shareText: 'Peptide Dose Calculator: work out the exact draw for your reconstituted peptide.',
      linkCopied: 'Link copied to clipboard',
      copyFailed: 'Could not copy. Select the link and copy it manually.',
      modeBlend: 'Blend',
      blendStep: 'Blend Components',
      blendAdd: 'Add peptide',
      blendTotal: '{n} mg total',
      blendBreakdown: 'In each {d} {u} dose ({v} units):',
      blendCustomName: 'Peptide name',
      blendAmountLabel: 'Amount',
      blendRemove: 'Remove peptide',
      themeGroup: 'Theme',
      themeLight: 'Light',
      themeSoftDark: 'Dark',
      themeClassic: 'Classic (neon)',
      dismiss: 'Dismiss',
      blendTableTitle: 'Content per units drawn',
      tableYourDose: 'your dose',
      blendTableUnits: 'Units',
      blendTableTotal: 'Total',
      blendAnchorLabel: 'Dose refers to',
      blendAnchorTotal: 'Total blend',
      blendBreakdownAnchor: 'Per dose with {d} {u} {p} ({v} units):',
      plainDraw: 'Fill the syringe up to <strong>{u}</strong>. That is one dose of <strong>{d}</strong>.',
      plainPen: 'Dial the pen to <strong>{u}</strong>. That is one dose of <strong>{d}</strong>.',
      plainReverse: 'Then draw <strong>{u}</strong> each time to get one dose of <strong>{d}</strong>.',
      summary: '<strong>1 unit = {pu}.</strong> At {u} per dose, this vial lasts <strong>{dn}</strong> of {d}.',
      summarySpray: 'At {d} per dose, this bottle lasts <strong>{dn}</strong>.',
      summaryBlend: '<strong>1 unit = {pu} of the blend.</strong> At {u} per dose, this vial lasts <strong>{dn}</strong> of {d}.',
      unitsShort: '{n} units',
      freqTitle: 'How long this lasts: {dn} of {d}, {u} each',
      freqTitleSpray: 'How long this lasts: {dn} of {d}',
      freqHowOften: 'How often',
      freqLasts: 'Lasts',
      freqDaily: 'Every day',
      freqEod: 'Every 2 days',
      freq3w: '3× per week',
      freq2w: '2× per week',
      freq1w: 'Once a week',
      freq5on2off: '5 on / 2 off',
      freq2d: '2× per day',
      freq3d: '3× per day',
      durDays: '{n} days',
      durDay: '1 day',
      durUnderDay: 'under 1 day',
      durWeeks: '{n} weeks',
      durMonths: '{n} months',
      durYears: '{n} years',
      durOver100: 'over 100 years',
      doseOne: '1 dose',
      doseMany: '{n} doses',
      errorDoseOverVial: 'One dose ({d}) is more than the whole vial holds ({v}). Lower the dose or use a larger vial.',
      warnPenMax: 'A pen dials at most {m} units per injection. Split this dose into several injections, or use less BAC water so it needs fewer units.',
      vialAria: 'Vial with {ml} ml of water'
    },
    de: {
      badge: 'Peptid-Rekonstitutions-Tool',
      title: 'Peptid-Dosis-Rechner',
      subtitle: 'Berechne das exakte Aufziehvolumen für dein rekonstituiertes Peptid.',
      peptide: 'Peptid',
      optional: '(optional)',
      selectPeptide: 'Peptid auswählen',
      nasalOnly: 'Nur nasal angewendete Peptide',
      warnNotNasal: '<strong>{p}</strong> wird nicht als Nasenspray angewendet und steht deshalb nicht in dieser Liste. Deine Werte bleiben erhalten: wähle ein nasales Peptid oder prüfe die Werte selbst.',
      step1: 'Gesamte Vialmenge',
      step2: 'Bakteriostatisches Wasser',
      step2spray: 'NaCl (Kochsalzlösung)',
      step2units: 'Ziel-Einheiten',
      step3: 'Gewünschte Dosis',
      modeSyringe: 'Spritze',
      modePen: 'Pen',
      modeSpray: 'Nasenspray',
      penDial: 'Einstellen auf',
      penSub: '≈ {ml} ml pro Dosis',
      penNote: 'Pen-Einheiten entsprechen denen einer U100-Insulinspritze (1 Einheit = 0,01 ml).',
      penReplay: 'Antippen, um das Einstellen zu wiederholen.',
      penDialAria: 'Pen eingestellt auf {n} Einheiten',
      syringeAria: 'Spritze aufgezogen auf {n} Einheiten',
      syringeReplay: 'Antippen, um das Aufziehen zu wiederholen.',
      sprayAria: 'Nasenspray, {n} {w}',
      sprayReplay: 'Antippen, um die Sprühstöße zu wiederholen.',
      blendAria: 'Blend-Vial, {mg} mg in {ml} ml',
      blendReplay: 'Antippen zum Schwenken.',
      step4: 'Spritzentyp',
      step4spray: 'Sprühvolumen',
      sprayTake: 'Nimm',
      spraySingular: 'Sprühstoß',
      sprayPlural: 'Sprühstöße',
      step5: 'Spritzenvolumen',
      solveFor: 'Ich möchte berechnen',
      solveUnits: 'Einheiten',
      solveWater: 'BAC-Wasser',
      solveDescUnits: 'Gib deine BAC-Wassermenge ein und du erhältst die Einheiten pro Dosis.',
      solveDescWater: 'Gib die gewünschten Einheiten ein und du erhältst das BAC-Wasser fürs Vial.',
      enterTargetUnits: 'Einheiten (z.B. 10)',
      bacResult: 'Anmischen mit',
      reverseSub: 'ziehe {u} Einheiten ({ml} ml) pro Dosis auf',
      enterMlPerPump: 'ml pro Sprühstoß',
      enterMlCap: 'ml (z.B. 0,3, 0,5, 1,0)',
      sprayOnDevice: '{n} Sprühstöße à {ml} ml',
      sprayPerDose: '1 Sprühstoß à {ml} ml = <strong>{mg} {u}</strong> deines Peptids',
      warnSprayOverdose: 'Ein Sprühstoß ({s} ml) übersteigt das benötigte Dosisvolumen ({v} ml). Verwende ein Spray mit kleinerem Volumen pro Sprühstoß.',
      units: 'Einheiten',
      enterMg: 'mg eingeben',
      enterIU: 'IE eingeben',
      enterMl: 'ml eingeben',
      enterDose: 'Dosis eingeben',
      enterUnitsPerMl: 'Einheiten/ml (z.B. 40, 100)',
      empty: 'Wähle alle Werte, um deine Dosis zu berechnen',
      legendRecommended: 'Empfohlen für ausgewähltes Peptid',
      drawTo: 'Aufziehen auf',
      onSyringe: 'auf einer {t} · {c} ml ({u}u) Spritze',
      reset: 'Zurücksetzen',
      errorOverflow: 'Dosis überschreitet die {c} ml ({n}u) Spritzenkapazität. Verwende eine größere Spritze oder teile auf mehrere Injektionen auf.',
      warnTooSmall: 'Aufziehvolumen liegt unter 1 Einheit, daher kann die Messgenauigkeit schlecht sein. Erhöhe ggf. das Rekonstitutionsvolumen.',
      warnPenWholeUnits: 'Pens lassen sich nur in ganzen Einheiten einstellen, diese Dosis ergibt aber {u} Einheiten. Stelle den Pen auf die nächste ganze Zahl ({r} Einheiten) ein oder passe Dosis bzw. BAC-Wasser an, damit genau eine ganze Einheit erreicht wird.',
      warnWholeUnits: '{u} Einheiten aufzuziehen ist nicht genau: Spritzen sind nur in ganzen Einheiten markiert. Passe BAC-Wasser oder Dosis an, damit eine ganze Zahl herauskommt ({r} Einheiten wäre am nächsten).',
      warnWholeSprays: 'Das ergibt {u} Sprühstöße, du kannst aber nur ganze Sprühstöße nehmen. Passe die Kochsalzmenge oder Dosis an, damit eine ganze Zahl herauskommt ({r} wäre am nächsten).',
      disclaimerTitle: 'Haftungsausschluss:',
      disclaimer: 'Dieser Rechner dient ausschließlich zu Informations- und Bildungszwecken. Er stellt keine medizinische Beratung oder Verschreibung dar. Befolge stets die Anweisungen deines medizinischen Fachpersonals und konsultiere eine qualifizierte Fachkraft, bevor du ein Peptid oder Medikament verabreichst.',
      peptideName: 'Peptid',
      other: 'Andere',
      a2hsTitle: 'Als App nutzen',
      a2hsSub: 'Füge den Rechner deinem Home-Bildschirm hinzu. Er öffnet sich im Vollbild wie eine native App.',
      a2hsIosLabel: 'iPhone / iPad',
      a2hsAndroidLabel: 'Android',
      a2hsIos: 'Öffne die Seite in Safari, tippe auf den Teilen-Button ' + ICO_SHARE + ', scrolle nach unten und wähle "Zum Home-Bildschirm".',
      a2hsAndroid: 'Öffne die Seite in Chrome, tippe oben rechts auf das Menü ' + ICO_MENU + ' und wähle "Zum Startbildschirm hinzufügen" (bzw. "App installieren").',
      shareTitle: 'Diesen Rechner teilen',
      shareAction: 'Teilen',
      shareCopy: 'Link kopieren',
      shareWithSettings: 'Meine aktuellen Einstellungen im Link mitgeben',
      shareText: 'Peptid-Dosisrechner: berechne die exakte Aufziehmenge für dein rekonstituiertes Peptid.',
      linkCopied: 'Link in Zwischenablage kopiert',
      copyFailed: 'Kopieren nicht möglich. Link markieren und manuell kopieren.',
      modeBlend: 'Blend',
      blendStep: 'Blend-Bestandteile',
      blendAdd: 'Peptid hinzufügen',
      blendTotal: '{n} mg gesamt',
      blendBreakdown: 'In jeder {d}-{u}-Dosis ({v} Einheiten):',
      blendCustomName: 'Peptid-Name',
      blendAmountLabel: 'Menge',
      blendRemove: 'Peptid entfernen',
      themeGroup: 'Design',
      themeLight: 'Hell',
      themeSoftDark: 'Dunkel',
      themeClassic: 'Klassisch (Neon)',
      dismiss: 'Ausblenden',
      blendTableTitle: 'Inhalt pro gezogene Einheiten',
      tableYourDose: 'deine Dosis',
      blendTableUnits: 'Einheiten',
      blendTableTotal: 'Gesamt',
      blendAnchorLabel: 'Dosis bezieht sich auf',
      blendAnchorTotal: 'Gesamt-Blend',
      blendBreakdownAnchor: 'Pro Dosis mit {d} {u} {p} ({v} Einheiten):',
      plainDraw: 'Ziehe die Spritze bis <strong>{u}</strong> auf. Das ist eine Dosis von <strong>{d}</strong>.',
      plainPen: 'Stelle den Pen auf <strong>{u}</strong> ein. Das ist eine Dosis von <strong>{d}</strong>.',
      plainReverse: 'Ziehe dann jedes Mal <strong>{u}</strong> auf, um eine Dosis von <strong>{d}</strong> zu erhalten.',
      summary: '<strong>1 Einheit = {pu}.</strong> Bei {u} pro Dosis reicht dieses Vial für <strong>{dn}</strong> à {d}.',
      summarySpray: 'Bei {d} pro Dosis reicht diese Flasche für <strong>{dn}</strong>.',
      summaryBlend: '<strong>1 Einheit = {pu} der Mischung.</strong> Bei {u} pro Dosis reicht dieses Vial für <strong>{dn}</strong> à {d}.',
      unitsShort: '{n} Einheiten',
      freqTitle: 'Wie lange das reicht: {dn} à {d}, je {u}',
      freqTitleSpray: 'Wie lange das reicht: {dn} à {d}',
      freqHowOften: 'Wie oft',
      freqLasts: 'Reicht',
      freqDaily: 'Jeden Tag',
      freqEod: 'Alle 2 Tage',
      freq3w: '3× pro Woche',
      freq2w: '2× pro Woche',
      freq1w: '1× pro Woche',
      freq5on2off: '5 on / 2 off',
      freq2d: '2× pro Tag',
      freq3d: '3× pro Tag',
      durDays: '{n} Tage',
      durDay: '1 Tag',
      durUnderDay: 'unter 1 Tag',
      durWeeks: '{n} Wochen',
      durMonths: '{n} Monate',
      durYears: '{n} Jahre',
      durOver100: 'über 100 Jahre',
      doseOne: '1 Dosis',
      doseMany: '{n} Dosen',
      errorDoseOverVial: 'Eine Dosis ({d}) ist mehr, als das ganze Vial enthält ({v}). Verringere die Dosis oder nimm ein größeres Vial.',
      warnPenMax: 'Ein Pen lässt sich auf höchstens {m} Einheiten pro Injektion einstellen. Teile die Dosis auf mehrere Injektionen auf oder nimm weniger BAC-Wasser, damit sie weniger Einheiten braucht.',
      vialAria: 'Vial mit {ml} ml Wasser'
    }
  };

  var lang = 'de';
  var theme = 'light';
  function t(key, vars) {
    vars = vars || {};
    var s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    Object.keys(vars).forEach(function(k) {
      s = s.replace('{' + k + '}', vars[k]);
    });
    return s;
  }

  function applyTranslations() {
    document.documentElement.lang = lang;
    var i18nEls = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < i18nEls.length; i++) {
      var key = i18nEls[i].getAttribute('data-i18n');
      i18nEls[i].textContent = t(key);
    }
    // Opt-in HTML: only for our own strings that embed an inline glyph.
    var htmlEls = document.querySelectorAll('[data-i18n-html]');
    for (var h = 0; h < htmlEls.length; h++) {
      htmlEls[h].innerHTML = t(htmlEls[h].getAttribute('data-i18n-html'));
    }
    var phEls = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < phEls.length; j++) {
      var phKey = phEls[j].getAttribute('data-i18n-placeholder');
      phEls[j].placeholder = t(phKey);
    }
    // Icon-only buttons: the accessible name and the hover tooltip
    var ariaEls = document.querySelectorAll('[data-i18n-aria]');
    for (var a = 0; a < ariaEls.length; a++) {
      var label = t(ariaEls[a].getAttribute('data-i18n-aria'));
      ariaEls[a].setAttribute('aria-label', label);
      ariaEls[a].title = label;
    }
  }

  // ---------- Data ----------
  var VIAL_PRESETS = [10, 15, 20, 30, 50];
  var VIAL_PRESETS_IU = [12, 16, 24, 36];
  var WATER_PRESETS = [1.0, 1.5, 2.0, 2.5, 3.0];
  var SPRAY_WATER_PRESETS = [2.0, 3.0, 4.0, 5.0];
  var DOSE_PRESETS_MCG = [100, 200, 250, 500];
  var DOSE_PRESETS_MG = [0.5, 1, 2, 2.5, 5];
  var DOSE_PRESETS_IU = [1, 2, 3, 4];
  var SYRINGE_PRESETS = [40, 100];
  var CAPACITY_PRESETS = [0.3, 0.5, 1.0];
  var SPRAY_PRESETS = [0.1, 0.12, 0.14];
  var TARGET_UNIT_PRESETS = [5, 10, 15, 20, 25, 50];

  // ---------- State ----------
  // a blend row starts at 10 mg, the most common vial size, instead of empty
  var BLEND_DEFAULT_MG = 10;
  // the syringe step starts on the most common insulin syringe: U100, 1 ml (100u)
  var SYRINGE_DEFAULT = 100, CAPACITY_DEFAULT = 1.0;
  var STORAGE_KEY = 'peptide-calc-v6';
  var state = {
    peptide: '',
    vial: null,
    water: null,
    dose: null,
    doseUnit: 'mg',
    syringe: SYRINGE_DEFAULT,
    syringeType: 100,
    capacity: CAPACITY_DEFAULT,
    mode: 'syringe',
    solveFor: 'units',
    targetUnits: null,
    sprayVolume: null,
    blend: [{ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }, { name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }],
    blendAnchor: null,
    lang: 'de',
    theme: 'light',
    autoApplied: false
  };

  // Pristine copy of the defaults above, taken before any saved state is
  // merged in — a settings link resets to this so it reproduces the sender's
  // setup exactly instead of inheriting the recipient's leftovers.
  var STATE_DEFAULTS = JSON.parse(JSON.stringify(state));

  // Set once the share block is wired up; renderAll() keeps the link in sync
  var refreshShareLink = null;
  // a peptide the nose spray tab had to drop (not used intranasally); shown
  // as a notice until another peptide is chosen or the tab changes
  var notNasal = '';

  // Colors for blend components (vial bands + breakdown dots share these by row index)
  var BLEND_COLORS = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#f472b6', '#60a5fa', '#f87171', '#c084fc'];


  // ---------- Theme ----------
  // Three themes. 'light' and 'soft-dark' share the soft-UI skin; 'dark' is the
  // classic neon design. These are also the values a saved session stores, so
  // anyone who picked dark before keeps the design they chose.
  var THEMES = ['light', 'soft-dark', 'dark'];
  var THEME_COLOR = { 'light': '#e0e5ec', 'soft-dark': '#282c34', 'dark': '#000000' };
  function isSoft() { return theme !== 'dark'; }

  function applyTheme() {
    var html = document.documentElement;
    html.setAttribute('data-theme', theme);
    if (isSoft()) html.setAttribute('data-skin', 'soft');
    else html.removeAttribute('data-skin');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[theme]);
    var btns = document.querySelectorAll('.theme-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-theme-opt') === theme);
    }
    syncPressed();
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        Object.keys(saved).forEach(function(k) { state[k] = saved[k]; });
      }
    } catch (e) {}
    lang = state.lang || 'de';
    theme = THEMES.indexOf(state.theme) > -1 ? state.theme : 'light';
    // Saved states from before the preselection have an empty syringe step
    if (state.syringe == null) state.syringe = SYRINGE_DEFAULT;
    if (state.capacity == null) state.capacity = CAPACITY_DEFAULT;
    // Older saved states have no blend array — seed two empty rows.
    if (!Array.isArray(state.blend) || state.blend.length === 0) {
      state.blend = [{ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }, { name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }];
    } else {
      // Migrate rows saved by the first blend version ({name, mg})
      state.blend.forEach(function(r) {
        if (r.amount == null && r.mg != null) r.amount = r.mg;
        if (!r.unit) r.unit = 'mg';
      });
    }
  }
  function saveState() {
    state.lang = lang;
    state.theme = theme;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- Shareable settings in the URL ----------
  // Short keys keep the link readable. Everything is optional: a link with no
  // params (or with only some of them) simply falls back to the saved state.
  var URL_KEYS = {
    m: 'mode', s: 'solveFor', p: 'peptide', v: 'vial', w: 'water', d: 'dose',
    du: 'doseUnit', sy: 'syringe', st: 'syringeType', c: 'capacity',
    sv: 'sprayVolume', tu: 'targetUnits', ba: 'blendAnchor', l: 'lang'
  };
  var NUMERIC_KEYS = { vial: 1, water: 1, dose: 1, syringe: 1, syringeType: 1, capacity: 1, sprayVolume: 1, targetUnits: 1 };
  var ENUMS = {
    mode: ['syringe', 'pen', 'spray', 'blend'],
    solveFor: ['units', 'water'],
    doseUnit: ['mg', 'mcg', 'iu'],
    lang: ['en', 'de']
  };

  function stateToQuery() {
    var parts = [];
    Object.keys(URL_KEYS).forEach(function(k) {
      var val = state[URL_KEYS[k]];
      if (val == null || val === '') return;
      parts.push(k + '=' + encodeURIComponent(val));
    });
    // Blend rows: name~amount~unit, rows separated by "!"
    if (state.mode === 'blend') {
      var rows = state.blend.filter(function(r) { return r.name || (r.amount != null && r.amount !== BLEND_DEFAULT_MG); });
      if (rows.length) {
        parts.push('b=' + encodeURIComponent(rows.map(function(r) {
          return [r.name || '', r.amount == null ? '' : r.amount, r.unit || 'mg'].join('~');
        }).join('!')));
      }
    }
    return parts.join('&');
  }

  // Read settings out of the current URL. Everything is validated: the link is
  // untrusted input, so an unknown peptide, a bad enum or a non-number is
  // dropped rather than written into state.
  function applyQueryToState() {
    var raw = location.search.replace(/^\?/, '');
    if (!raw && location.hash.indexOf('=') > -1) raw = location.hash.replace(/^#/, '');
    if (!raw) return false;

    var params;
    try { params = new URLSearchParams(raw); } catch (e) { return false; }

    // Does this URL actually carry settings? (?fresh=1 and friends must not count)
    var carries = Object.keys(URL_KEYS).some(function(k) { return params.has(k); }) || params.has('b');
    if (!carries) return false;

    // Start from the defaults so a field the sender left unset — an unset blend
    // anchor, say — cannot be filled in from whatever the recipient had saved.
    // Language and theme are the reader's own display preferences, not part of
    // the sender's calculation — a shared link must not reset either.
    var keepLang = state.lang, keepTheme = state.theme;
    // kept so a link that turns out to carry nothing valid changes nothing
    var before = JSON.stringify(state);
    Object.keys(STATE_DEFAULTS).forEach(function(k) {
      state[k] = JSON.parse(JSON.stringify(STATE_DEFAULTS[k]));
    });
    state.lang = keepLang;
    state.theme = keepTheme;

    var applied = false;

    Object.keys(URL_KEYS).forEach(function(k) {
      if (!params.has(k)) return;
      var field = URL_KEYS[k];
      var val = params.get(k);

      if (ENUMS[field]) {
        if (ENUMS[field].indexOf(val) === -1) return;
      } else if (NUMERIC_KEYS[field]) {
        var n = parseFloat(val);
        if (!isFinite(n) || n <= 0) return;
        val = n;
      } else if (field === 'peptide') {
        // Only names we actually ship — never echo an arbitrary string back out
        if (!PEPTIDE_DEFAULTS[val]) return;
      } else if (field === 'blendAnchor') {
        val = String(val).slice(0, 40);
      }
      state[field] = val;
      applied = true;
    });

    if (params.has('b')) {
      var rows = params.get('b').split('!').slice(0, 8).map(function(chunk) {
        var bits = chunk.split('~');
        var amt = parseFloat(bits[1]);
        return {
          name: String(bits[0] || '').slice(0, 40),
          amount: isFinite(amt) && amt > 0 ? amt : null,
          unit: ['mcg', 'mg', 'g'].indexOf(bits[2]) > -1 ? bits[2] : 'mg'
        };
      });
      if (rows.length) {
        while (rows.length < 2) rows.push({ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' });
        state.blend = rows;
        applied = true;
      }
    }

    if (!applied) {
      var saved = JSON.parse(before);
      Object.keys(saved).forEach(function(k) { state[k] = saved[k]; });
      return false;
    }

    lang = state.lang || lang;
    // A shared link should not stay in the address bar once it is applied:
    // the settings now live in localStorage like any other session.
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    return true;
  }

  function getRecommended() {
    return state.peptide && PEPTIDE_DEFAULTS[state.peptide] ? PEPTIDE_DEFAULTS[state.peptide] : null;
  }
  function isRecommendedVial(v) { var r = getRecommended(); return r && r.vial === v; }
  function isRecommendedWater(v) {
    var r = getRecommended();
    if (!r) return false;
    return (state.mode === 'spray' && r.sprayWater ? r.sprayWater : r.water) === v;
  }
  function isRecommendedDose(v) {
    var r = getRecommended();
    if (!r) return false;
    if (r.doseUnit === state.doseUnit) return r.dose === v;
    if (r.doseUnit === 'iu' || state.doseUnit === 'iu') return false;
    var converted = r.doseUnit === 'mg' && state.doseUnit === 'mcg' ? r.dose * 1000
                  : r.doseUnit === 'mcg' && state.doseUnit === 'mg' ? r.dose / 1000
                  : r.dose;
    return Math.abs(converted - v) < 1e-9;
  }
  function isRecommendedSyringe(v) { var r = getRecommended(); return r && r.syringe === v; }
  function isRecommendedCapacity(v) { var r = getRecommended(); return r && (r.capacity || 1.0) === v; }

  // Nose sprays default to mcg dosing and a saline volume in the 2–5 ml range.
  function isNasal(name) {
    return !!(PEPTIDE_DEFAULTS[name] && PEPTIDE_DEFAULTS[name].nasal);
  }

  function enforceSprayDefaults() {
    if (state.mode !== 'spray') return;
    // A peptide that isn't used nasally drops its name, not the numbers —
    // the calculation keeps working, it just no longer claims that peptide.
    if (state.peptide && !isNasal(state.peptide)) {
      // said out loud in the result instead of the name just vanishing
      notNasal = state.peptide;
      state.peptide = '';
      state.autoApplied = false;
    }
    if (state.doseUnit !== 'mcg') {
      if (state.doseUnit === 'mg' && state.dose != null) {
        state.dose = state.dose * 1000;
      } else if (state.doseUnit === 'iu') {
        state.dose = null; // IU can't convert to mcg
      }
      state.doseUnit = 'mcg';
      var dc = document.getElementById('dose-custom');
      var di = document.getElementById('dose-input');
      if (dc) dc.style.display = 'none';
      if (di) di.value = '';
    }
    if (state.water == null || state.water < 2) state.water = 2.0;
  }

  // Blends dial on a U100 syringe in mg/mcg — IU doesn't apply.
  function enforceBlendDefaults() {
    if (state.mode !== 'blend') return;
    if (state.doseUnit === 'iu') {
      state.doseUnit = 'mg';
      state.dose = null;
      var dcB = document.getElementById('dose-custom');
      var diB = document.getElementById('dose-input');
      if (dcB) dcB.style.display = 'none';
      if (diB) diB.value = '';
    }
    if (!Array.isArray(state.blend) || state.blend.length === 0) {
      state.blend = [{ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }, { name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }];
    }
  }

  // A row's amount converted to mg (rows carry their own unit: mcg / mg / g)
  function blendRowMg(row) {
    if (row.amount == null || row.amount <= 0) return 0;
    return row.unit === 'g' ? row.amount * 1000 : row.unit === 'mcg' ? row.amount / 1000 : row.amount;
  }

  // Valid blend rows (name + amount), keeping each row's color by its original position.
  function getBlendComponents() {
    var comps = [];
    (state.blend || []).forEach(function(row, idx) {
      var name = (row.name || '').trim();
      var mg = blendRowMg(row);
      if (name && mg > 0) {
        comps.push({ name: name, mg: mg, color: BLEND_COLORS[idx % BLEND_COLORS.length] });
      }
    });
    return comps;
  }

  // "0.5 mg Semaglutide" / "500 mcg BPC-157" / "1 mg" — the dose in the user's own terms
  // What the whole vial holds, for messages: the blend total (or the anchor
  // peptide's amount when the dose refers to one peptide), else the vial amount
  function vialLabelText(result) {
    if (result && result.blend) {
      var mg = result.totalMg;
      (result.components || []).forEach(function(c) { if (result.anchor && c.name === result.anchor) mg = c.mg; });
      return formatBlendAmount(mg);
    }
    return formatNum(state.vial) + ' ' + (state.doseUnit === 'iu' ? 'IU' : 'mg');
  }

  function doseLabelText(result) {
    var u = state.doseUnit === 'iu' ? 'IU' : state.doseUnit;
    var s = formatNum(state.dose) + ' ' + u;
    if (result && result.blend) {
      if (result.anchor) s += ' ' + escapeHtml(result.anchor);
    } else if (state.peptide) {
      s += ' ' + escapeHtml(state.peptide);
    }
    return s;
  }

  // "20 units" / "20 Einheiten"
  function unitsLabelText(n) {
    return t('unitsShort', { n: formatNum(n, 2) });
  }

  // What a single syringe unit holds (1 unit = 1/syringeType ml)
  function perUnitText(concentration, syringeType) {
    var perUnit = concentration / (syringeType || 100);
    if (state.doseUnit === 'iu') return formatNum(perUnit, 3) + ' IU';
    return formatBlendAmount(perUnit);
  }

  // Reference table: what N drawn units contain. Handles single peptides and blends.
  function unitsTableHtml(result, unitsToDraw) {
    var syringeType = result.syringeType || state.syringeType || 100;
    var maxUnits = result.maxUnits || 100;
    var rows = [5, 10, 15, 20, 25, 30, 40, 50]
      .filter(function(u) { return u <= maxUnits + 0.001; })
      .map(function(u) { return { u: u, actual: false }; });
    if (rows.length === 0) return '';

    // Integrate the actually calculated draw as its own row (sorted in place)
    // rather than highlighting a preset that is merely close to it.
    if (isFinite(unitsToDraw) && unitsToDraw > 0 && unitsToDraw <= maxUnits + 0.001) {
      var matched = null;
      for (var mi = 0; mi < rows.length; mi++) {
        if (Math.abs(rows[mi].u - unitsToDraw) < 0.05) { matched = rows[mi]; break; }
      }
      if (matched) {
        matched.actual = true;
      } else {
        rows.push({ u: unitsToDraw, actual: true });
        rows.sort(function(a, b) { return a.u - b.u; });
      }
    }
    var isIU = state.doseUnit === 'iu';
    var amountText = function(x) { return isIU ? formatNum(x, 3) + ' IU' : formatBlendAmount(x); };
    // Single-peptide modes behave like a one-component blend
    var comps = result.blend
      ? result.components
      : [{ name: state.peptide || t('peptideName'), mg: 1, color: '#22d3ee' }];
    var total = result.blend ? result.totalMg : 1;
    var multi = comps.length > 1;

    var html = '<div class="blend-breakdown blend-table-wrap">' +
      '<div class="bb-title">' + t('blendTableTitle') + '</div>' +
      '<div class="blend-table-scroll"><table class="blend-table"><thead><tr>' +
      '<th>' + t('blendTableUnits') + '</th>';
    comps.forEach(function(c) {
      html += '<th>' + (result.blend ? '<span class="bb-dot" style="background:' + c.color + '"></span>' : '') +
        escapeHtml(c.name) + '</th>';
    });
    html += (multi ? '<th>' + t('blendTableTotal') + '</th>' : '') + '</tr></thead><tbody>';
    rows.forEach(function(row) {
      var totalAtU = result.concentration * (row.u / syringeType);
      html += '<tr' + (row.actual ? ' class="near"' : '') + '><td>' + formatNum(row.u, 2) + 'u' +
        (row.actual ? ' <span class="tbl-tag">' + t('tableYourDose') + '</span>' : '') + '</td>';
      comps.forEach(function(c) {
        html += '<td>' + amountText(totalAtU * c.mg / total) + '</td>';
      });
      html += (multi ? '<td>' + amountText(totalAtU) + '</td>' : '') + '</tr>';
    });
    return html + '</tbody></table></div></div>';
  }

  // "35 days" / "5 weeks" / "2.1 months" — whichever reads best
  // The headline number: a draw too small to read off any scale shows as
  // "< 0.01" instead of a row of zeros that would not fit
  function bigUnits(u) {
    return u > 0 && u < 0.01 ? '&lt; 0.01' : formatNum(u, 2);
  }

  // "1 dose" / "5 doses"
  function dosesText(n) {
    return n === 1 ? t('doseOne') : t('doseMany', { n: formatNum(n, 0) });
  }

  function durationText(days) {
    if (days >= 36525) return t('durOver100');
    if (days >= 730) return t('durYears', { n: formatNum(days / 365.25, 1) });
    if (days >= 60) return t('durMonths', { n: formatNum(days / 30.44, 1) });
    if (days >= 28) return t('durWeeks', { n: formatNum(days / 7, 1) });
    // several sprays a day can use up a small bottle within a day or two
    if (days < 1) return t('durUnderDay');
    if (Math.round(days) === 1) return t('durDay');
    return t('durDays', { n: formatNum(days, 0) });
  }

  // Small table: how long the vial/bottle lasts at common dosing frequencies.
  // The title states which dose the durations refer to.
  function frequencyTableHtml(totalDoses, result, isSpray, unitsToDraw) {
    var doses = Math.floor(totalDoses);
    if (!isFinite(doses) || doses < 1) return '';
    var titleText = isSpray
      ? t('freqTitleSpray', { dn: dosesText(doses), d: doseLabelText(result) })
      : t('freqTitle', { dn: dosesText(doses), d: doseLabelText(result), u: unitsLabelText(unitsToDraw) });
    // Ordered by increasing frequency (least often first). A nose spray is
    // taken daily, sometimes several times a day, never weekly; its 5 on /
    // 2 off schedule comes last as the variation on the daily ones.
    var freqs = isSpray ? [
      { key: 'freqDaily', perWeek: 7 },
      { key: 'freq2d', perWeek: 14 },
      { key: 'freq3d', perWeek: 21 },
      { key: 'freq5on2off', perWeek: 5 }
    ] : [
      { key: 'freq1w', perWeek: 1 },
      { key: 'freq2w', perWeek: 2 },
      { key: 'freq3w', perWeek: 3 },
      { key: 'freqEod', perWeek: 3.5 },
      { key: 'freq5on2off', perWeek: 5 },
      { key: 'freqDaily', perWeek: 7 }
    ];
    var html = '<div class="blend-breakdown freq-table-wrap">' +
      '<div class="bb-title">' + titleText + '</div>' +
      '<table class="blend-table freq-table"><thead><tr>' +
      '<th>' + t('freqHowOften') + '</th><th>' + t('freqLasts') + '</th>' +
      '</tr></thead><tbody>';
    freqs.forEach(function(f) {
      html += '<tr><td>' + t(f.key) + '</td><td>' + durationText(doses * (7 / f.perWeek)) + '</td></tr>';
    });
    return html + '</tbody></table></div>';
  }

  // Pick the friendliest unit for an mg amount (g / mg / mcg)
  function formatBlendAmount(mg) {
    if (mg >= 1000) return formatNum(mg / 1000, 2) + ' g';
    if (mg >= 1) return formatNum(mg, 2) + ' mg';
    return formatNum(mg * 1000, 1) + ' mcg';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  // Selection is drawn with the .active class alone, which a screen reader
  // cannot see. Mirror it onto aria-pressed for every toggle-style button.
  // Written only on change, so the per-keystroke pass costs next to nothing.
  function syncPressed() {
    var btns = document.querySelectorAll('button.pill, button.mode-btn, button.unit-toggle-btn, button.lang-btn, button.theme-btn');
    for (var i = 0; i < btns.length; i++) {
      var v = btns[i].classList.contains('active') ? 'true' : 'false';
      if (btns[i].getAttribute('aria-pressed') !== v) btns[i].setAttribute('aria-pressed', v);
    }
  }

  // ---------- Pill builders ----------
  function buildPills(containerId, presets, formatter, currentVal, onClick, isRecommended, includeOther) {
    if (includeOther === undefined) includeOther = true;
    var c = document.getElementById(containerId);
    if (!c) return;
    c.innerHTML = '';
    presets.forEach(function(v) {
      var b = document.createElement('button');
      var recommended = isRecommended ? isRecommended(v) : false;
      var cls = 'pill';
      if (currentVal === v) cls += ' active';
      if (recommended) cls += ' recommended';
      b.className = cls;
      b.type = 'button';
      b.textContent = formatter(v);
      if (recommended) b.title = lang === 'de' ? 'Empfohlen' : 'Recommended';
      b.addEventListener('click', function() { onClick(v); });
      c.appendChild(b);
    });
    if (includeOther) {
      var isCustom = currentVal !== null && currentVal !== undefined && presets.indexOf(currentVal) === -1;
      var ob = document.createElement('button');
      ob.className = 'pill' + (isCustom ? ' active' : '');
      ob.type = 'button';
      ob.textContent = t('other');
      ob.addEventListener('click', function() { onClick('custom'); });
      c.appendChild(ob);
      placeOther(c, ob);
    }
  }

  // Each "Other" field is kept compact but as wide as its hint text needs (e.g.
  // "Units/ml (e.g. 40, 100)"), so the hint is never cut off by the unit beside it.
  var measureCtx = null;
  function textWidth(text, el) {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    var cs = getComputedStyle(el);
    measureCtx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    return measureCtx.measureText(text || '').width;
  }
  function sizeOtherFields() {
    var rows = document.querySelectorAll('.other-row .custom-row');
    for (var i = 0; i < rows.length; i++) {
      var input = rows[i].querySelector('input');
      if (!input) continue;
      var suffix = rows[i].querySelector('.unit-suffix');
      var cs = getComputedStyle(input);
      var w = textWidth(input.placeholder, input) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4 +
        (suffix ? textWidth(suffix.textContent, suffix) + 10 : 0);
      rows[i].style.flexBasis = Math.max(132, Math.ceil(w)) + 'px';
    }
  }

  // Segmented switches (the mode tabs and every unit switch) get one raised
  // thumb that slides to the chosen option, like an iOS segmented control,
  // instead of the highlight jumping. Groups rebuilt on render start with the
  // thumb already in place; only a change within a kept group slides.
  function syncSegThumbs() {
    var groups = document.querySelectorAll('.mode-toggle, .unit-toggle-group');
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (!g.offsetParent) continue;
      var active = g.querySelector(':scope > button.active');
      var thumb = g.querySelector(':scope > .seg-thumb');
      if (!active) { if (thumb) thumb.style.opacity = '0'; continue; }
      var fresh = !thumb;
      if (fresh) {
        thumb = document.createElement('span');
        thumb.className = 'seg-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        g.insertBefore(thumb, g.firstChild);
        g.classList.add('has-thumb');
      }
      var place = 'translate(' + active.offsetLeft + 'px, ' + active.offsetTop + 'px)';
      if (fresh || thumb.style.opacity === '0') {
        thumb.style.transition = 'none';
        thumb.style.transform = place;
        thumb.style.width = active.offsetWidth + 'px';
        thumb.style.height = active.offsetHeight + 'px';
        thumb.style.opacity = '1';
        void thumb.offsetWidth;
        thumb.style.transition = '';
      } else {
        thumb.style.transform = place;
        thumb.style.width = active.offsetWidth + 'px';
        thumb.style.height = active.offsetHeight + 'px';
      }
    }
  }
  window.addEventListener('resize', function() {
    var t = document.querySelectorAll('.seg-thumb');
    for (var i = 0; i < t.length; i++) t[i].style.opacity = '0';
    syncSegThumbs();
  });

  // Experimental: "Other" gets a row of its own under the pills, and its entry
  // field (the group's "-custom" row) opens right beside it instead of on a
  // line of its own. The row is made once per group and kept across rebuilds.
  function placeOther(pills, other) {
    var custom = document.getElementById(pills.id.replace(/-pills$/, '-custom'));
    if (!custom) return;
    var row = custom.parentNode;
    if (!row.classList.contains('other-row')) {
      row = document.createElement('div');
      row.className = 'other-row';
      custom.parentNode.insertBefore(row, custom);
      row.appendChild(custom);
    }
    var old = row.querySelector('.pill');
    if (old) row.removeChild(old);
    row.insertBefore(other, custom);
  }

  function renderVialPills() {
    var isIU = state.doseUnit === 'iu';
    var presets = isIU ? VIAL_PRESETS_IU : VIAL_PRESETS;
    var unit = isIU ? 'IU' : 'mg';
    buildPills('vial-pills', presets, function(v) { return v + unit; }, state.vial, function(v) {
      if (v === 'custom') {
        document.getElementById('vial-custom').style.display = 'flex';
        document.getElementById('vial-input').focus();
      } else {
        state.vial = v;
        document.getElementById('vial-custom').style.display = 'none';
        document.getElementById('vial-input').value = '';
        update();
      }
    }, isRecommendedVial);
    var vialSuffix = document.getElementById('vial-unit-suffix');
    if (vialSuffix) vialSuffix.textContent = unit;
    var vialInput = document.getElementById('vial-input');
    if (vialInput) vialInput.placeholder = isIU ? t('enterIU') : t('enterMg');
    // Update vial unit toggle active state
    var vialUnitBtns = document.querySelectorAll('[data-vial-unit]');
    for (var vi = 0; vi < vialUnitBtns.length; vi++) {
      var btnUnit = vialUnitBtns[vi].getAttribute('data-vial-unit');
      var isActive = isIU ? btnUnit === 'iu' : btnUnit === 'mg';
      if (isActive) {
        vialUnitBtns[vi].classList.add('active');
      } else {
        vialUnitBtns[vi].classList.remove('active');
      }
    }
  }

  function renderWaterPills() {
    // Nose sprays use a larger saline range (2–5 ml) than injections.
    var waterPresets = state.mode === 'spray' ? SPRAY_WATER_PRESETS : WATER_PRESETS;
    buildPills('water-pills', waterPresets, function(v) { return v.toFixed(1) + 'ml'; }, state.water, function(v) {
      if (v === 'custom') {
        document.getElementById('water-custom').style.display = 'flex';
        document.getElementById('water-input').focus();
      } else {
        state.water = v;
        document.getElementById('water-custom').style.display = 'none';
        document.getElementById('water-input').value = '';
        update();
      }
    }, isRecommendedWater);
  }

  function renderTargetUnitsPills() {
    buildPills('targetunits-pills', TARGET_UNIT_PRESETS, function(v) { return v + 'u'; }, state.targetUnits, function(v) {
      if (v === 'custom') {
        document.getElementById('targetunits-custom').style.display = 'flex';
        document.getElementById('targetunits-input').focus();
      } else {
        state.targetUnits = v;
        document.getElementById('targetunits-custom').style.display = 'none';
        document.getElementById('targetunits-input').value = '';
        update();
      }
    }, null, true);
  }

  function renderStep2() {
    var isSpray = state.mode === 'spray';
    var noSolve = isSpray || state.mode === 'blend'; // spray & blend only solve forward
    var solveWater = !noSolve && state.solveFor === 'water';
    document.getElementById('solve-row').style.display = noSolve ? 'none' : 'flex';
    document.getElementById('step2-water').style.display = solveWater ? 'none' : 'block';
    document.getElementById('step2-units').style.display = solveWater ? 'block' : 'none';
    if (solveWater) { renderTargetUnitsPills(); } else { renderWaterPills(); }
    document.getElementById('step2-icon-water').style.display = solveWater ? 'none' : '';
    document.getElementById('step2-icon-units').style.display = solveWater ? '' : 'none';
    var sb = document.querySelectorAll('[data-solve]');
    for (var i = 0; i < sb.length; i++) {
      sb[i].classList.toggle('active', sb[i].getAttribute('data-solve') === state.solveFor);
    }
    var desc = document.getElementById('solve-desc');
    if (desc) {
      var descText = t(state.solveFor === 'water' ? 'solveDescWater' : 'solveDescUnits');
      if (state.mode === 'pen') descText += ' ' + t('penNote');
      desc.textContent = descText;
    }
  }

  function renderDosePills() {
    var presets = state.doseUnit === 'mcg' ? DOSE_PRESETS_MCG : state.doseUnit === 'iu' ? DOSE_PRESETS_IU : DOSE_PRESETS_MG;
    var unit = state.doseUnit === 'iu' ? 'IU' : state.doseUnit;
    buildPills('dose-pills', presets, function(v) { return v + unit; }, state.dose, function(v) {
      if (v === 'custom') {
        document.getElementById('dose-custom').style.display = 'flex';
        document.getElementById('dose-input').focus();
      } else {
        state.dose = v;
        document.getElementById('dose-custom').style.display = 'none';
        document.getElementById('dose-input').value = '';
        update();
      }
    }, isRecommendedDose);
    document.getElementById('dose-unit-suffix').textContent = unit;
    var unitBtns = document.querySelectorAll('[data-unit]');
    for (var i = 0; i < unitBtns.length; i++) {
      if (unitBtns[i].getAttribute('data-unit') === state.doseUnit) {
        unitBtns[i].classList.add('active');
      } else {
        unitBtns[i].classList.remove('active');
      }
    }
  }

  function renderSyringePills() {
    buildPills('syringe-pills', SYRINGE_PRESETS, function(v) { return 'U' + v; }, state.syringe, function(v) {
      if (v === 'custom') {
        document.getElementById('syringe-custom').style.display = 'flex';
        document.getElementById('syringe-input').focus();
      } else {
        state.syringe = v;
        state.syringeType = v;
        document.getElementById('syringe-custom').style.display = 'none';
        document.getElementById('syringe-input').value = '';
        update();
      }
    }, isRecommendedSyringe, true);
  }

  function renderSprayPills() {
    buildPills('spray-pills', SPRAY_PRESETS, function(v) { return v + 'ml'; }, state.sprayVolume, function(v) {
      if (v === 'custom') {
        document.getElementById('spray-custom').style.display = 'flex';
        document.getElementById('spray-input').focus();
      } else {
        state.sprayVolume = v;
        document.getElementById('spray-custom').style.display = 'none';
        document.getElementById('spray-input').value = '';
        update();
      }
    }, null, true);
  }

  function renderCapacityPills() {
    var st = state.syringeType || 100;
    buildPills('capacity-pills', CAPACITY_PRESETS, function(v) {
      return v.toFixed(1) + 'ml · ' + Math.round(v * st) + 'u';
    }, state.capacity, function(v) {
      if (v === 'custom') {
        document.getElementById('capacity-custom').style.display = 'flex';
        document.getElementById('capacity-input').focus();
      } else {
        state.capacity = v;
        document.getElementById('capacity-custom').style.display = 'none';
        document.getElementById('capacity-input').value = '';
        update();
      }
    }, isRecommendedCapacity, true);
  }

  function renderStep4() {
    var isSpray = state.mode === 'spray';
    var isSyringe = state.mode === 'syringe';
    var isBlend = state.mode === 'blend';
    // BAC-water (reverse) and Pen modes don't use syringe type & volume (assume U100)
    var reverse = !isSpray && !isBlend && state.solveFor === 'water';
    var showSyringeSteps = isSyringe && !reverse;
    // Blend mode swaps the peptide select + vial step for the blend builder
    document.getElementById('blend-row').style.display = isBlend ? '' : 'none';
    document.getElementById('peptide-row').style.display = isBlend ? 'none' : '';
    document.getElementById('step-1').style.display = isBlend ? 'none' : '';
    var iuBtn = document.querySelector('[data-unit="iu"]');
    if (iuBtn) iuBtn.style.display = isBlend ? 'none' : '';
    document.getElementById('step-4').style.display = (isSpray || showSyringeSteps) ? '' : 'none';
    document.getElementById('step-5').style.display = showSyringeSteps ? '' : 'none';
    document.getElementById('step4-syringe').style.display = showSyringeSteps ? 'block' : 'none';
    document.getElementById('step4-spray').style.display = isSpray ? 'block' : 'none';
    document.getElementById('step4-icon-syringe').style.display = showSyringeSteps ? '' : 'none';
    document.getElementById('step4-icon-spray').style.display = isSpray ? '' : 'none';
    if (showSyringeSteps) {
      renderSyringePills();
      renderCapacityPills();
    } else if (isSpray) {
      renderSprayPills();
    }
    // Update mode toggle
    var modeBtns = document.querySelectorAll('[data-mode]');
    for (var m = 0; m < modeBtns.length; m++) {
      if (modeBtns[m].getAttribute('data-mode') === state.mode) {
        modeBtns[m].classList.add('active');
      } else {
        modeBtns[m].classList.remove('active');
      }
    }
  }

  // Datalist feeding autocomplete suggestions for the free-text peptide inputs
  function ensureBlendDatalist() {
    var dl = document.getElementById('peptide-datalist');
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = 'peptide-datalist';
      document.body.appendChild(dl);
    }
    dl.innerHTML = '';
    Object.keys(PEPTIDE_DEFAULTS).sort().forEach(function(p) {
      var o = document.createElement('option');
      o.value = p;
      dl.appendChild(o);
    });
  }

  // Blend builder rows: color dot + free-text peptide name (with suggestions)
  // + amount + unit (mcg/mg/g) + remove, all inline.
  // Rebuilt only on structural changes (add/remove) so typing keeps focus.
  function renderBlendRows() {
    var list = document.getElementById('blend-list');
    if (!list) return;
    ensureBlendDatalist();
    list.innerHTML = '';
    state.blend.forEach(function(row, idx) {
      if (!row.unit) row.unit = 'mg';
      var item = document.createElement('div');
      item.className = 'blend-row-item';

      var dot = document.createElement('span');
      dot.className = 'bb-dot';
      dot.style.background = BLEND_COLORS[idx % BLEND_COLORS.length];
      item.appendChild(dot);

      var nameIn = document.createElement('input');
      nameIn.type = 'text';
      nameIn.className = 'blend-name';
      nameIn.setAttribute('list', 'peptide-datalist');
      nameIn.setAttribute('autocomplete', 'off');
      nameIn.placeholder = t('blendCustomName');
      nameIn.setAttribute('aria-label', t('blendCustomName'));
      nameIn.value = row.name || '';
      nameIn.addEventListener('input', function() {
        row.name = nameIn.value;
        // naming a peptide fills in the usual 10 mg straight away if it has no amount yet
        if (row.amount == null && row.name.trim()) {
          row.amount = BLEND_DEFAULT_MG;
          amtIn.value = BLEND_DEFAULT_MG;
        }
        update();
      });
      item.appendChild(nameIn);

      var amtIn = document.createElement('input');
      amtIn.type = 'text';
      amtIn.inputMode = 'decimal';
      amtIn.className = 'blend-amount';
      amtIn.placeholder = '0';
      amtIn.setAttribute('aria-label', t('blendAmountLabel'));
      amtIn.value = row.amount != null ? row.amount : '';
      amtIn.addEventListener('input', function(e) {
        var clean = e.target.value.replace(/[^0-9.,]/g, '');
        if (clean !== e.target.value) e.target.value = clean;
        var v = parseLocaleFloat(e.target.value);
        row.amount = isNaN(v) || v <= 0 ? null : v;
        update();
      });
      item.appendChild(amtIn);

      // Segmented mcg/mg/g toggle, same pattern as the dose-unit switcher
      var unitGroup = document.createElement('div');
      unitGroup.className = 'unit-toggle-group blend-unit-toggle';
      ['mcg', 'mg', 'g'].forEach(function(u) {
        var ub = document.createElement('button');
        ub.type = 'button';
        ub.className = 'unit-toggle-btn' + (row.unit === u ? ' active' : '');
        ub.textContent = u;
        ub.addEventListener('click', function() {
          if (row.unit === u) return;
          row.unit = u;
          renderBlendRows();
          update();
        });
        unitGroup.appendChild(ub);
      });
      item.appendChild(unitGroup);

      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'blend-remove';
      rm.setAttribute('aria-label', t('blendRemove'));
      rm.title = t('blendRemove');
      rm.innerHTML = '&times;';
      rm.disabled = state.blend.length <= 1;
      rm.addEventListener('click', function() {
        state.blend.splice(idx, 1);
        renderBlendRows();
        update();
      });
      item.appendChild(rm);

      list.appendChild(item);
    });
  }

  // "Dose refers to" selector: Total blend, or one component as the anchor peptide.
  // With an anchor, the dose means mg/mcg OF THAT peptide; everything else follows.
  function renderBlendAnchorPills() {
    var wrap = document.getElementById('blend-anchor');
    if (!wrap) return;
    var isBlend = state.mode === 'blend';
    wrap.style.display = isBlend ? '' : 'none';
    if (!isBlend) return;
    var c = document.getElementById('blend-anchor-pills');
    c.innerHTML = '';
    var comps = getBlendComponents();
    var names = comps.map(function(x) { return x.name; });
    var anchorValid = state.blendAnchor && names.indexOf(state.blendAnchor) !== -1;

    var totalBtn = document.createElement('button');
    totalBtn.type = 'button';
    totalBtn.className = 'pill' + (!anchorValid ? ' active' : '');
    totalBtn.textContent = t('blendAnchorTotal');
    totalBtn.addEventListener('click', function() {
      state.blendAnchor = null;
      update();
    });
    c.appendChild(totalBtn);

    comps.forEach(function(comp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill blend-anchor-pill' + (anchorValid && state.blendAnchor === comp.name ? ' active' : '');
      b.innerHTML = '<span class="bb-dot" style="background:' + comp.color + '"></span>' + escapeHtml(comp.name);
      b.addEventListener('click', function() {
        state.blendAnchor = comp.name;
        update();
      });
      c.appendChild(b);
    });
  }

  function renderPeptideSelect() {
    var sel = document.getElementById('peptide-select');
    sel.innerHTML = '';
    var emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = t('selectPeptide');
    sel.appendChild(emptyOpt);
    // Nose-spray mode lists only peptides with documented nasal use
    var spray = state.mode === 'spray';
    var keys = Object.keys(PEPTIDE_DEFAULTS).sort().filter(function(p) { return !spray || isNasal(p); });
    document.getElementById('peptide-nasal-hint').style.display = spray ? '' : 'none';
    keys.forEach(function(p) {
      var opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      sel.appendChild(opt);
    });
    sel.value = state.peptide;
  }

  // ---------- Calculation ----------
  function calculate() {
    // Blend mode: total mg comes from the component rows, not the vial step.
    if (state.mode === 'blend') {
      var compsB = getBlendComponents();
      if (compsB.length === 0) return null;
      var totalMgB = 0;
      for (var bi = 0; bi < compsB.length; bi++) totalMgB += compsB[bi].mg;
      if (totalMgB <= 0) return null;
      if (state.water == null || state.water <= 0) return null;
      if (state.dose == null || state.dose <= 0) return null;
      var doseMgB = state.doseUnit === 'mcg' ? state.dose / 1000 : state.dose;
      var concB = totalMgB / state.water;
      // Sort descending so the largest component sits at the bottom of the
      // vial and tops the breakdown list (colors stay tied to builder rows).
      compsB.sort(function(a, b) { return b.mg - a.mg; });
      // Anchor peptide: the dose refers to ONE component; the draw volume is
      // whatever delivers that much of it, and the rest scales along.
      var anchorB = null;
      if (state.blendAnchor) {
        for (var ai = 0; ai < compsB.length; ai++) {
          if (compsB[ai].name === state.blendAnchor) { anchorB = compsB[ai]; break; }
        }
      }
      var volB, dosesB;
      if (anchorB) {
        volB = doseMgB / (anchorB.mg / state.water);
        dosesB = anchorB.mg / doseMgB;
      } else {
        volB = doseMgB / concB;
        dosesB = totalMgB / doseMgB;
      }
      return {
        reverse: false, spray: false, blend: true,
        components: compsB, totalMg: totalMgB, anchor: anchorB ? anchorB.name : null,
        concentration: concB, volumeMl: volB,
        unitsToDraw: volB * 100, maxUnits: 100, syringeType: 100,
        totalDoses: dosesB, doseMg: doseMgB
      };
    }

    if (state.vial == null || state.dose == null) return null;
    if (state.vial <= 0 || state.dose <= 0) return null;

    var doseMg = state.doseUnit === 'mcg' ? state.dose / 1000 : state.dose;
    var totalDoses = state.vial / doseMg;
    var syringeType = state.syringeType || 100;

    // Nose spray mode
    if (state.mode === 'spray') {
      if (state.water == null || state.water <= 0) return null;
      if (state.sprayVolume == null || state.sprayVolume <= 0) return null;
      var concS = state.vial / state.water;
      var volS = doseMg / concS;
      return { reverse: false, spray: true, concentration: concS, volumeMl: volS, totalDoses: totalDoses, doseMg: doseMg, spraysNeeded: volS / state.sprayVolume };
    }

    // Reverse: solve for BAC water from a target number of units.
    // Assumes the standard U100 insulin syringe (100 units/ml); no type/volume needed.
    if (state.solveFor === 'water') {
      if (state.targetUnits == null || state.targetUnits <= 0) return null;
      var stR = 100;
      var volR = state.targetUnits / stR;               // ml that the target units represent
      var waterR = state.vial * volR / doseMg;          // = vial * targetUnits / (100 * doseMg)
      return { reverse: true, spray: false, water: waterR, concentration: state.vial / waterR, volumeMl: volR, unitsToDraw: state.targetUnits, syringeType: stR, totalDoses: totalDoses, doseMg: doseMg };
    }

    // Pen mode (forward) — standard U100 pen, no type/volume steps
    if (state.mode === 'pen') {
      if (state.water == null || state.water <= 0) return null;
      var concP = state.vial / state.water;
      var volP = doseMg / concP;
      return { reverse: false, spray: false, pen: true, concentration: concP, volumeMl: volP, unitsToDraw: volP * 100, totalDoses: totalDoses, doseMg: doseMg, syringeType: 100 };
    }

    // Forward (solve for units) — requires type + volume + water
    if (state.syringe == null) return null;
    if (state.capacity == null || state.capacity <= 0) return null;
    var maxUnits = state.capacity * syringeType; // syringe capacity expressed in units
    if (state.water == null || state.water <= 0) return null;
    var concentration = state.vial / state.water;
    var volumeMl = doseMg / concentration;
    return { reverse: false, spray: false, concentration: concentration, volumeMl: volumeMl, unitsToDraw: volumeMl * syringeType, maxUnits: maxUnits, totalDoses: totalDoses, doseMg: doseMg };
  }

  function updateStepStatus() {
    var solveWater = state.mode !== 'spray' && state.mode !== 'blend' && state.solveFor === 'water';

    // Blend builder step: complete when at least one valid component exists
    var blendRowEl = document.getElementById('blend-row');
    if (blendRowEl) {
      var blendComps = getBlendComponents();
      var blendTotal = 0;
      for (var bt = 0; bt < blendComps.length; bt++) blendTotal += blendComps[bt].mg;
      blendRowEl.classList.toggle('complete', blendTotal > 0);
      document.getElementById('hint-blend').textContent = blendTotal > 0 ? t('blendTotal', { n: formatNum(blendTotal) }) : '';
    }

    document.getElementById('step-1').classList.toggle('complete', state.vial != null && state.vial > 0);
    var step2Complete = solveWater
      ? (state.targetUnits != null && state.targetUnits > 0)
      : (state.water != null && state.water > 0);
    document.getElementById('step-2').classList.toggle('complete', step2Complete);
    document.getElementById('step-3').classList.toggle('complete', state.dose != null && state.dose > 0);

    var step4Complete = state.mode === 'syringe'
      ? state.syringe != null
      : state.sprayVolume != null && state.sprayVolume > 0;
    document.getElementById('step-4').classList.toggle('complete', step4Complete);
    document.getElementById('step-5').classList.toggle('complete', state.capacity != null && state.capacity > 0);

    var vialUnit = state.doseUnit === 'iu' ? 'IU' : 'mg';
    var doseUnitLabel = state.doseUnit === 'iu' ? 'IU' : state.doseUnit;
    document.getElementById('hint-1').textContent = state.vial != null ? state.vial + ' ' + vialUnit : vialUnit;
    document.getElementById('hint-2').textContent = solveWater
      ? (state.targetUnits != null ? state.targetUnits + ' u' : 'u')
      : (state.water != null ? state.water + ' ml' : 'ml');
    document.getElementById('hint-3').textContent = state.dose != null ? formatNum(state.dose) + ' ' + doseUnitLabel : '';
    document.getElementById('hint-4').textContent = state.mode === 'syringe'
      ? (state.syringe != null ? 'U' + state.syringe : '')
      : (state.sprayVolume != null ? state.sprayVolume + ' ml' : '');
    document.getElementById('hint-5').textContent = state.capacity != null ? state.capacity + ' ml' : 'ml';

    // Update step 2 title based on mode / solve direction
    var step2Title = document.querySelector('#step-2 .step-title');
    if (step2Title) step2Title.textContent = t(state.mode === 'spray' ? 'step2spray' : (solveWater ? 'step2units' : 'step2'));

    // Update step 4 title based on mode
    var step4Title = document.querySelector('#step-4 .step-title');
    if (step4Title) step4Title.textContent = t(state.mode === 'syringe' ? 'step4' : 'step4spray');
  }

  var formatNum = PeptideArt.num;

  // The four animated drawings live in art.js. Each keeps its state between
  // renders, because the result panel is rebuilt on every keystroke.
  var PEN_MAX_UNITS = PeptideArt.PEN_MAX;

  function penDialHtml(target) {
    return '<div class="pen-dial" id="pen-dial">' +
      // the pen itself is the replay control: tap (or Enter/Space) restarts it
      '<button class="pen-dial-stage" type="button" aria-label="' + t('penDialAria', { n: target }) + '. ' + t('penReplay') + '"></button>' +
    '</div>';
  }

  // Height of the text beside the syringe in the drawing's own units, so the
  // scale can end where the text ends. The drawing is sized by width in CSS.
  function syringeFit(stage) {
    // measure the text itself, first to last block: on phones the column is
    // stretched to the syringe's height, which would feed back into the fit
    var info = document.querySelector('.result-info');
    var svg = stage.querySelector('.syringe-viz');
    var w = svg ? svg.getBoundingClientRect().width : 0;
    if (!info || !info.firstElementChild || !w) return 0;
    var h = info.lastElementChild.getBoundingClientRect().bottom - info.firstElementChild.getBoundingClientRect().top;
    return h * 160 / w;
  }

  var syringeRo = null;
  function mountSyringe(args) {
    if (syringeRo) { syringeRo.disconnect(); syringeRo = null; }
    var stage = args && document.querySelector('.syringe-stage');
    PeptideArt.syringe.mount(stage || null, args);
    if (!stage) return;
    function fit() {
      var h = syringeFit(stage);
      if (Math.abs(h - (args.fitH || 0)) < 0.5) return;
      args.fitH = h;
      PeptideArt.syringe.layout();
    }
    fit();
    // the text column settles after fonts and wrapping; follow its height
    var info = document.querySelector('.result-info');
    if (!info || typeof ResizeObserver === 'undefined') return;
    syringeRo = new ResizeObserver(function() { if (stage.isConnected) fit(); });
    for (var c = info.firstElementChild; c; c = c.nextElementSibling) syringeRo.observe(c);
  }

  // Hands each drawing its element and inputs; null puts it away.
  function mountArt(art) {
    PeptideArt.pen.mount(art.pen ? document.querySelector('.pen-dial-stage') : null, art.pen);
    PeptideArt.spray.mount(art.spray ? document.querySelector('.spray-stage') : null, art.spray);
    PeptideArt.vial.mount(art.vial ? document.querySelector('.blend-stage') : null, art.vial);
    mountSyringe(art.syringe);
  }

  function renderResult() {
    var result = calculate();
    var card = document.getElementById('result-card');
    var content = document.getElementById('result-content');

    var warnIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    function warnBox(msg) {
      return '<div class="alert warn">' + warnIcon + '<div>' + msg + '</div></div>';
    }
    // shown with or without a result, so a dropped peptide never just vanishes
    var nasalNote = state.mode === 'spray' && notNasal ? warnBox(t('warnNotNasal', { p: escapeHtml(notNasal) })) : '';

    if (!result) {
      card.classList.remove('ready', 'settled');
      content.innerHTML = nasalNote +
        '<div class="result-empty">' +
          '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
            '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>' +
          '</svg>' +
          '<div>' + t('empty') + '</div>' +
        '</div>';
      mountArt({});
      return;
    }

    // The panel is rebuilt on every keystroke, and each rebuild is a new element
    // that would replay the fade-in. Only the first appearance should animate.
    card.classList.toggle('settled', card.classList.contains('ready'));
    card.classList.add('ready');

    var concentration = result.concentration;
    var volumeMl = result.volumeMl;
    var unitsToDraw = result.unitsToDraw;
    var totalDoses = result.totalDoses;
    var isSpray = result.spray;
    var isReverse = result.reverse;
    var isPen = result.pen;
    var isBlendResult = result.blend;

    var errIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

    // A draw that lands between unit marks can't be measured accurately in any mode
    function notWhole(n) {
      return isFinite(n) && n > 0 && Math.abs(n - Math.round(n)) > 0.05;
    }

    var alertHtml = '';
    if (totalDoses < 1) {
      // nothing below matters while one dose is more than the vial contains
      alertHtml = '<div class="alert error">' + errIcon + '<div>' +
        t('errorDoseOverVial', { d: doseLabelText(result), v: vialLabelText(result) }) + '</div></div>';
    } else if (isSpray) {
      // Warn if one spray already exceeds the needed volume
      if (state.sprayVolume > volumeMl) {
        alertHtml = warnBox(t('warnSprayOverdose', { s: formatNum(state.sprayVolume, 3), v: formatNum(volumeMl, 4) }));
      } else if (notWhole(result.spraysNeeded)) {
        alertHtml = warnBox(t('warnWholeSprays', {
          u: formatNum(result.spraysNeeded, 2),
          r: Math.max(1, Math.round(result.spraysNeeded))
        }));
      }
    } else if (isReverse) {
      if (notWhole(unitsToDraw)) {
        alertHtml = warnBox(t('warnWholeUnits', { u: formatNum(unitsToDraw, 2), r: Math.max(1, Math.round(unitsToDraw)) }));
      }
    } else if (isPen) {
      // Pens dial in whole units; warn when the dose lands on a fractional value.
      var penRounded = Math.round(unitsToDraw);
      var penNotWhole = Math.abs(unitsToDraw - penRounded) > 0.05;
      if (penRounded > PEN_MAX_UNITS) {
        alertHtml = warnBox(t('warnPenMax', { m: PEN_MAX_UNITS }));
      } else if (penNotWhole) {
        alertHtml = '<div class="alert warn">' + warnIcon +
          '<div>' + t('warnPenWholeUnits', { u: formatNum(unitsToDraw, 2), r: Math.max(1, penRounded) }) + '</div>' +
          '</div>';
      } else if (unitsToDraw < 1) {
        alertHtml = '<div class="alert warn">' + warnIcon +
          '<div>' + t('warnTooSmall') + '</div>' +
          '</div>';
      }
    } else if (isBlendResult) {
      // Blend assumes a U100 · 1 ml syringe
      if (unitsToDraw > 100) {
        alertHtml = '<div class="alert error">' + errIcon +
          '<div>' + t('errorOverflow', { c: '1', n: '100' }) + '</div>' +
          '</div>';
      } else if (unitsToDraw < 1) {
        alertHtml = warnBox(t('warnTooSmall'));
      } else if (notWhole(unitsToDraw)) {
        alertHtml = warnBox(t('warnWholeUnits', { u: formatNum(unitsToDraw, 2), r: Math.round(unitsToDraw) }));
      }
    } else {
      var overflow = unitsToDraw > result.maxUnits;
      var tooSmall = unitsToDraw < 1;
      if (overflow) {
        alertHtml = '<div class="alert error">' + errIcon +
          '<div>' + t('errorOverflow', { c: formatNum(state.capacity, 2), n: formatNum(result.maxUnits, 1) }) + '</div>' +
          '</div>';
      } else if (tooSmall) {
        alertHtml = warnBox(t('warnTooSmall'));
      } else if (notWhole(unitsToDraw)) {
        alertHtml = warnBox(t('warnWholeUnits', { u: formatNum(unitsToDraw, 2), r: Math.round(unitsToDraw) }));
      }
    }

    // Primary result: forward → units, spray → sprays, reverse → BAC water
    var primaryLabel, primaryValue, primaryUnit, primarySub, vizHtml;
    var penDialBlock = '';
    var penTarget = -1;
    var syDrawArgs = null;
    var sprayArgs = null;
    var blendArgs = null;
    if (isSpray) {
      var sprays = result.spraysNeeded;
      var spraysRounded = Math.ceil(sprays);
      primaryLabel = t('sprayTake');
      primaryValue = formatNum(spraysRounded, 0);
      primaryUnit = t(spraysRounded === 1 ? 'spraySingular' : 'sprayPlural');
      // mg (or IU) delivered by a single spray = concentration × spray volume.
      var mgPerSpray = result.concentration * state.sprayVolume;
      var sprayUnit = state.doseUnit === 'iu' ? 'IU' : 'mg';
      primarySub = t('sprayPerDose', { ml: formatNum(state.sprayVolume, 2), mg: formatNum(mgPerSpray, 3), u: sprayUnit }) +
        '<br>' + t('sprayOnDevice', { n: formatNum(sprays, 2), ml: formatNum(state.sprayVolume, 2) });
      sprayArgs = { n: Math.max(1, Math.ceil(sprays)) };
      vizHtml = '<button class="spray-stage" type="button" aria-label="' + t('sprayAria', { n: sprayArgs.n, w: t(sprayArgs.n === 1 ? 'spraySingular' : 'sprayPlural') }) + '. ' + t('sprayReplay') + '"></button>';
    } else if (isReverse) {
      primaryLabel = t('bacResult');
      primaryValue = formatNum(result.water, 2);
      primaryUnit = 'ml';
      primarySub = t('plainReverse', { u: unitsLabelText(unitsToDraw), d: doseLabelText(result) }) +
        '<br><span class="sub-tech">' + t('reverseSub', { u: formatNum(unitsToDraw, 0), ml: formatNum(volumeMl, 4) }) + '</span>';
      // the same vial as the blend, filled with the water to add
      blendArgs = { fill: true, components: [{ name: '', mg: state.vial, color: 'water' }], totalMg: state.vial, unit: state.doseUnit === 'iu' ? 'IU' : 'mg', water: result.water };
      vizHtml = '<button class="blend-stage" type="button" aria-label="' + t('vialAria', { ml: formatNum(result.water, 2) }) + '. ' + t('blendReplay') + '"></button>';
    } else if (isPen) {
      primaryLabel = t('penDial');
      primaryValue = bigUnits(unitsToDraw);
      primaryUnit = t('units');
      primarySub = t('plainPen', { u: unitsLabelText(unitsToDraw), d: doseLabelText(result) }) +
        '<br><span class="sub-tech">' + t('penSub', { ml: formatNum(volumeMl, 4) }) + '</span>';
      // The pen gets its dial close-up under the result instead of an artwork beside it
      vizHtml = '';
      penTarget = Math.round(unitsToDraw);
      if (penTarget >= 1 && penTarget <= PEN_MAX_UNITS) penDialBlock = penDialHtml(penTarget);
    } else if (isBlendResult) {
      primaryLabel = t('drawTo');
      primaryValue = bigUnits(unitsToDraw);
      primaryUnit = t('units');
      primarySub = t('plainDraw', { u: unitsLabelText(unitsToDraw), d: doseLabelText(result) }) +
        '<br><span class="sub-tech">≈ ' + formatNum(volumeMl, 4) + ' ml ' + t('onSyringe', { t: 'U100', c: '1', u: '100' }) + '</span>';
      blendArgs = { components: result.components, totalMg: result.totalMg, water: state.water };
      vizHtml = '<button class="blend-stage" type="button" aria-label="' + t('blendAria', { mg: formatNum(result.totalMg), ml: formatNum(state.water, 2) }) + '. ' + t('blendReplay') + '"></button>';
    } else {
      primaryLabel = t('drawTo');
      primaryValue = bigUnits(unitsToDraw);
      primaryUnit = t('units');
      primarySub = t('plainDraw', { u: unitsLabelText(unitsToDraw), d: doseLabelText(result) }) +
        '<br><span class="sub-tech">≈ ' + formatNum(volumeMl, 4) + ' ml ' + t('onSyringe', { t: 'U' + state.syringeType, c: formatNum(state.capacity, 2), u: formatNum(result.maxUnits, 1) }) + '</span>';
      syDrawArgs = { units: unitsToDraw, cap: result.maxUnits, water: state.water, mlPerUnit: volumeMl / unitsToDraw, overflow: unitsToDraw > result.maxUnits };
      vizHtml = '<button class="syringe-stage" type="button" aria-label="' + t('syringeAria', { n: formatNum(unitsToDraw, 2) }) + '. ' + t('syringeReplay') + '"></button>';
    }

    // "Content per units drawn" — shown in every mode that draws units (not spray)
    var blendTableHtml = isSpray ? '' : unitsTableHtml(result, unitsToDraw);

    // Blend: per-peptide composition of the selected dose
    var blendBreakdownHtml = '';
    if (isBlendResult) {
      var bbTitle = result.anchor
        ? t('blendBreakdownAnchor', { d: formatNum(state.dose), u: state.doseUnit, p: escapeHtml(result.anchor), v: formatNum(unitsToDraw, 2) })
        : t('blendBreakdown', { d: formatNum(state.dose), u: state.doseUnit, v: formatNum(unitsToDraw, 2) });
      blendBreakdownHtml = '<div class="blend-breakdown">' +
        '<div class="bb-title">' + bbTitle + '</div>';
      for (var ci = 0; ci < result.components.length; ci++) {
        var comp = result.components[ci];
        var share = comp.mg / result.totalMg;
        // Amount delivered by the drawn volume — correct for both total- and anchor-based dosing
        var mgInDose = (comp.mg / state.water) * volumeMl;
        var isAnchorRow = result.anchor === comp.name;
        blendBreakdownHtml += '<div class="bb-row' + (isAnchorRow ? ' bb-anchor' : '') + '">' +
          '<span class="bb-name"><span class="bb-dot" style="background:' + comp.color + '"></span>' + escapeHtml(comp.name) + (isAnchorRow ? ' <span class="bb-anchor-tag">⚓</span>' : '') + '</span>' +
          '<span class="bb-val">' + formatBlendAmount(mgInDose) + ' <span class="bb-share">· ' + Math.round(share * 100) + '%</span></span>' +
          '</div>';
      }
      blendBreakdownHtml += '</div>';
    }

    // One summary box: what a single unit holds, and how far the vial goes.
    // The mg/ml concentration is an intermediate step nobody acts on, so it is
    // no longer shown. Spray mode has no units; its per-spray amount is already
    // stated under the big number.
    var wholeDoses = dosesText(Math.floor(totalDoses));
    var summaryHtml = isSpray
      ? t('summarySpray', { d: doseLabelText(result), dn: wholeDoses })
      : t(isBlendResult ? 'summaryBlend' : 'summary', {
          pu: perUnitText(concentration, result.syringeType || state.syringeType),
          u: unitsLabelText(unitsToDraw),
          dn: wholeDoses,
          d: doseLabelText(result)
        });

    content.innerHTML =
      nasalNote + alertHtml +
      '<div class="result-layout">' +
        '<div class="result-info">' +
          '<div class="primary-result">' +
            '<div class="label">' + primaryLabel + '</div>' +
            '<div class="value">' + primaryValue + '<span class="unit-label">' + primaryUnit + '</span></div>' +
            '<div class="sub">' + primarySub + '</div>' +
          '</div>' +
          blendBreakdownHtml +
          '<div class="stats-grid">' +
            '<div class="stat stat-summary">' + summaryHtml + '</div>' +
          '</div>' +
        '</div>' +
        (vizHtml ? '<div class="result-syringe">' + vizHtml + '</div>' : '') +
      '</div>' +
      penDialBlock +
      blendTableHtml +
      frequencyTableHtml(totalDoses, result, isSpray, unitsToDraw) +
      '<div class="actions">' +
        '<button class="btn danger" id="reset-btn" type="button">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>' +
          t('reset') +
        '</button>' +
      '</div>';

    document.getElementById('reset-btn').addEventListener('click', resetAll);
    mountArt({ pen: penDialBlock ? { target: penTarget } : null, syringe: syDrawArgs, spray: sprayArgs, vial: blendArgs });
  }

  // Clear every input. Shared by the reset button under the result and the one
  // at the top of the form, so a phone user need not scroll down to start over.
  function resetAll() {
    state.peptide = '';
    state.vial = null;
    state.water = null;
    state.dose = null;
    state.doseUnit = 'mg';
    state.syringe = SYRINGE_DEFAULT;
    state.syringeType = 100;
    state.capacity = CAPACITY_DEFAULT;
    state.targetUnits = null;
    state.sprayVolume = null;
    state.blend = [{ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }, { name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' }];
    state.blendAnchor = null;
    state.autoApplied = false;
    // Re-apply the mode rules: without this a reset in spray mode left the
    // dose unit on mg, which spray mode does not allow.
    enforceSprayDefaults();
    enforceBlendDefaults();
    saveState();
    document.getElementById('peptide-select').value = '';
    ['vial', 'water', 'dose', 'syringe', 'capacity', 'targetunits', 'spray'].forEach(function(k) {
      document.getElementById(k + '-custom').style.display = 'none';
      document.getElementById(k + '-input').value = '';
    });
    renderAll();
  }

  // True once the user has entered or picked anything worth resetting. Spray
  // mode's automatic 2 ml of saline does not count, nor does its forced mcg.
  function hasInput() {
    if (state.peptide || state.blendAnchor) return true;
    if (state.vial != null || state.dose != null || state.targetUnits != null || state.sprayVolume != null) return true;
    // the preselected U100 / 1 ml syringe is not something the user entered
    if ((state.syringe != null && state.syringe !== SYRINGE_DEFAULT) ||
        (state.capacity != null && state.capacity !== CAPACITY_DEFAULT)) return true;
    if (state.water != null && !(state.mode === 'spray' && state.water === 2)) return true;
    if (state.mode !== 'spray' && state.doseUnit !== 'mg') return true;
    // an unnamed row at its default 10 mg is not something the user entered
    return (state.blend || []).some(function(r) {
      return (r.name || '').trim() || (r.amount != null && r.amount !== BLEND_DEFAULT_MG);
    });
  }

  function syncResetTop() {
    var b = document.getElementById('reset-top');
    if (b) b.hidden = !hasInput();
  }

  function update() {
    saveState();
    updateStepStatus();
    renderResult();
    renderVialPills();
    renderStep2();
    renderDosePills();
    renderBlendAnchorPills();
    renderStep4();
    syncPressed();
    syncResetTop();
    sizeOtherFields();
    syncSegThumbs();
    // Copy and Share build the URL fresh, but a long-press "Copy Link" reads
    // the href directly — keep it current or it hands out stale settings.
    if (refreshShareLink) refreshShareLink();
  }

  function renderAll() {
    applyTranslations();
    var langBtns = document.querySelectorAll('.lang-btn');
    for (var i = 0; i < langBtns.length; i++) {
      if (langBtns[i].getAttribute('data-lang') === lang) {
        langBtns[i].classList.add('active');
      } else {
        langBtns[i].classList.remove('active');
      }
    }
    renderPeptideSelect();
    renderBlendRows();
    renderVialPills();
    renderStep2();
    renderDosePills();
    renderBlendAnchorPills();
    renderStep4();
    updateStepStatus();
    renderResult();
    syncPressed();
    syncResetTop();
    sizeOtherFields();
    syncSegThumbs();
    if (refreshShareLink) refreshShareLink();
  }

  // ---------- Event listeners ----------
  // Fill every step from a peptide's defaults. Nose-spray mode takes the
  // peptide's sprayWater when it has one: nasal doses are split into 0.1 ml
  // sprays, so they need a different dilution than an injection vial.
  function applyPeptideDefaults(name) {
    var d = PEPTIDE_DEFAULTS[name];
    state.vial = d.vial;
    state.water = state.mode === 'spray' && d.sprayWater ? d.sprayWater : d.water;
    state.dose = d.dose;
    state.doseUnit = d.doseUnit;
    state.syringe = d.syringe;
    state.syringeType = d.syringe;
    state.capacity = d.capacity || 1.0;
    // Preselect a default spray volume (usually 0.1 ml) so nose-spray mode is ready to calculate.
    state.sprayVolume = d.sprayVolume || 0.1;
    state.autoApplied = true;
    document.getElementById('vial-custom').style.display = 'none';
    document.getElementById('water-custom').style.display = 'none';
    document.getElementById('dose-custom').style.display = 'none';
    document.getElementById('syringe-custom').style.display = 'none';
    document.getElementById('capacity-custom').style.display = 'none';
    document.getElementById('spray-custom').style.display = 'none';
    document.getElementById('spray-input').value = '';
    document.getElementById('vial-input').value = '';
    document.getElementById('water-input').value = '';
    document.getElementById('dose-input').value = '';
    document.getElementById('syringe-input').value = '';
    document.getElementById('capacity-input').value = '';
  }

  document.getElementById('peptide-select').addEventListener('change', function(e) {
    notNasal = '';
    state.peptide = e.target.value;
    if (state.peptide && PEPTIDE_DEFAULTS[state.peptide]) {
      applyPeptideDefaults(state.peptide);
    } else {
      state.autoApplied = false;
    }
    enforceSprayDefaults();
    update();
  });

  function parseLocaleFloat(str) {
    if (!str) return NaN;
    return parseFloat(str.replace(',', '.'));
  }

  // Filter inputs to only allow digits, dot, and comma
  function filterNumericInput(e) {
    var clean = e.target.value.replace(/[^0-9.,]/g, '');
    if (clean !== e.target.value) e.target.value = clean;
  }
  document.getElementById('vial-input').addEventListener('input', filterNumericInput);
  document.getElementById('water-input').addEventListener('input', filterNumericInput);
  document.getElementById('dose-input').addEventListener('input', filterNumericInput);
  document.getElementById('syringe-input').addEventListener('input', function(e) {
    var clean = e.target.value.replace(/[^0-9]/g, '');
    if (clean !== e.target.value) e.target.value = clean;
  });

  document.getElementById('vial-input').addEventListener('input', function(e) {
    var v = parseLocaleFloat(e.target.value);
    state.vial = isNaN(v) ? null : v;
    state.autoApplied = false;
    update();
  });
  document.getElementById('water-input').addEventListener('input', function(e) {
    var v = parseLocaleFloat(e.target.value);
    state.water = isNaN(v) ? null : v;
    state.autoApplied = false;
    update();
  });
  document.getElementById('dose-input').addEventListener('input', function(e) {
    var v = parseLocaleFloat(e.target.value);
    state.dose = isNaN(v) ? null : v;
    state.autoApplied = false;
    update();
  });
  document.getElementById('syringe-input').addEventListener('input', function(e) {
    var v = parseInt(e.target.value, 10);
    state.syringe = isNaN(v) || v <= 0 ? null : v;
    state.syringeType = state.syringe;
    state.autoApplied = false;
    update();
  });
  document.getElementById('capacity-input').addEventListener('input', filterNumericInput);
  document.getElementById('capacity-input').addEventListener('input', function(e) {
    var v = parseLocaleFloat(e.target.value);
    state.capacity = isNaN(v) || v <= 0 ? null : v;
    state.autoApplied = false;
    update();
  });

  var unitToggleBtns = document.querySelectorAll('.unit-toggle-btn');
  for (var u = 0; u < unitToggleBtns.length; u++) {
    unitToggleBtns[u].addEventListener('click', function() {
      var newUnit = this.getAttribute('data-unit');
      if (!newUnit) return; // skip non-dose toggle buttons
      if (newUnit === state.doseUnit) return;
      var crossingIU = (newUnit === 'iu') !== (state.doseUnit === 'iu');
      if (crossingIU) {
        state.dose = null;
        state.vial = null;
        document.getElementById('vial-custom').style.display = 'none';
        document.getElementById('vial-input').value = '';
      } else if (state.dose !== null) {
        if (newUnit === 'mg' && state.doseUnit === 'mcg') {
          state.dose = state.dose / 1000;
        } else if (newUnit === 'mcg' && state.doseUnit === 'mg') {
          state.dose = state.dose * 1000;
        }
      }
      state.doseUnit = newUnit;
      state.autoApplied = false;
      document.getElementById('dose-custom').style.display = 'none';
      document.getElementById('dose-input').value = '';
      renderDosePills();
      update();
    });
  }

  // Vial unit toggle (syncs with dose unit toggle)
  var vialUnitBtns = document.querySelectorAll('[data-vial-unit]');
  for (var vu = 0; vu < vialUnitBtns.length; vu++) {
    vialUnitBtns[vu].addEventListener('click', function() {
      var newVialUnit = this.getAttribute('data-vial-unit');
      var isCurrentlyIU = state.doseUnit === 'iu';
      var wantIU = newVialUnit === 'iu';
      if (wantIU === isCurrentlyIU) return;
      // Sync dose unit: IU ↔ mg
      state.dose = null;
      state.vial = null;
      state.doseUnit = wantIU ? 'iu' : 'mg';
      state.autoApplied = false;
      document.getElementById('vial-custom').style.display = 'none';
      document.getElementById('vial-input').value = '';
      document.getElementById('dose-custom').style.display = 'none';
      document.getElementById('dose-input').value = '';
      renderDosePills();
      update();
    });
  }

  // Mode toggle (syringe / spray)
  var modeBtns = document.querySelectorAll('[data-mode]');
  for (var mb = 0; mb < modeBtns.length; mb++) {
    modeBtns[mb].addEventListener('click', function() {
      var newMode = this.getAttribute('data-mode');
      if (newMode === state.mode) return;
      // A peptide with its own nose-spray dilution switches to it (and back)
      // when the mode crosses the spray boundary — but only while the values
      // are still its untouched defaults; edited numbers are never overwritten.
      var pd = PEPTIDE_DEFAULTS[state.peptide];
      var reapply = state.autoApplied && pd && pd.sprayWater &&
        (newMode === 'spray') !== (state.mode === 'spray');
      state.mode = newMode;
      state.autoApplied = false;
      notNasal = '';
      if (reapply) applyPeptideDefaults(state.peptide);
      enforceSprayDefaults();
      enforceBlendDefaults();
      if (newMode === 'blend') renderBlendRows();
      renderPeptideSelect();   // the list differs in spray mode
      update();
    });
  }

  // Spray input
  document.getElementById('spray-input').addEventListener('input', filterNumericInput);
  document.getElementById('spray-input').addEventListener('input', function(e) {
    var v = parseLocaleFloat(e.target.value);
    state.sprayVolume = isNaN(v) || v <= 0 ? null : v;
    state.autoApplied = false;
    update();
  });

  // Solve-for toggle (draw units <-> BAC water)
  var solveBtns = document.querySelectorAll('[data-solve]');
  for (var sbi = 0; sbi < solveBtns.length; sbi++) {
    solveBtns[sbi].addEventListener('click', function() {
      var newSolve = this.getAttribute('data-solve');
      if (newSolve === state.solveFor) return;
      state.solveFor = newSolve;
      state.autoApplied = false;
      update();
    });
  }

  // Target units input (reverse mode)
  document.getElementById('targetunits-input').addEventListener('input', function(e) {
    var clean = e.target.value.replace(/[^0-9]/g, '');
    if (clean !== e.target.value) e.target.value = clean;
  });
  document.getElementById('targetunits-input').addEventListener('input', function(e) {
    var v = parseInt(e.target.value, 10);
    state.targetUnits = isNaN(v) || v <= 0 ? null : v;
    state.autoApplied = false;
    update();
  });

  var langButtons = document.querySelectorAll('.lang-btn');
  for (var l = 0; l < langButtons.length; l++) {
    langButtons[l].addEventListener('click', function() {
      lang = this.getAttribute('data-lang');
      saveState();
      renderAll();
    });
  }

  // ---------- Init ----------
  loadState();
  // A ?settings link wins over the saved session, then persists like any other
  applyQueryToState();
  applyTheme();
  // Restored state has to satisfy the same mode invariants a mode switch does —
  // blend and spray cannot dose in IU, and without this a saved (or shared)
  // blend+IU session silently read its mg concentration as IU.
  enforceSprayDefaults();
  enforceBlendDefaults();
  saveState();

  var vialPresets = state.doseUnit === 'iu' ? VIAL_PRESETS_IU : VIAL_PRESETS;
  if (state.vial != null && vialPresets.indexOf(state.vial) === -1) {
    document.getElementById('vial-custom').style.display = 'flex';
    document.getElementById('vial-input').value = state.vial;
  }
  if (state.water != null && WATER_PRESETS.indexOf(state.water) === -1) {
    document.getElementById('water-custom').style.display = 'flex';
    document.getElementById('water-input').value = state.water;
  }
  var dosePresets = state.doseUnit === 'mcg' ? DOSE_PRESETS_MCG : state.doseUnit === 'iu' ? DOSE_PRESETS_IU : DOSE_PRESETS_MG;
  if (state.dose != null && dosePresets.indexOf(state.dose) === -1) {
    document.getElementById('dose-custom').style.display = 'flex';
    document.getElementById('dose-input').value = state.dose;
  }
  if (state.syringe != null && SYRINGE_PRESETS.indexOf(state.syringe) === -1) {
    document.getElementById('syringe-custom').style.display = 'flex';
    document.getElementById('syringe-input').value = state.syringe;
  }
  if (state.capacity != null && CAPACITY_PRESETS.indexOf(state.capacity) === -1) {
    document.getElementById('capacity-custom').style.display = 'flex';
    document.getElementById('capacity-input').value = state.capacity;
  }
  if (state.sprayVolume != null && SPRAY_PRESETS.indexOf(state.sprayVolume) === -1) {
    document.getElementById('spray-custom').style.display = 'flex';
    document.getElementById('spray-input').value = state.sprayVolume;
  }
  if (state.targetUnits != null && TARGET_UNIT_PRESETS.indexOf(state.targetUnits) === -1) {
    document.getElementById('targetunits-custom').style.display = 'flex';
    document.getElementById('targetunits-input').value = state.targetUnits;
  }

  // Blend: add-component button
  var blendAddBtn = document.getElementById('blend-add');
  if (blendAddBtn) {
    blendAddBtn.addEventListener('click', function() {
      state.blend.push({ name: '', amount: BLEND_DEFAULT_MG, unit: 'mg' });
      renderBlendRows();
      update();
    });
  }

  document.getElementById('reset-top').addEventListener('click', resetAll);

  // Theme switch: light / dark (soft) / classic
  var themeBtns = document.querySelectorAll('.theme-btn');
  for (var tbi = 0; tbi < themeBtns.length; tbi++) {
    themeBtns[tbi].addEventListener('click', function() {
      var next = this.getAttribute('data-theme-opt');
      if (next === theme || THEMES.indexOf(next) === -1) return;
      theme = next;
      applyTheme();
      saveState();
      renderResult();   // the artwork is repainted per theme
    });
  }

  // Add-to-home-screen hint: hidden when already running as an installed app,
  // or when the user dismissed it before.
  (function() {
    var hint = document.getElementById('a2hs-hint');
    if (!hint) return;
    var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    var dismissed = false;
    try { dismissed = localStorage.getItem('peptide-calc-a2hs-dismissed') === '1'; } catch (e) {}
    if (isStandalone || dismissed) {
      hint.style.display = 'none';
      return;
    }
    document.getElementById('a2hs-close').addEventListener('click', function() {
      hint.style.display = 'none';
      try { localStorage.setItem('peptide-calc-a2hs-dismissed', '1'); } catch (e) {}
    });
  })();

  // Share block: the canonical URL plus a native share sheet / clipboard copy.
  // The installed app runs without an address bar, so this is the only place a
  // user can get at the link once the calculator lives on their home screen.
  (function() {
    var linkEl = document.getElementById('link-url');
    if (!linkEl) return;

    var canonical = document.querySelector('link[rel="canonical"]');
    var base = (canonical && canonical.href) || (location.origin + location.pathname);
    var withSettings = document.getElementById('link-settings');

    function shareUrl() {
      if (!withSettings.checked) return base;
      var q = stateToQuery();
      return q ? base + '?' + q : base;
    }

    // The box shows the link that gets copied or shared: the plain domain, or
    // with settings switched on the whole link with its parameters, so it is
    // clear they go along. Only the leading https:// is left out.
    // Runs on every edit, so touch the DOM only when the URL actually changed
    refreshShareLink = function() {
      var url = shareUrl();
      if (linkEl.getAttribute('href') === url) return;
      linkEl.setAttribute('href', url);
      linkEl.textContent = decodeURIComponent(url.replace(/^https?:\/\//, '').replace(/\/(?=\?|$)/, ''));
    };
    refreshShareLink();
    withSettings.addEventListener('change', refreshShareLink);

    var toast = document.getElementById('toast');
    var toastTimer = null;
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function() { toast.classList.remove('show'); }, 2200);
    }

    // execCommand fallback covers older iOS and any non-secure context, where
    // navigator.clipboard is undefined.
    function legacyCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    function copyLink() {
      var url = shareUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function() {
          showToast(t('linkCopied'));
        }, function() {
          showToast(legacyCopy(url) ? t('linkCopied') : t('copyFailed'));
        });
      } else {
        showToast(legacyCopy(url) ? t('linkCopied') : t('copyFailed'));
      }
    }

    document.getElementById('link-copy').addEventListener('click', copyLink);

    // Share is always offered. It opens the system share sheet where there is
    // one (phones, Safari, recent Chrome); a browser without it (e.g. Firefox on
    // a computer) copies the link instead, so the button never just vanishes.
    var shareBtn = document.getElementById('link-send');
    shareBtn.addEventListener('click', function() {
      if (!navigator.share) { copyLink(); return; }
      navigator.share({
        title: 'Peptide Dose Calculator',
        text: t('shareText'),
        url: shareUrl()
      }).catch(function() { /* user dismissed the sheet */ });
    });

    // Tapping the link itself copies rather than reloading the page we are on
    linkEl.addEventListener('click', function(e) {
      e.preventDefault();
      copyLink();
    });
  })();

  renderAll();
});
