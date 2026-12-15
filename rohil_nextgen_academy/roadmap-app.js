(function (window, document) {
  "use strict";

  var APP_ROOT_URL = (function () {
    var current = document.currentScript;
    if (current && current.src) {
      return current.src.replace(/roadmap-app\.js(?:\?.*)?$/i, "");
    }
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && /roadmap-app\.js(?:\?.*)?$/i.test(scripts[i].src)) {
        return scripts[i].src.replace(/roadmap-app\.js(?:\?.*)?$/i, "");
      }
    }
    return "";
  })();

  var ROADMAP_DETAIL_PATH =
    window.location.protocol !== "file:" && !/\.html?$/i.test(window.location.pathname || "")
      ? "roadmap/roadmap"
      : "roadmap/roadmap.html";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var data = window.ROHIL_ROADMAP_DATA;
    if (!data || !Array.isArray(data.courses) || !Array.isArray(data.categories)) {
      return;
    }

    var searchInput = document.getElementById("roadmapSearch");
    var clearBtn = document.getElementById("roadmapClearSearch");
    var filterBar = document.getElementById("roadmapFilterBar");
    var resultCount = document.getElementById("roadmapResultCount");
    var grid = document.getElementById("roadmapGrid");
    var emptyState = document.getElementById("roadmapEmptyState");
    var resetBtn = document.getElementById("roadmapResetBtn");

    var modalBackdrop = document.getElementById("roadmapModalBackdrop");
    var modalCloseBtn = document.getElementById("roadmapModalClose");
    var modalOkBtn = document.getElementById("roadmapModalOk");
    var modalIcon = document.getElementById("roadmapModalIcon");
    var modalCategory = document.getElementById("roadmapModalCategory");
    var modalTitle = document.getElementById("roadmapModalTitle");
    var modalDesc = document.getElementById("roadmapModalDesc");
    var modalNoteText = document.getElementById("roadmapModalNoteText");

    var state = {
      category: "all",
      query: "",
      lastTrigger: null
    };

    function renderFilters() {
      if (!filterBar) return;
      filterBar.innerHTML = data.categories
        .map(function (cat) {
          var isActive = cat.id === state.category;
          return (
            '<button type="button" class="roadmap-filter-btn' +
            (isActive ? " active" : "") +
            '" data-category="' +
            escapeHtml(cat.id) +
            '" aria-pressed="' +
            (isActive ? "true" : "false") +
            '">' +
            escapeHtml(cat.label) +
            "</button>"
          );
        })
        .join("");
    }

    function updateFilterButtons() {
      if (!filterBar) return;
      var buttons = filterBar.querySelectorAll(".roadmap-filter-btn");
      buttons.forEach(function (btn) {
        var isActive = btn.getAttribute("data-category") === state.category;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
    }

    function getFilteredCourses() {
      var trimmedQuery = state.query.trim().toLowerCase();
      return data.courses.filter(function (course) {
        var matchesCategory = state.category === "all" || course.category === state.category;
        var matchesSearch =
          trimmedQuery === "" || course.title.toLowerCase().indexOf(trimmedQuery) !== -1;
        return matchesCategory && matchesSearch;
      });
    }

    function updateResultMeta(visibleCount, totalCount) {
      if (!resultCount) return;
      resultCount.textContent = "Showing " + visibleCount + " of " + totalCount + " courses";
    }

    function resolveCardHref(course) {
      var slug = course && course.slug ? String(course.slug).trim().toLowerCase() : "";
      if (slug) {
        return APP_ROOT_URL + ROADMAP_DETAIL_PATH + "?course=" + encodeURIComponent(slug);
      }
      return course && course.roadmapUrl ? String(course.roadmapUrl) : "";
    }

    function updateAllCardHrefs() {
      if (!grid) return;
      grid.querySelectorAll("a.roadmap-card-btn[data-course-slug]").forEach(function (link) {
        var slug = link.getAttribute("data-course-slug");
        if (slug) {
          link.setAttribute("href", APP_ROOT_URL + ROADMAP_DETAIL_PATH + "?course=" + encodeURIComponent(slug));
        }
      });
    }

    function detectCleanUrlSupport() {
      if (window.location.protocol === "file:" || ROADMAP_DETAIL_PATH === "roadmap/roadmap" || typeof window.fetch !== "function") {
        return;
      }
      var probeCleanUrl = APP_ROOT_URL + "roadmap/roadmap?course=java-fullstack";
      window
        .fetch(probeCleanUrl, { method: "GET" })
        .then(function (cleanRes) {
          if (!cleanRes || !cleanRes.ok || cleanRes.redirected) return "";
          if (!cleanRes.url || cleanRes.url.indexOf("course=java-fullstack") === -1) return "";
          var ctype = cleanRes.headers ? cleanRes.headers.get("content-type") || "" : "";
          if (ctype && ctype.indexOf("text/html") === -1) return "";
          return cleanRes.text();
        })
        .then(function (html) {
          if (html && html.indexOf('id="jrCourseError"') !== -1 && html.indexOf('id="jrHeroHeading"') !== -1) {
            ROADMAP_DETAIL_PATH = "roadmap/roadmap";
            updateAllCardHrefs();
          }
        })
        .catch(function () {});
    }

    function renderCourses() {
      if (!grid) return;
      var filtered = getFilteredCourses();
      updateResultMeta(filtered.length, data.courses.length);

      if (filtered.length === 0) {
        grid.innerHTML = "";
        if (emptyState) emptyState.classList.add("visible");
        return;
      }

      if (emptyState) emptyState.classList.remove("visible");

      grid.innerHTML = filtered
        .map(function (course, index) {
          var delayMs = Math.min(index, 11) * 40;
          var href = resolveCardHref(course);
          return (
            '<article class="roadmap-card" style="animation-delay: ' +
            delayMs +
            'ms">' +
              '<div class="roadmap-card-top">' +
                '<span class="roadmap-card-icon" aria-hidden="true">' +
                  '<i class="' + escapeHtml(course.icon) + '"></i>' +
                "</span>" +
                '<span class="roadmap-card-category">' +
                  escapeHtml(course.categoryLabel) +
                "</span>" +
              "</div>" +
              '<h3 class="roadmap-card-title">' + escapeHtml(course.title) + "</h3>" +
              '<p class="roadmap-card-desc">' + escapeHtml(course.description) + "</p>" +
              (href
                ? '<a href="' +
                  escapeHtml(href) +
                  '" class="roadmap-card-btn" data-course-slug="' +
                  escapeHtml(course.slug || "") +
                  '">View Roadmap <i class="fas fa-arrow-right" aria-hidden="true"></i></a>'
                : '<button type="button" class="roadmap-card-btn" data-course-id="' +
                  escapeHtml(course.id) +
                  '">View Roadmap <i class="fas fa-arrow-right" aria-hidden="true"></i></button>') +
            "</article>"
          );
        })
        .join("");
    }

    function updateClearButton() {
      if (!clearBtn) return;
      clearBtn.classList.toggle("visible", state.query.trim().length > 0);
    }

    function setCategory(categoryId) {
      state.category = categoryId || "all";
      updateFilterButtons();
      renderCourses();
    }

    function resetAll() {
      state.category = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      updateClearButton();
      updateFilterButtons();
      renderCourses();
      if (searchInput) searchInput.focus();
    }

    function openRoadmapModal(courseId, triggerEl) {
      var course = data.courses.find(function (item) {
        return String(item.id) === String(courseId);
      });
      if (!course || !modalBackdrop) return;

      state.lastTrigger = triggerEl || null;
      if (modalIcon) {
        modalIcon.innerHTML = '<i class="' + escapeHtml(course.icon) + '" aria-hidden="true"></i>';
      }
      if (modalCategory) modalCategory.textContent = course.categoryLabel;
      if (modalTitle) modalTitle.textContent = course.title;
      if (modalDesc) modalDesc.textContent = course.description;
      if (modalNoteText) {
        modalNoteText.textContent =
          "The detailed interactive learning roadmap for " +
          course.title +
          " is coming soon in the next phase.";
      }

      modalBackdrop.classList.add("open");
      modalBackdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeRoadmapModal() {
      if (!modalBackdrop || !modalBackdrop.classList.contains("open")) return;
      modalBackdrop.classList.remove("open");
      modalBackdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
        state.lastTrigger.focus();
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value;
        updateClearButton();
        renderCourses();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.query = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        updateClearButton();
        renderCourses();
      });
    }

    if (filterBar) {
      filterBar.addEventListener("click", function (e) {
        var btn = e.target.closest(".roadmap-filter-btn");
        if (!btn) return;
        setCategory(btn.getAttribute("data-category"));
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetAll);
    }

    if (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest("button.roadmap-card-btn[data-course-id]");
        if (!btn) return;
        openRoadmapModal(btn.getAttribute("data-course-id"), btn);
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeRoadmapModal);
    }

    if (modalOkBtn) {
      modalOkBtn.addEventListener("click", closeRoadmapModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target === modalBackdrop) {
          closeRoadmapModal();
        }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeRoadmapModal();
      }
    });

    renderFilters();
    updateClearButton();
    renderCourses();
    detectCleanUrlSupport();
  });
})(window, document);
