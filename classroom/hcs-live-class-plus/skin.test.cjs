const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const day = fs.readFileSync(path.join(__dirname, 'assets/hcs-live-class-day.svg'), 'utf8');
const bright = fs.readFileSync(path.join(__dirname, 'assets/hcs-live-class-bright.svg'), 'utf8');
const sparkCss = fs.readFileSync(path.join(__dirname, 'skins/spark.css'), 'utf8');
const sparkJs = fs.readFileSync(path.join(__dirname, 'skins/spark.js'), 'utf8');
const registry = fs.readFileSync(path.join(__dirname, 'skins/registry.js'), 'utf8');
const loader = fs.readFileSync(path.join(__dirname, 'skins/loader.js'), 'utf8');
const sparkPack = sparkCss + '\n' + sparkJs;

test('default document does not set a skin attribute', function () {
  assert.match(html, /<html lang="en">/);
  assert.doesNotMatch(html, /<html[^>]*data-skin=/);
});

test('Bright mark stays the default mast image', function () {
  assert.match(html, /class="studio-mark-default" src="assets\/hcs-live-class-bright\.svg\?v=20261031b" alt="HCS Live Class" width="380" height="86"/);
  assert.match(html, /class="studio-mark-day" src="assets\/hcs-live-class-day\.svg\?v=20261101c" alt="HCS Live Class" width="380" height="86"/);
  assert.doesNotMatch(html, /plus-badge/);
  assert.doesNotMatch(html, />\s*Live Class \+\s*</);
});

test('Skin control is on the toolbar and persists in localStorage', function () {
  assert.match(html, /aria-label="Skin"/);
  assert.match(html, /id="btnSkinDefault"[^>]*>Default</);
  assert.match(html, /id="btnSkinMinimalist"[^>]*>Minimalist</);
  assert.match(html, /id="btnSkinDefault"[\s\S]*id="btnSkinMinimalist"[\s\S]*data-hcs-skin="mount"/);
  assert.doesNotMatch(html, /id="btnSkinSpark"/);
  assert.match(registry, /id:\s*'spark'/);
  assert.match(registry, /label:\s*'Spark'/);
  assert.match(registry, /buttonId:\s*'btnSkinSpark'/);
  assert.match(loader, /class="skin-choice"/);
  assert.match(html, /hcsLiveClassPlus_skin_v1/);
  assert.match(html, /savedSkin === "minimalist"/);
  assert.match(html, /HcsSkinRegistry\.known\(savedSkin\)/);
  assert.match(html, /setAttribute\("data-skin", savedSkin\)/);
  assert.match(loader, /setAttribute\('data-skin', skin\)/);
  assert.match(loader, /removeAttribute\('data-skin'\)/);
  assert.match(html, /src="spark-fire\.js"/);
  assert.match(html, /src="skins\/registry\.js"/);
  assert.match(html, /data-hcs-skin="boot"/);
  assert.match(html, /data-hcs-skin="packs"/);
  assert.match(html, /data-hcs-skin="wire"/);
  assert.doesNotMatch(html, /skins\/spark\.(?:css|js)/);
});

