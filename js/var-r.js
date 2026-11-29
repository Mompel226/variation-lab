/* ============================================================
   var-r.js — real R for station 10, "Plot variation in R" (webR v0.6.0, the version Learn R pins; 28 Nov 2026).
   Daniel, 28 Nov 2026: "maybe some embedded R code ... teach the students how to make plots with variation ... R is just
   something extra ... very useful for next year when they do IA".
   - R is downloaded only when a pupil first presses Run in R (about 20 s the first time; the browser keeps it), never
     when the lab opens: a pupil who never uses the R box downloads nothing of R.
   - Nothing the pupil types leaves the tab: R runs in a Web Worker in this page. Only R itself comes from
     webr.r-wasm.org, and index.html's import map pins webr.mjs to its SHA-384: if that server ever sends a different
     file, the browser refuses it and the box says R could not start. The address is named only in index.html (its
     VarRModule, a module script the import map governs: tools/status.mjs 3f); a new webR version changes it in BOTH
     places there (the import map and VarRModule) and needs a new hash:
       curl -s <address> | openssl dgst -sha384 -binary | openssl base64 -A
   - GitHub Pages cannot send the headers webR prefers, so webR uses its PostMessage channel, which cannot stop a run
     part way: a run longer than LIMIT_MS closes R, and the next press starts it again (Learn R's js/r.js does the same).
   - When R cannot start, the pupil is told why at once (Learn R's reasons, shortened), and where else to use R.
   VarR.run(code, {w, h}) → Promise of {out: [{type: 'stdout'|'stderr', data, say}], images: [ImageBitmap], ok}
   VarR.on(fn)            fn(state, message): 'loading' | 'ready' | 'busy' | 'error'
   VarR.images(images, host) draws R's graphs into canvases in host
   ============================================================ */
