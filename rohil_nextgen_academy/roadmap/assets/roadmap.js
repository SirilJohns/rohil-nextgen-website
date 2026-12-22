(function (window, document) {
  "use strict";

  var VALID_COURSE_SLUGS = [
    "java-fullstack",
    "python-fullstack",
    "mern-stack",
    "web-development",
    "backend-development",
    "android-development",
    "flutter-development",
    "ui-ux-design",
    "graphic-design",
    "data-analytics",
    "data-science",
    "artificial-intelligence",
    "machine-learning",
    "generative-ai",
    "cyber-security",
    "cloud-computing",
    "devops",
    "digital-marketing",
    "salesforce-development",
    "software-testing",
    "game-development"
  ];

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var ROADMAP_BASE_URL = (function () {
    var current = document.currentScript;
    if (current && current.src) {
      return current.src.replace(/assets\/roadmap\.js(?:\?.*)?$/i, "");
    }
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && /assets\/roadmap\.js(?:\?.*)?$/i.test(scripts[i].src)) {
        return scripts[i].src.replace(/assets\/roadmap\.js(?:\?.*)?$/i, "");
      }
    }
    return "";
  })();

  function resolveCourseSlug() {
    var params = new URLSearchParams(window.location.search || "");
    var fromQuery = params.get("course") || params.get("id") || params.get("slug");
    if (fromQuery) {
      return String(fromQuery).trim().toLowerCase();
    }

    var rawHash = (window.location.hash || "").replace(/^#/, "").trim();
    if (rawHash) {
      if (rawHash.indexOf("=") !== -1) {
        var hashParams = new URLSearchParams(rawHash);
        var fromHashParam = hashParams.get("course") || hashParams.get("id") || hashParams.get("slug");
        if (fromHashParam) {
          return String(fromHashParam).trim().toLowerCase();
        }
      } else {
        return rawHash.toLowerCase();
      }
    }

    var pathParts = (window.location.pathname || "")
      .replace(/\/+$/, "")
      .split("/")
      .filter(Boolean);
    var lastPart = pathParts.length ? pathParts[pathParts.length - 1].replace(/\.html$/i, "").toLowerCase() : "";
    if (lastPart && lastPart !== "roadmap" && lastPart !== "index") {
      return lastPart;
    }

    return "";
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function buildDesktopGeometry(stageCount) {
    var width = 1100;
    var startY = 55;
    var firstPinY = 175;
    var stepY = stageCount === 8 ? 206 : 210;
    var pins = [];

    for (var i = 0; i < stageCount; i++) {
      var side = i % 2 === 0 ? "left" : "right";
      var x = side === "left" ? 400 : 700;
      var y = firstPinY + i * stepY;
      if (stageCount === 8 && i === 7) y = 1615;
      pins.push({ x: x, y: y, side: side });
    }

    var lastPin = pins[pins.length - 1];
    var endY = stageCount === 8 ? 1715 : lastPin.y + 100;
    var height = endY + 45;

    var dParts = [
      "M 550 " + startY,
      "C 550 105, " + pins[0].x + " 95, " + pins[0].x + " " + pins[0].y
    ];

    for (var j = 0; j < pins.length - 1; j++) {
      var a = pins[j];
      var b = pins[j + 1];
      var midY = (a.y + b.y) / 2;
      dParts.push("C " + a.x + " " + midY + ", " + b.x + " " + midY + ", " + b.x + " " + b.y);
    }

    dParts.push(
      "C " + lastPin.x + " " + (lastPin.y + 65) + ", 550 " + (endY - 50) + ", 550 " + endY
    );

    return {
      width: width,
      height: height,
      pathD: dParts.join(" "),
      pins: pins.map(function (p) {
        return {
          x: p.x,
          y: p.y,
          xPct: (p.x / width) * 100,
          yPct: (p.y / height) * 100,
          side: p.side
        };
      })
    };
  }

  function showCourseError(slug) {
    var errEl = document.getElementById("jrCourseError");
    var shellEl = document.getElementById("jrRoadmapShell");
    if (shellEl) shellEl.hidden = true;
    if (errEl) {
      errEl.hidden = false;
      var p = errEl.querySelector("p");
      if (p) {
        p.textContent = slug
          ? 'No roadmap matched "' + slug + '". Choose any of our 21 technology career paths below.'
          : "No course ID was provided in the URL. Choose any of our 21 technology career paths below.";
      }
    }
    document.title = "Roadmap Not Found - Rohil NextGen";
  }

  function applyCourseMetadata(courseData) {
    var pageTitle = courseData.title + " - Rohil NextGen, Virudhunagar";
    document.title = pageTitle;

    var descMeta = document.getElementById("jrMetaDescription");
    var ogTitle = document.getElementById("jrOgTitle");
    var ogDesc = document.getElementById("jrOgDescription");
    var ogUrl = document.getElementById("jrOgUrl");
    var twTitle = document.getElementById("jrTwitterTitle");
    var twDesc = document.getElementById("jrTwitterDescription");
    var canonical = document.getElementById("jrCanonicalLink");

    var fullUrl =
      "https://www.rohilnextgen.com/roadmap/roadmap.html?course=" + encodeURIComponent(courseData.slug);
    if (descMeta) descMeta.setAttribute("content", courseData.subtitle);
    if (ogTitle) ogTitle.setAttribute("content", courseData.title + " - Rohil NextGen");
    if (ogDesc) ogDesc.setAttribute("content", courseData.subtitle);
    if (ogUrl) ogUrl.setAttribute("content", fullUrl);
    if (twTitle) twTitle.setAttribute("content", courseData.title + " - Rohil NextGen");
    if (twDesc) twDesc.setAttribute("content", courseData.subtitle);
    if (canonical) canonical.setAttribute("href", fullUrl);

    var heroIcon = document.getElementById("jrHeroIcon");
    var heroHeading = document.getElementById("jrHeroHeading");
    var heroSubtitle = document.getElementById("jrHeroSubtitle");
    var heroHighlights = document.getElementById("jrHeroHighlights");
    var bannerSection = document.getElementById("jrBannerSection");
    var bannerImg = document.getElementById("jrHeroBannerImg");

    if (bannerSection && bannerImg && courseData.bannerImage) {
      var siteRootUrl = ROADMAP_BASE_URL ? ROADMAP_BASE_URL.replace(/roadmap\/$/i, "") : "../";
      var encodedBanner = String(courseData.bannerImage)
        .split("/")
        .map(encodeURIComponent)
        .join("/");
      bannerImg.src = siteRootUrl + encodedBanner;
      bannerImg.alt = courseData.bannerAlt || courseData.courseName + " Learning Roadmap Banner";
      bannerImg.style.objectPosition = courseData.bannerPosition || "center center";
      bannerSection.hidden = false;
    } else if (bannerSection) {
      bannerSection.hidden = true;
    }

    if (heroIcon && courseData.heroIcon) heroIcon.className = courseData.heroIcon;
    if (heroHeading) heroHeading.textContent = courseData.title;
    if (heroSubtitle) heroSubtitle.textContent = courseData.subtitle;
    if (heroHighlights && Array.isArray(courseData.highlights)) {
      heroHighlights.innerHTML = courseData.highlights
        .map(function (h) {
          return (
            '<span class="jr-highlight-chip">' +
              '<i class="' + escapeHtml(h.icon) + '" aria-hidden="true"></i>' +
              "<span>" + escapeHtml(h.label) + "</span>" +
            "</span>"
          );
        })
        .join("");
    }
  }

  function initRoadmapExperience(courseData) {
    var stages = courseData.stages || [];
    if (!stages.length) {
      showCourseError(courseData.slug);
      return;
    }

    var geom = buildDesktopGeometry(stages.length);

    var quickNav = document.getElementById("jrStageNav");
    var walkStatusEl = document.getElementById("jrWalkStatus");
    var walkerLayerEl = document.getElementById("jrWalkerLayer");
    var walkerEl = document.getElementById("jrWalker");
    var canvas = document.getElementById("jrRoadCanvas");
    var roadSvgDesktop = document.getElementById("jrRoadSvgDesktop");
    var roadShadowPath = document.getElementById("jrRoadShadow");
    var roadAsphaltPath = document.getElementById("jrRoadAsphalt");
    var roadCenterLine = document.getElementById("jrRoadCenterLine");
    var travelersGroup = document.getElementById("jrTravelers");

    var mobileRoadFill = document.getElementById("jrMobileRoadFill");
    var mobileCenterLine = document.getElementById("jrMobileCenterLine");

    var modalBackdrop = document.getElementById("jrModalBackdrop");
    var modalCloseBtn = document.getElementById("jrModalClose");
    var modalStageIcon = document.getElementById("jrModalIcon");
    var modalStageBadge = document.getElementById("jrModalBadge");
    var modalPhaseBadge = document.getElementById("jrModalPhase");
    var modalTitle = document.getElementById("jrModalTitle");
    var modalDesc = document.getElementById("jrModalDesc");
    var modalStageFocus = document.getElementById("jrModalStageFocus");
    var modalTopicCount = document.getElementById("jrModalTopicCount");
    var modalTechList = document.getElementById("jrModalTechList");
    var modalExpandAllBtn = document.getElementById("jrExpandAllBtn");
    var modalTopicsList = document.getElementById("jrTopicsList");
    var modalSkillsSection = document.getElementById("jrModalSkillsSection");
    var modalSkillsList = document.getElementById("jrModalSkillsList");
    var modalProjectsSection = document.getElementById("jrModalProjectsSection");
    var modalProjectsList = document.getElementById("jrModalProjectsList");
    var outcomeSection = document.getElementById("jrFinalOutcomeSection");
    var outcomeHeading = document.getElementById("jrOutcomeHeading");
    var outcomeSummary = document.getElementById("jrOutcomeSummary");
    var outcomeCapabilities = document.getElementById("jrOutcomeCapabilities");
    var outcomeRoles = document.getElementById("jrOutcomeRoles");
    var modalPrevBtn = document.getElementById("jrModalPrev");
    var modalNextBtn = document.getElementById("jrModalNext");

    // Apply computed SVG road paths matching stage count
    if (canvas) {
      canvas.style.setProperty("--jr-road-aspect", geom.width + " / " + geom.height);
    }
    if (roadSvgDesktop) {
      roadSvgDesktop.setAttribute("viewBox", "0 0 " + geom.width + " " + geom.height);
    }
    if (roadShadowPath) roadShadowPath.setAttribute("d", geom.pathD);
    if (roadAsphaltPath) roadAsphaltPath.setAttribute("d", geom.pathD);
    if (roadCenterLine) roadCenterLine.setAttribute("d", geom.pathD);
    if (travelersGroup) {
      travelersGroup.innerHTML =
        '<circle r="7" fill="#D01031" stroke="#FFFFFF" stroke-width="2.5">' +
          '<animateMotion dur="16s" repeatCount="indefinite" path="' + escapeHtml(geom.pathD) + '" />' +
        "</circle>" +
        '<circle r="5.5" fill="#FFFFFF" stroke="#D01031" stroke-width="2">' +
          '<animateMotion dur="16s" begin="8s" repeatCount="indefinite" path="' + escapeHtml(geom.pathD) + '" />' +
        "</circle>";
    }

    var activeStageNum = 1;
    var walkerStopIndex = 0;
    var currentScrollProgress = 0;
    var currentPathLen = 0;
    var scrollRafId = 0;
    var scrollIdleTimer = 0;
    var lastScrollY = window.scrollY;
    var lastTravelDir = 1;
    var lastTriggerEl = null;
    var cachedCal = null;
    var SCROLL_IDLE_MS = 130;
    var reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function isMobileMode() {
      return window.innerWidth <= 860;
    }

    function getActivePathEl() {
      return isMobileMode() ? mobileRoadFill : roadAsphaltPath;
    }

    function calibrateStops() {
      var pathEl = getActivePathEl();
      if (!pathEl || typeof pathEl.getTotalLength !== "function" || !canvas) {
        return { pathEl: null, totalLen: 0, stops: [] };
      }

      var totalLen = pathEl.getTotalLength();
      var stops = [0];

      if (!isMobileMode()) {
        for (var i = 0; i < stages.length; i++) {
          var targetX = geom.pins[i].x;
          var targetY = geom.pins[i].y;
          var bestLen = 0;
          var bestDistSq = Infinity;

          for (var len = 0; len <= totalLen; len += 5) {
            var p = pathEl.getPointAtLength(len);
            var dx = p.x - targetX;
            var dy = p.y - targetY;
            var dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              bestLen = len;
            }
          }

          var lo = Math.max(0, bestLen - 5);
          var hi = Math.min(totalLen, bestLen + 5);
          for (var rLen = lo; rLen <= hi; rLen += 0.5) {
            var rp = pathEl.getPointAtLength(rLen);
            var rdx = rp.x - targetX;
            var rdy = rp.y - targetY;
            var rdSq = rdx * rdx + rdy * rdy;
            if (rdSq < bestDistSq) {
              bestDistSq = rdSq;
              bestLen = rLen;
            }
          }
          stops.push(bestLen);
        }
      } else {
        var canvasRect = canvas.getBoundingClientRect();
        var railHeight = Math.max(1, canvasRect.height - 52);
        for (var m = 0; m < stages.length; m++) {
          var pinEl = canvas.querySelector('.jr-pin[data-stage="' + stages[m].stage + '"]');
          if (!pinEl) {
            stops.push((totalLen * (m + 1)) / (stages.length + 1));
            continue;
          }
          var pinRect = pinEl.getBoundingClientRect();
          var pinCenterY = pinRect.top + pinRect.height / 2 - canvasRect.top;
          var svgTargetY = ((pinCenterY - 26) / railHeight) * 1200;

          var mBestLen = 0;
          var mBestDiff = Infinity;
          for (var ml = 0; ml <= totalLen; ml += 3) {
            var mp = pathEl.getPointAtLength(ml);
            var diff = Math.abs(mp.y - svgTargetY);
            if (diff < mBestDiff) {
              mBestDiff = diff;
              mBestLen = ml;
            }
          }
          stops.push(mBestLen);
        }
      }

      stops.push(totalLen);
      return { pathEl: pathEl, totalLen: totalLen, stops: stops };
    }

    function setWalkerState(mode) {
      if (!walkerEl) return;
      walkerEl.classList.remove("is-walking", "is-paused", "is-celebrating");
      if (mode === "walking") walkerEl.classList.add("is-walking");
      else if (mode === "celebrating") walkerEl.classList.add("is-celebrating");
      else walkerEl.classList.add("is-paused");
      walkerEl.setAttribute("data-walker-state", mode);
    }

    function updateRoadWalkerPin(stageNum) {
      if (!canvas) return;
      canvas.querySelectorAll(".jr-milestone").forEach(function (node) {
        var match = stageNum != null && Number(node.getAttribute("data-stage")) === stageNum;
        node.classList.toggle("is-walker-at", match);
      });
    }

    function getRenderedPointOnCanvas(pathEl, len, canvasRect) {
      var pt = pathEl.getPointAtLength(len);
      var mobile = isMobileMode();
      if (!mobile) {
        return {
          pt: pt,
          canvasX: (pt.x / geom.width) * canvasRect.width,
          canvasY: (pt.y / geom.height) * canvasRect.height,
          leftCss: (pt.x / geom.width) * 100 + "%"
        };
      }
      var railHeight = Math.max(1, canvasRect.height - 52);
      return {
        pt: pt,
        canvasX: pt.x,
        canvasY: 26 + (pt.y / 1200) * railHeight,
        leftCss: pt.x + "px"
      };
    }

    function positionWalkerAtLength(pathEl, len, totalLen, updateOrientation, travelDir) {
      if (!walkerEl || !pathEl || !canvas) return;
      var clampedLen = Math.max(0, Math.min(totalLen, len));
      var canvasRect = canvas.getBoundingClientRect();
      var layerRect = walkerLayerEl ? walkerLayerEl.getBoundingClientRect() : canvasRect;
      var pos = getRenderedPointOnCanvas(pathEl, clampedLen, canvasRect);
      var mobile = isMobileMode();

      walkerEl.style.left = pos.leftCss;
      walkerEl.style.top = canvasRect.top + pos.canvasY - layerRect.top + "px";

      var prevLen = Math.max(0, clampedLen - 3);
      var nextLen = Math.min(totalLen, clampedLen + 3);
      var p1 = pathEl.getPointAtLength(prevLen);
      var p2 = pathEl.getPointAtLength(nextLen);
      var dirSign = travelDir === -1 ? -1 : 1;
      var vx = (p2.x - p1.x) * dirSign;
      var vy = (p2.y - p1.y) * dirSign;
      if (mobile) {
        vy = vy * (Math.max(1, canvasRect.height - 52) / 1200);
      }

      var tangentAngleDeg = Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
      walkerEl.setAttribute("data-tangent-deg", String(tangentAngleDeg));

      if (updateOrientation) {
        if (vx < -0.15) {
          walkerEl.classList.add("is-facing-left");
          walkerEl.classList.remove("is-facing-right");
        } else if (vx > 0.15) {
          walkerEl.classList.remove("is-facing-left");
          walkerEl.classList.add("is-facing-right");
        }
        var tiltDeg = Math.max(
          -10,
          Math.min(10, ((Math.atan2(vx, Math.max(1, Math.abs(vy))) * 180) / Math.PI) * 0.22)
        );
        walkerEl.style.setProperty("--jr-tilt", tiltDeg.toFixed(1) + "deg");
      }

      walkerEl.setAttribute("data-path-len", String(Math.round(clampedLen)));
      walkerEl.setAttribute("data-svg-x", String(Math.round(pos.pt.x)));
      walkerEl.setAttribute("data-svg-y", String(Math.round(pos.pt.y)));
    }

    function updateWalkStatusText(text) {
      if (!walkStatusEl) return;
      var spanEl = walkStatusEl.querySelector("span");
      if (spanEl) spanEl.textContent = text;
    }

    function getScrollProgress() {
      if (!canvas || !cachedCal || !cachedCal.pathEl) return 0;
      var canvasRect = canvas.getBoundingClientRect();
      var canvasTopDoc = window.scrollY + canvasRect.top;
      var startPos = getRenderedPointOnCanvas(cachedCal.pathEl, 0, canvasRect);
      var endPos = getRenderedPointOnCanvas(cachedCal.pathEl, cachedCal.totalLen, canvasRect);

      var centerY = window.innerHeight * 0.5;
      var maxDocScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      var startScrollY = Math.max(0, canvasTopDoc + startPos.canvasY - centerY);
      var endScrollY = Math.min(maxDocScroll, canvasTopDoc + endPos.canvasY - centerY);

      if (endScrollY <= startScrollY + 40) {
        endScrollY = Math.min(maxDocScroll, canvasTopDoc + canvasRect.height - centerY);
        startScrollY = Math.max(0, Math.min(startScrollY, endScrollY - 100));
      }

      var span = Math.max(1, endScrollY - startScrollY);
      return Math.max(0, Math.min(1, (window.scrollY - startScrollY) / span));
    }

    function getMilestoneStopForLength(stops, len) {
      if (!stops || stops.length < 2) return 0;
      if (len >= stops[stops.length - 1] - 25) return stops.length - 1;
      for (var i = stages.length; i >= 1; i--) {
        if (len >= stops[i] - 45) return i;
      }
      return 0;
    }

    function applyScrollWalkerState(isMovingNow, travelDir) {
      if (!cachedCal || !cachedCal.pathEl || !cachedCal.stops.length) return;

      var prevLen = currentPathLen;
      currentScrollProgress = getScrollProgress();
      currentPathLen = currentScrollProgress * cachedCal.totalLen;
      var movedAlongRoad = Math.abs(currentPathLen - prevLen) > 0.2;
      var activelyWalking = isMovingNow && movedAlongRoad && !reducedMotion;

      walkerStopIndex = getMilestoneStopForLength(cachedCal.stops, currentPathLen);
      var goalReached = currentScrollProgress >= 0.995 || walkerStopIndex === cachedCal.stops.length - 1;
      var pctLabel = Math.round(currentScrollProgress * 100);

      positionWalkerAtLength(
        cachedCal.pathEl,
        currentPathLen,
        cachedCal.totalLen,
        activelyWalking,
        travelDir
      );

      if (walkerEl) {
        walkerEl.setAttribute("data-scroll-progress", String(pctLabel));
      }

      if (walkerStopIndex >= 1 && walkerStopIndex <= stages.length) {
        updateRoadWalkerPin(walkerStopIndex);
      } else if (goalReached) {
        updateRoadWalkerPin(stages.length);
      } else {
        updateRoadWalkerPin(null);
      }

      if (goalReached) {
        if (walkerEl) {
          walkerEl.style.setProperty("--jr-tilt", "0deg");
          walkerEl.classList.remove("is-facing-left");
          walkerEl.classList.add("is-facing-right");
        }
        setWalkerState("celebrating");
        updateWalkStatusText("Destination Reached: Career Ready! (100%)");
        return;
      }

      if (activelyWalking) {
        setWalkerState("walking");
      } else {
        if (walkerEl) walkerEl.style.setProperty("--jr-tilt", "0deg");
        setWalkerState("paused");
      }

      if (currentScrollProgress <= 0.005) {
        updateWalkStatusText("Scroll down to walk along the " + courseData.courseName + " roadmap");
      } else if (walkerStopIndex >= 1 && walkerStopIndex <= stages.length) {
        updateWalkStatusText(
          "Stage " +
            walkerStopIndex +
            " of " +
            stages.length +
            ": " +
            stages[walkerStopIndex - 1].shortTitle +
            " (" +
            pctLabel +
            "%)"
        );
      } else {
        updateWalkStatusText("Walking toward Stage 1 (" + pctLabel + "%)");
      }
    }

    function initScrollLinkedJourney() {
      cachedCal = calibrateStops();
      if (!cachedCal.pathEl || !cachedCal.stops.length) return;

      lastScrollY = window.scrollY;
      applyScrollWalkerState(false, 1);

      window.addEventListener(
        "scroll",
        function () {
          var nowY = window.scrollY;
          var dy = nowY - lastScrollY;
          if (Math.abs(dy) >= 0.5) {
            lastTravelDir = dy > 0 ? 1 : -1;
          }
          lastScrollY = nowY;

          if (!scrollRafId) {
            scrollRafId = window.requestAnimationFrame(function () {
              scrollRafId = 0;
              applyScrollWalkerState(true, lastTravelDir);
            });
          }

          if (scrollIdleTimer) {
            window.clearTimeout(scrollIdleTimer);
          }
          scrollIdleTimer = window.setTimeout(function () {
            scrollIdleTimer = 0;
            applyScrollWalkerState(false, lastTravelDir);
          }, SCROLL_IDLE_MS);
        },
        { passive: true }
      );
    }

    function animateRoadPaths() {
      var paths = [roadShadowPath, roadAsphaltPath, mobileRoadFill];
      paths.forEach(function (pathEl) {
        if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
        var length = Math.ceil(pathEl.getTotalLength());
        if (reducedMotion) {
          pathEl.style.strokeDasharray = "none";
          pathEl.style.strokeDashoffset = "0";
          return;
        }
        pathEl.style.strokeDasharray = String(length);
        pathEl.style.strokeDashoffset = String(length);
        pathEl.getBoundingClientRect();
        pathEl.classList.add("is-drawn");
      });

      if (reducedMotion) {
        if (roadCenterLine) roadCenterLine.classList.add("is-reduced");
        if (mobileCenterLine) mobileCenterLine.classList.add("is-reduced");
        if (travelersGroup) travelersGroup.style.display = "none";
      } else {
        window.setTimeout(function () {
          if (roadCenterLine) roadCenterLine.classList.add("is-active");
          if (mobileCenterLine) mobileCenterLine.classList.add("is-active");
        }, 700);
      }
    }

    function renderQuickNav() {
      if (!quickNav) return;
      quickNav.innerHTML = stages
        .map(function (st) {
          var isActive = st.stage === activeStageNum;
          return (
            '<button type="button" class="jr-jump-pill' +
            (isActive ? " is-active" : "") +
            '" data-stage="' +
            st.stage +
            '" aria-pressed="' +
            (isActive ? "true" : "false") +
            '">' +
              '<span class="jr-jump-num">' + st.stage + "</span>" +
              '<span class="jr-jump-text">' + escapeHtml(st.shortTitle) + "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    function renderMilestones() {
      if (!canvas) return;
      var milestonesHtml = stages
        .map(function (st, idx) {
          var pin = geom.pins[idx];
          var isActive = st.stage === activeStageNum;
          var techHtml = st.techIcons
            .map(function (tech) {
              return (
                '<span class="jr-tech-chip" title="' +
                escapeHtml(tech.name) +
                '">' +
                  '<i class="' + escapeHtml(tech.icon) + '" aria-hidden="true"></i>' +
                  "<span>" + escapeHtml(tech.name) + "</span>" +
                "</span>"
              );
            })
            .join("");

          var skillCount = Array.isArray(st.skills) ? st.skills.length : 0;
          var projCount = Array.isArray(st.projects) ? st.projects.length : 0;
          var metaParts = [st.topics.length + (st.topics.length === 1 ? " Topic" : " Topics")];
          if (skillCount) metaParts.push(skillCount + (skillCount === 1 ? " Skill" : " Skills"));
          if (projCount) metaParts.push(projCount + (projCount === 1 ? " Project" : " Projects"));

          return (
            '<div class="jr-milestone jr-milestone-' +
            escapeHtml(pin.side) +
            (isActive ? " is-active" : "") +
            '" data-stage="' +
            st.stage +
            '" style="--jr-x: ' +
            pin.xPct.toFixed(4) +
            "%; --jr-y: " +
            pin.yPct.toFixed(4) +
            "%; --stagger: " +
            idx +
            '">' +
              '<button type="button" class="jr-pin" data-stage="' +
              st.stage +
              '" aria-label="Open Stage ' +
              st.stage +
              ": " +
              escapeHtml(st.shortTitle) +
              '">' +
                '<span class="jr-pin-ring" aria-hidden="true"></span>' +
                '<span class="jr-pin-core">' +
                  '<i class="' + escapeHtml(st.stageIcon) + '" aria-hidden="true"></i>' +
                "</span>" +
                '<span class="jr-pin-number">' + st.stage + "</span>" +
              "</button>" +
              '<span class="jr-connector" aria-hidden="true"></span>' +
              '<button type="button" class="jr-card" data-stage="' +
              st.stage +
              '" aria-label="Explore Stage ' +
              st.stage +
              ": " +
              escapeHtml(st.shortTitle) +
              '">' +
                '<div class="jr-card-header">' +
                  '<span class="jr-stage-pill">Stage ' + st.stage + "</span>" +
                  '<span class="jr-phase-tag">' + escapeHtml(st.phase) + "</span>" +
                "</div>" +
                '<h2 class="jr-card-title">' + escapeHtml(st.shortTitle) + "</h2>" +
                '<p class="jr-card-desc">' + escapeHtml(st.description) + "</p>" +
                '<div class="jr-card-techs">' + techHtml + "</div>" +
                '<div class="jr-card-footer">' +
                  '<span class="jr-card-meta">' +
                    '<i class="fas fa-book-open" aria-hidden="true"></i> ' +
                    metaParts.join(" &middot; ") +
                  "</span>" +
                  '<span class="jr-card-cta">Explore <i class="fas fa-arrow-right" aria-hidden="true"></i></span>' +
                "</div>" +
              "</button>" +
            "</div>"
          );
        })
        .join("");

      canvas.insertAdjacentHTML("beforeend", milestonesHtml);
    }

    function updateActiveVisuals(stageNum) {
      activeStageNum = stageNum;
      if (quickNav) {
        quickNav.querySelectorAll(".jr-jump-pill").forEach(function (pill) {
          var match = Number(pill.getAttribute("data-stage")) === stageNum;
          pill.classList.toggle("is-active", match);
          pill.setAttribute("aria-pressed", match ? "true" : "false");
        });
      }
      if (canvas) {
        canvas.querySelectorAll(".jr-milestone").forEach(function (node) {
          var match = Number(node.getAttribute("data-stage")) === stageNum;
          node.classList.toggle("is-active", match);
        });
      }
    }

    function updateExpandAllLabel() {
      if (!modalExpandAllBtn || !modalTopicsList) return;
      var topicBtns = modalTopicsList.querySelectorAll(".jr-topic-toggle");
      var allExpanded =
        topicBtns.length > 0 &&
        Array.prototype.every.call(topicBtns, function (btn) {
          return btn.getAttribute("aria-expanded") === "true";
        });
      modalExpandAllBtn.textContent = allExpanded ? "Collapse All Topics" : "Expand All Topics";
      modalExpandAllBtn.setAttribute("data-state", allExpanded ? "expanded" : "collapsed");
    }

    function populateStageModal(stageObj) {
      if (!stageObj) return;
      if (modalStageIcon) {
        modalStageIcon.innerHTML =
          '<i class="' + escapeHtml(stageObj.stageIcon) + '" aria-hidden="true"></i>';
      }
      if (modalStageBadge) modalStageBadge.textContent = "STAGE " + stageObj.stage + " OF " + stages.length;
      if (modalPhaseBadge) modalPhaseBadge.textContent = stageObj.phase;
      if (modalTitle) modalTitle.textContent = stageObj.stageHeading;
      if (modalDesc) modalDesc.textContent = stageObj.description;
      if (modalStageFocus) modalStageFocus.textContent = stageObj.phase;
      var modalSkillCount = Array.isArray(stageObj.skills) ? stageObj.skills.length : 0;
      if (modalTopicCount) {
        modalTopicCount.textContent =
          stageObj.topics.length +
          (stageObj.topics.length === 1 ? " Topic" : " Topics") +
          (modalSkillCount ? " · " + modalSkillCount + (modalSkillCount === 1 ? " Skill" : " Skills") : "");
      }

      if (modalTechList) {
        modalTechList.innerHTML = stageObj.techIcons
          .map(function (tech) {
            return (
              '<span class="jr-modal-tech-chip">' +
                '<i class="' + escapeHtml(tech.icon) + '" aria-hidden="true"></i>' +
                "<span>" + escapeHtml(tech.name) + "</span>" +
              "</span>"
            );
          })
          .join("");
      }

      if (modalTopicsList) {
        modalTopicsList.innerHTML = stageObj.topics
          .map(function (topic, index) {
            var isOpen = index === 0;
            var bodyId = "jrTopicBody-" + stageObj.stage + "-" + index;
            var subsHtml = topic.subtopics
              .map(function (sub) {
                return (
                  '<li><i class="fas fa-check-circle" aria-hidden="true"></i><span>' +
                  escapeHtml(sub) +
                  "</span></li>"
                );
              })
              .join("");

            return (
              '<div class="jr-topic-item' +
              (isOpen ? " is-open" : "") +
              '">' +
                '<button type="button" class="jr-topic-toggle" aria-expanded="' +
                (isOpen ? "true" : "false") +
                '" aria-controls="' +
                bodyId +
                '">' +
                  '<span class="jr-topic-heading">' +
                    '<span class="jr-topic-index">' + (index + 1) + "</span>" +
                    '<span class="jr-topic-name">' + escapeHtml(topic.title) + "</span>" +
                  "</span>" +
                  '<i class="fas fa-chevron-down jr-topic-chevron" aria-hidden="true"></i>' +
                "</button>" +
                '<div class="jr-topic-body" id="' +
                bodyId +
                '"' +
                (isOpen ? "" : " hidden") +
                ">" +
                  '<ul class="jr-subtopic-list">' + subsHtml + "</ul>" +
                "</div>" +
              "</div>"
            );
          })
          .join("");
      }

      if (modalSkillsSection && modalSkillsList) {
        var skills = Array.isArray(stageObj.skills) ? stageObj.skills : [];
        if (skills.length) {
          modalSkillsList.innerHTML = skills
            .map(function (skill) {
              return (
                '<li><i class="fas fa-check" aria-hidden="true"></i><span>' +
                escapeHtml(skill) +
                "</span></li>"
              );
            })
            .join("");
          modalSkillsSection.hidden = false;
        } else {
          modalSkillsList.innerHTML = "";
          modalSkillsSection.hidden = true;
        }
      }

      if (modalProjectsSection && modalProjectsList) {
        var projects = Array.isArray(stageObj.projects) ? stageObj.projects : [];
        if (projects.length) {
          modalProjectsList.innerHTML = projects
            .map(function (proj) {
              return (
                '<div class="jr-project-card">' +
                  '<div class="jr-project-title"><i class="fas fa-folder-open" aria-hidden="true"></i><span>' +
                  escapeHtml(proj.title) +
                  "</span></div>" +
                  (proj.summary ? '<p class="jr-project-summary">' + escapeHtml(proj.summary) + "</p>" : "") +
                "</div>"
              );
            })
            .join("");
          modalProjectsSection.hidden = false;
        } else {
          modalProjectsList.innerHTML = "";
          modalProjectsSection.hidden = true;
        }
      }

      if (modalPrevBtn) {
        modalPrevBtn.disabled = stageObj.stage <= 1;
        modalPrevBtn.setAttribute("data-target-stage", String(stageObj.stage - 1));
      }
      if (modalNextBtn) {
        modalNextBtn.disabled = stageObj.stage >= stages.length;
        modalNextBtn.setAttribute("data-target-stage", String(stageObj.stage + 1));
      }

      updateExpandAllLabel();
    }

    function openStageModal(stageNum, triggerEl) {
      var stageObj = stages.find(function (s) {
        return s.stage === Number(stageNum);
      });
      if (!stageObj || !modalBackdrop) return;

      updateActiveVisuals(stageObj.stage);
      if (triggerEl) lastTriggerEl = triggerEl;
      populateStageModal(stageObj);

      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (modalTopicsList) modalTopicsList.scrollTop = 0;
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeStageModal() {
      if (!modalBackdrop || !modalBackdrop.classList.contains("is-open")) return;
      modalBackdrop.classList.remove("is-open");
      modalBackdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
    }

    if (quickNav) {
      quickNav.addEventListener("click", function (e) {
        var pill = e.target.closest(".jr-jump-pill");
        if (!pill) return;
        var stNum = Number(pill.getAttribute("data-stage"));
        var targetMilestone = canvas ? canvas.querySelector('.jr-milestone[data-stage="' + stNum + '"]') : null;
        if (targetMilestone) {
          targetMilestone.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "center"
          });
        }
        openStageModal(stNum, pill);
      });
    }

    if (canvas) {
      canvas.addEventListener("click", function (e) {
        var trigger = e.target.closest(".jr-pin, .jr-card");
        if (!trigger) return;
        openStageModal(Number(trigger.getAttribute("data-stage")), trigger);
      });
    }

    if (modalTopicsList) {
      modalTopicsList.addEventListener("click", function (e) {
        var toggle = e.target.closest(".jr-topic-toggle");
        if (!toggle) return;
        var item = toggle.closest(".jr-topic-item");
        var bodyId = toggle.getAttribute("aria-controls");
        var body = bodyId ? document.getElementById(bodyId) : null;
        var willOpen = toggle.getAttribute("aria-expanded") !== "true";

        toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (item) item.classList.toggle("is-open", willOpen);
        if (body) body.hidden = !willOpen;
        updateExpandAllLabel();
      });
    }

    if (modalExpandAllBtn) {
      modalExpandAllBtn.addEventListener("click", function () {
        if (!modalTopicsList) return;
        var shouldOpen = modalExpandAllBtn.getAttribute("data-state") !== "expanded";
        modalTopicsList.querySelectorAll(".jr-topic-item").forEach(function (item) {
          var toggle = item.querySelector(".jr-topic-toggle");
          var body = item.querySelector(".jr-topic-body");
          item.classList.toggle("is-open", shouldOpen);
          if (toggle) toggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
          if (body) body.hidden = !shouldOpen;
        });
        updateExpandAllLabel();
      });
    }

    if (modalPrevBtn) {
      modalPrevBtn.addEventListener("click", function () {
        var target = Number(modalPrevBtn.getAttribute("data-target-stage"));
        if (target >= 1) openStageModal(target, null);
      });
    }

    if (modalNextBtn) {
      modalNextBtn.addEventListener("click", function () {
        var target = Number(modalNextBtn.getAttribute("data-target-stage"));
        if (target <= stages.length) openStageModal(target, null);
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeStageModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target === modalBackdrop) {
          closeStageModal();
        }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeStageModal();
      }
    });

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        var cal = calibrateStops();
        if (!cal.pathEl || !cal.stops.length) return;
        cachedCal = cal;
        applyScrollWalkerState(false, lastTravelDir);
      }, 120);
    });

    window.ROHIL_ACTIVE_ROADMAP_COURSE = courseData;
    window.JAVA_ROADMAP_WALKER = {
      getState: function () {
        return {
          slug: courseData.slug,
          stageCount: stages.length,
          walkerStopIndex: walkerStopIndex,
          scrollProgress: currentScrollProgress,
          currentPathLen: Math.round(currentPathLen),
          walkerState: walkerEl ? walkerEl.getAttribute("data-walker-state") : null
        };
      }
    };

    function renderFinalOutcome() {
      var outcome = courseData.finalOutcome;
      if (!outcomeSection || !outcome) return;
      if (outcomeHeading) {
        outcomeHeading.textContent = outcome.title || courseData.courseName + " Career Readiness";
      }
      if (outcomeSummary) {
        outcomeSummary.textContent = outcome.summary || "";
      }
      if (outcomeCapabilities) {
        var caps = Array.isArray(outcome.capabilities) ? outcome.capabilities : [];
        outcomeCapabilities.innerHTML = caps
          .map(function (cap) {
            return (
              '<li><i class="fas fa-check-circle" aria-hidden="true"></i><span>' +
              escapeHtml(cap) +
              "</span></li>"
            );
          })
          .join("");
      }
      if (outcomeRoles) {
        var roles = Array.isArray(outcome.careerRoles) ? outcome.careerRoles : [];
        outcomeRoles.innerHTML = roles
          .map(function (role) {
            return '<span class="jr-outcome-role-chip">' + escapeHtml(role) + "</span>";
          })
          .join("");
      }
      outcomeSection.hidden = false;
    }

    renderQuickNav();
    renderMilestones();
    renderFinalOutcome();
    var coursePageLink = document.getElementById("jrCoursePageLink");
    if (coursePageLink && courseData.courseUrl) {
      coursePageLink.setAttribute("href", courseData.courseUrl);
      coursePageLink.hidden = false;
    }
    animateRoadPaths();
    initScrollLinkedJourney();
  }

  var slug = resolveCourseSlug();
  var domReadyPromise = new Promise(function (resolve) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", resolve);
    } else {
      resolve();
    }
  });

  if (!slug || VALID_COURSE_SLUGS.indexOf(slug) === -1) {
    domReadyPromise.then(function () {
      showCourseError(slug);
    });
    return;
  }

  var dataScriptUrl = ROADMAP_BASE_URL + "data/" + encodeURIComponent(slug) + ".js?v=7";
  window.ROHIL_ROADMAP_COURSE_DATA = null;
  Promise.all([domReadyPromise, loadScript(dataScriptUrl)])
    .then(function () {
      var data = window.ROHIL_ROADMAP_COURSE_DATA;
      if (
        !data ||
        String(data.slug || "").trim().toLowerCase() !== slug ||
        !Array.isArray(data.stages) ||
        !data.stages.length
      ) {
        showCourseError(slug);
        return;
      }
      applyCourseMetadata(data);
      initRoadmapExperience(data);
    })
    .catch(function () {
      showCourseError(slug);
    });
})(window, document);