test('Minimalist overrides are gated and use the approved tokens', function () {
  assert.match(html, /html\[data-skin="minimalist"\]/);
  assert.match(html, /--skin-bg: #fff/);
  assert.match(html, /--skin-line: #e2e8f0/);
  assert.match(html, /--skin-text: #0f172a/);
  assert.match(html, /--skin-muted: #64748b/);
  assert.match(html, /--skin-accent: #2a8fad/);
  const root = html.slice(html.indexOf(':root {'), html.indexOf('body {'));
  assert.doesNotMatch(root, /--skin-/);
});

test('Day logo is the indigo-to-teal mark', function () {
  assert.match(day, /viewBox="6 16 380 86"/);
  assert.match(day, /font-size="44"/);
  assert.match(day, /y="50"/);
  assert.match(day, /y="100"/);
  assert.match(day, /#818cf8/);
  assert.match(day, /#2a8fad/);
  assert.match(day, /#334155/);
  assert.match(day, /HCS Live Class/);
  assert.match(day, /id="logoPlus"/);
  assert.match(bright, /id="logoPlus"/);
  assert.match(bright, />HCS</);
  assert.match(bright, />Live Class</);
  assert.doesNotMatch(day, /Live Class \+/);
  assert.doesNotMatch(bright, /Live Class \+/);
  assert.doesNotMatch(day, /#22d3ee/);
  assert.doesNotMatch(day, /#f8fafc/);
});

test('Spark keeps Bright and leaves Day on Minimalist', function () {
  assert.match(sparkCss, /html\[data-skin="spark"\] \.studio-mark img\.studio-mark-default \{\s*display: block;/);
  assert.match(sparkCss, /html\[data-skin="spark"\] \.studio-mark img\.studio-mark-day \{\s*display: none;/);
  assert.match(html, /html\[data-skin="minimalist"\] \.studio-mark img\.studio-mark-day \{\s*display: block;/);
  assert.match(html, /html:not\(\[data-skin\]\) #btnSkinDefault/);
  assert.doesNotMatch(html, /html:not\(\[data-skin="minimalist"\]\) #btnSkinDefault/);
});

test('Spark burst is the +pts path only', function () {
  assert.match(sparkJs, /delta > 0 && document\.documentElement\.getAttribute\('data-skin'\) === 'spark'/);
  assert.match(sparkJs, /className: 'score-burst'/);
  assert.match(html, /floatEl\.className = packFloat\.className/);
  assert.match(html, /floatEl\.className = 'score-float '/);
  assert.match(html, /packFloat \? packFloat\.ms : 950/);
  assert.match(html, /@keyframes floatUpFade/);
  assert.doesNotMatch(html, /floatEl\.className = 'score-burst'/);
});

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function walkCssRules(css, fn) {
  var s = stripCssComments(css);
  var i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    if (s[i] === '@') {
      var brace = s.indexOf('{', i);
      var semi = s.indexOf(';', i);
      if (brace === -1 || (semi !== -1 && semi < brace)) {
        i = semi === -1 ? s.length : semi + 1;
        continue;
      }
      var header = s.slice(i, brace).trim();
      var depth = 1;
      var j = brace + 1;
      while (j < s.length && depth) {
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      var body = s.slice(brace + 1, j - 1);
      if (/^@keyframes\b/.test(header)) fn(header, body, true);
      else if (/^@media\b/.test(header)) walkCssRules(body, fn);
      i = j;
      continue;
    }
    var open = s.indexOf('{', i);
    if (open === -1) break;
    var selector = s.slice(i, open).trim();
    var depth2 = 1;
    var k = open + 1;
    while (k < s.length && depth2) {
      if (s[k] === '{') depth2++;
      else if (s[k] === '}') depth2--;
      k++;
    }
    fn(selector, s.slice(open + 1, k - 1), false);
    i = k;
  }
}

test('Default and Minimalist never inherit Spark fire, burst, or tiers', function () {
  var coreCss = html.slice(html.indexOf('<style>'), html.lastIndexOf('</style>'));
  assert.doesNotMatch(coreCss, /score-burst|spark-tier|spark-fire|sparkBurst|sparkRing|emberPulse/);
  assert.match(coreCss, /html\[data-skin="spark"\] #studioToolbar button\.tb-icon-btn/);
  var css = sparkCss;
  var sawBurst = false;
  var sawBurstShown = false;
  var sawTier = false;
  var sawFire = false;
  var sawHide = false;
  walkCssRules(css, function (selector, body, isKeyframes) {
    var blob = selector + body;
    var sparkToken = /score-burst|spark-tier|spark-fire|sparkBurst|sparkRing|emberPulse/;
    if (isKeyframes) {
      if (sparkToken.test(blob)) {
        assert.match(selector, /@keyframes\s+(sparkBurst|sparkRing|emberPulse)\b/);
      }
      return;
    }
    if (!sparkToken.test(blob)) return;
    if (selector.indexOf('html[data-skin="spark"]') !== -1) {
      assert.equal(selector.indexOf('html[data-skin="minimalist"]'), -1);
      if (/score-burst/.test(selector)) sawBurst = true;
      if (selector.replace(/\s+/g, ' ').trim() === 'html[data-skin="spark"] .score-burst' && /display:\s*block/.test(body)) {
        sawBurstShown = true;
      }
      if (/spark-tier-1/.test(selector)) sawTier = true;
      if (/spark-fire/.test(selector)) sawFire = true;
      return;
    }
    sawHide = true;
    assert.doesNotMatch(selector, /minimalist|sparkBurst|sparkRing|emberPulse/);
    assert.match(selector, /\.spark-tier-badge/);
    assert.match(selector, /\.spark-fire/);
    assert.match(selector, /\.spark-fire-mini/);
    assert.match(selector, /\.score-burst/);
    assert.equal(body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ''), 'display:none;');
  });
  assert.equal(sawBurst, true);
  assert.equal(sawBurstShown, true);
  assert.equal(sawTier, true);
  assert.equal(sawFire, true);
  assert.equal(sawHide, true);
  assert.match(sparkJs, />On fire</);
  assert.match(html, /family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700;800/);
  assert.equal((html.match(/fonts\.googleapis\.com/g) || []).length, 2);
});

test('Spark On fire is one continuous burn, and the mast mesh loops without a cut', function () {
  assert.doesNotMatch(sparkPack, /spark-flame f1|class="spark-flame"|sparkBarShine|sparkFlameFlicker|spark-ember/);
  assert.doesNotMatch(html, /spark-burn-sheet|spark-flame-wave|sparkMeshSlide/);
  assert.match(sparkJs, /class="spark-burn-sheet"/);
  assert.match(sparkJs, /class="spark-burn-halo"/);
  assert.match(sparkJs, /class="spark-flame-wave w2"/);
  assert.match(sparkJs, /class="spark-flame-wave"/);
  assert.match(sparkJs, /M0,36 C14,36 12,14 24,18/);
  assert.match(sparkCss, /html\[data-skin="spark"\] \.spark-burn-sheet \{/);
  assert.match(sparkCss, /html\[data-skin="spark"\] \.spark-tier-badge \{[\s\S]*?top: -12px;\s*left: -10px;/);
  assert.doesNotMatch(sparkCss, /html\[data-skin="spark"\] \.spark-tier-badge \{[\s\S]*?right: -10px;/);
  assert.match(sparkCss, /html\[data-skin="spark"\] #studioHeader::before \{[\s\S]*?background-size: 200% 100%;[\s\S]*?animation: sparkMeshSlide 3\.6s linear infinite;/);
  assert.match(sparkCss, /html\[data-skin="spark"\] #studioHeader::after \{[\s\S]*?background-size: 200% 100%;[\s\S]*?animation: sparkMeshSlide 5\.4s linear infinite reverse;/);
  assert.match(sparkCss, /@keyframes sparkMeshSlide \{\s*0% \{ background-position: 0% 0; \}\s*100% \{ background-position: 100% 0; \}\s*\}/);
  assert.match(sparkJs, /querySelector\('\.spark-burn-sheet'\)/);
  assert.doesNotMatch(sparkCss, /rgba\(255, 179, 0, 0\.22\) 50%,\s*rgba\(255, 45, 149, 0\.18\) 50%/);
  var meshCss = sparkCss;
  var meshRules = {};
  walkCssRules(meshCss, function (selector, body, isKeyframes) {
    if (isKeyframes) return;
    if (selector === 'html[data-skin="spark"] #studioHeader::before' || selector === 'html[data-skin="spark"] #studioHeader::after') {
      meshRules[selector] = body;
    }
  });
  ['html[data-skin="spark"] #studioHeader::before', 'html[data-skin="spark"] #studioHeader::after'].forEach(function (selector) {
    var stops = (meshRules[selector].match(/rgba?\([^)]+\)\s+[\d.]+%/g) || []).map(function (token) {
      var parts = token.match(/^(rgba?\([^)]+\))\s+([\d.]+)%$/);
      return { color: parts[1].replace(/\s+/g, ''), pos: Number(parts[2]) };
    });
    assert.ok(stops.length >= 3, selector);
    function colorsAt(pos) {
      return stops.filter(function (stop) { return stop.pos === pos; }).map(function (stop) { return stop.color; });
    }
    var edge = colorsAt(0);
    assert.deepEqual(edge, colorsAt(50));
    assert.deepEqual(edge, colorsAt(100));
    assert.equal(edge.length, 1);
    stops.forEach(function (stop) {
      if (stop.pos > 50) return;
      var twin = colorsAt(stop.pos + 50);
      if (stop.pos === 0) assert.deepEqual(twin, edge);
      else assert.deepEqual(twin, [stop.color]);
    });
  });
  walkCssRules(sparkCss, function (selector, body, isKeyframes) {
    if (isKeyframes) return;
    if (!/spark-burn|sparkMeshSlide|sparkBurnFlicker|sparkBurnCore/.test(selector + body)) return;
    assert.match(selector, /html\[data-skin="spark"\]/);
    assert.equal(selector.indexOf('html[data-skin="minimalist"]'), -1);
  });
});

test('Tidy, Assign, Clear, Group, and Snap chrome stay on the Default master', function () {
  assert.match(html, /id="btnQuickAddGroup"[\s\S]*id="btnTidyLayout"[\s\S]*id="btnOpenGroupModal"/);
  assert.match(html, /id="btnTidyLayout"[^>]*class="[^"]*tb-icon-btn/);
  assert.match(html, /id="btnTidyLayout"[^>]*data-tip="Tidy Desks"/);
  assert.match(html, /id="btnTidyLayout"[^>]*aria-label="Tidy Desks"/);
  assert.match(html, /id="btnTidyLayout"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/button>/);
  assert.doesNotMatch(html, /id="btnTidyLayout"[\s\S]{0,220}📐/);
  assert.match(html, /id="btnOpenGroupModal"[^>]*class="[^"]*tb-icon-btn/);
  assert.match(html, /id="btnOpenGroupModal"[^>]*data-tip="Manage Groups"/);
  assert.match(html, /id="btnOpenGroupModal"[^>]*aria-label="Manage Groups"/);
  assert.match(html, /id="btnOpenGroupModal"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/button>/);
  assert.doesNotMatch(html, /id="btnOpenGroupModal"[\s\S]{0,220}🛡️/);
  assert.match(html, /#btnTidyLayout \{\s*background-color: #e0f2fe;\s*color: #0369a1;\s*border: 1px solid #7dd3fc;/);
  assert.match(html, /aria-label="Assign Groups">\s*<span id="groupBrushBtnLabel">Assign<\/span>/);
  assert.doesNotMatch(html, /id="btnToggleGroupBrush"[\s\S]{0,400}🎨/);
  assert.match(html, /id="btnClearGroups"[^>]*class="[^"]*tb-icon-btn/);
  assert.match(html, /id="btnClearGroups"[^>]*data-tip="Clear Group Assignments"/);
  assert.match(html, /id="btnClearGroups"[^>]*aria-label="Clear Groups"/);
  assert.match(html, /id="btnClearGroups"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/button>/);
  assert.match(html, /aria-label="Cluster by Groups"[^>]*>Groups<\/button>/);
  assert.doesNotMatch(html, /id="btnToggleSnapGrid"[\s\S]{0,280}📏/);
  assert.doesNotMatch(html, /data-layout="groupClusters"[\s\S]{0,280}🧲/);
  assert.match(html, /id="studioToolbarRow"[^>]*flex flex-wrap/);
  assert.match(html, /studio-band-label">REGISTER<\/span>[\s\S]*studio-band-label">HISTORY<\/span>[\s\S]*studio-band-label">SEATING<\/span>[\s\S]*studio-band-label">SCORES<\/span>[\s\S]*studio-band-label">SKIN<\/span>/);
  assert.doesNotMatch(html, /studioToolbarRow[^>]*>[\s\S]*flex-nowrap/);
  assert.match(html, /id="applyGridModal"/);
  assert.match(html, /id="applyGridTitle"[^>]*>Apply a fresh grid\?<\/h3>/);
  assert.match(html, /This wipes the current desk positions and builds a fresh /);
  assert.match(html, /addEventListener\('click', requestApplyCustomGrid\)/);
  assert.match(html, /addEventListener\('click', tidyCurrentLayout\)/);
  var css = html.slice(html.indexOf('<style>'), html.lastIndexOf('</style>'));
  walkCssRules(css, function (selector, body, isKeyframes) {
    if (isKeyframes) return;
    if (!/btnTidyLayout|applyGridModal|btnConfirmApplyGrid|btnCancelApplyGrid/.test(selector)) return;
    assert.equal(selector.indexOf('html[data-skin="spark"]'), -1, selector);
    if (/btnTidyLayout/.test(selector)) {
      assert.equal(selector.indexOf('html[data-skin="minimalist"]'), -1, selector);
    }
  });
  assert.match(html, /html\[data-skin="minimalist"\] #btnCancelApplyGrid/);
  assert.match(html, /html\[data-skin="minimalist"\] #btnConfirmApplyGrid/);
  assert.match(html, /html\[data-skin="minimalist"\] #applyGridModal \.shadow-2xl/);
  assert.match(html, /html\[data-skin="minimalist"\] #studioToolbarRow button/);
  assert.match(html, /#studioToolbarRow button,[\s\S]*?#groupBrushBar button \{[\s\S]*?border-width: 1px/);

  assert.match(sparkCss, /html\[data-skin="spark"\] #studioToolbarRow button/);
});