(function (global) {
  'use strict';
  var LIMIT_MS = 20000;
  var webR = null, booting = null, queue = Promise.resolve(), listeners = [];
  var WHY = {
    browser: 'This browser is too old to run R. Try a newer browser, or install R on your own computer (below).',
    blocked: 'R could not be downloaded from webr.r-wasm.org. The network may block it: try again later, or at home.',
    slow: 'R is taking too long to download. Press Run in R to try again.',
    crash: 'R stopped unexpectedly. Press Run in R to start it again.'
  };
  function tell(state, msg) { listeners.forEach(function (f) { try { f(state, msg); } catch (e) { /* a box that is gone */ } }); }
  function problem(kind) { var e = new Error(WHY[kind]); e.kind = kind; return e; }
  function limit(p, ms, kind) {
    var t; return Promise.race([p, new Promise(function (res, rej) { t = setTimeout(function () { rej(problem(kind)); }, ms); })])
      .then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; });
  }
  function close() { try { if (webR) webR.close(); } catch (e) { /* already closed */ } webR = null; booting = null; }

  /* each line of the pupil's code runs on its own, so the lines before a mistake still show their answers, and a
     mistake is reported in words (Learn R's .lr_run, shortened) */
  var RUNNER = [
    '.vr_ok <- TRUE',
    '.vr_run <- function(code) {',
    '  .vr_ok <<- FALSE',
    '  exprs <- tryCatch(parse(text = code, keep.source = FALSE), error = function(e) {',
    '    message("R could not read your code. Check the brackets, commas and quotation marks.\\n", conditionMessage(e)); NULL })',
    '  if (is.null(exprs)) return(invisible(FALSE))',
    '  env <- new.env(parent = globalenv())',
    '  for (e in exprs) {',
    '    ok <- tryCatch({ v <- withVisible(eval(e, env)); if (v$visible) print(v$value); TRUE },',
    '      error = function(err) { message("Error: ", conditionMessage(err)); FALSE })',
    '    if (!ok) return(invisible(FALSE))',
    '  }',
    '  .vr_ok <<- TRUE; invisible(TRUE)',
    '}'
  ].join('\n');

  function boot() {
    if (booting) return booting;
    if (typeof WebAssembly !== 'object' || typeof Worker !== 'function') return Promise.reject(problem('browser'));
    var first = true; try { first = !localStorage.getItem('variation-lab.r-visited'); } catch (e) { /* private mode */ }
    tell('loading', first ? 'Downloading R into this page. The first time takes about 20 seconds.' : 'Starting R…');
    var later = setTimeout(function () { tell('loading', 'Still downloading R. On a slow network this can take a minute or two.'); }, 25000);
    booting = limit(typeof global.VarRModule === 'function' ? global.VarRModule() : Promise.reject(problem('browser')), 150000, 'slow').catch(function (e) { throw e && e.kind ? e : problem('blocked'); })
      .then(function (m) { webR = new m.WebR(); return limit(webR.init(), 150000, 'slow'); })
      .then(function () { return webR.evalRVoid(RUNNER); })
      .then(function () {
        clearTimeout(later);
        try { localStorage.setItem('variation-lab.r-visited', '1'); } catch (e) { /* private mode */ }
        tell('ready', 'R is ready.');
      }, function (e) {
        clearTimeout(later); close();
        var k = (e && e.kind) || 'crash'; tell('error', WHY[k]); throw problem(k);
      });
    return booting;
  }

  /* what R's message means, in plain words, for the mistakes a pupil who types makes most often ('' for the others) */
  function hint(line) {
    var m, say = '';
    if ((m = line.match(/object '([^']+)' not found/))) say = 'R does not know the name ' + m[1] + '. Check its spelling. If it is a colour, it needs quotation marks: "' + m[1] + '".';
    else if ((m = line.match(/could not find function "([^"]+)"/))) say = 'R has no function called ' + m[1] + '. Check its spelling: capital letters matter.';
    else if ((m = line.match(/invalid color name '([^']+)'/))) say = 'R has no colour called ' + m[1] + '. Check its spelling, or try another colour.';
    else if (/unexpected end of input/.test(line)) say = 'A bracket ) is missing at the end of a line.';
    else if (/INCOMPLETE_STRING/.test(line)) say = 'A quotation mark is missing: each word needs one before it and one after it.';
    else if (/unexpected (symbol|string constant|numeric constant)/.test(line)) say = 'Just before the place that R shows, a comma or a quotation mark is missing.';
    else if (/unexpected '\)'/.test(line)) say = 'There is one bracket ) too many, or something is missing before it.';
    else if (/unexpected input/.test(line)) say = 'There is a sign that R cannot read. Delete it and type it again.';
    else if (/argument .+ is missing|unused argument/.test(line)) say = 'Check the commas and the names inside the brackets.';
    return say;
  }

  function capture(code, o) {
    return webR.objs.globalEnv.bind('.vr_code', code).then(function () { return new webR.Shelter(); }).then(function (shelter) {
      return shelter.captureR('.vr_run(.vr_code)', {
        withAutoprint: false, captureStreams: true, captureConditions: false,
        captureGraphics: { width: (o && o.w) || 480, height: (o && o.h) || 360, pointsize: (o && o.pt) || 15 }
      }).then(function (res) {
        var out = res.output.filter(function (x) { return x.type === 'stdout' || x.type === 'stderr'; })
          .map(function (x) { return x.type === 'stderr' ? { type: x.type, data: String(x.data), say: hint(String(x.data)) } : { type: x.type, data: x.data }; });
        shelter.purge();
        return webR.evalRBoolean('isTRUE(.vr_ok)').then(function (ok) { return { out: out, images: res.images || [], ok: ok }; });
      }, function (err) {
        shelter.purge();
        return { out: [{ type: 'stderr', data: 'Error: ' + String(err && err.message || err) }], images: [], ok: false };
      });
    });
  }

  function run(code, o) {
    var job = queue.then(function () { return boot(); }).then(function () {
      tell('busy', 'R is working…');
      return limit(capture(String(code), o), LIMIT_MS, 'long').then(function (r) { tell('ready', 'R is ready.'); return r; }, function (e) {
        if (e && e.kind === 'long') {
          close(); tell('ready', 'R was stopped.');
          return { out: [{ type: 'stderr', data: 'Your code ran for more than ' + (LIMIT_MS / 1000) + ' seconds, so R was stopped. Look for a line that never ends, then press Run in R again.' }], images: [], ok: false };
        }
        close(); tell('error', WHY.crash); throw problem('crash');
      });
    });
    queue = job.catch(function () {});
    return job;
  }

  /* R's graphs come at twice the size, for sharp screens: drawn at half that width */
  function images(list, host) {
    list.forEach(function (img) {
      var c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      c.className = 'vw__rimg';
      c.style.maxWidth = Math.round(img.width / 2) + 'px';
      c.getContext('2d').drawImage(img, 0, 0);
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', 'A graph drawn by R from your code');
      host.appendChild(c);
    });
  }

  global.VarR = { run: run, images: images, on: function (f) { listeners.push(f); }, WHY: WHY };
})(window);
