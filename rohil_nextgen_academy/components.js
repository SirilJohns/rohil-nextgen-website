(function (window, document) {
  "use strict";

  function getCurrentPage() {
    var path = window.location.pathname || "";
    var file = path.split("/").pop().toLowerCase();
    if (!file || file === "") return "index.html";
    if (file.indexOf(".") === -1) file += ".html";
    return file;
  }

  function isExpertPage(page) {
    return /^expert(?:[0-9]+|-[a-z0-9-]+)?\.html$/i.test(page);
  }

  function linkHtml(href, label, isActive, extraClass, basePath) {
    var cls = (extraClass || "nav-link") + (isActive ? " active" : "");
    var aria = isActive ? ' aria-current="page"' : "";
    return '<a href="' + (basePath || "") + href + '" class="' + cls + '"' + aria + ">" + label + "</a>";
  }

  function buildNavbarHtml(currentPage, basePath) {
    var prefix = basePath || "";
    var isHome = currentPage === "index.html";
    var isTechblog = currentPage === "techblog.html";
    var isCareer = currentPage === "career.html";
    var isHomeSection = isHome || isTechblog || isCareer;

    var isAssessment = currentPage === "assessment.html";
    var isBrowse = currentPage === "browsecourse.html";
    var isExpert = isExpertPage(currentPage);

    var isPlacement = currentPage === "placement.html";
    var isCompanies = currentPage === "companies.html";
    var isColleges = currentPage === "colleges.html";
    var isPlacementSuccess = currentPage === "placement-success.html";
    var isSupportSection = isPlacement || isCompanies || isColleges || isPlacementSuccess;

    var isGallery = currentPage === "gallery.html";
    var isTestimonials = currentPage === "testimonials.html";
    var isContact = currentPage === "contact.html";

    var loadingAttr = isHome ? "eager" : "lazy";

    return (
      '<nav class="navbar" data-rn-shared="navbar">' +
        '<div class="nav-container">' +
          '<div class="logo">' +
            '<a href="' + prefix + 'index.html" class="logo-link" aria-label="Rohil NextGen Home">' +
              '<img src="' + prefix + 'optimized-images/rohil_nextgen-removebg-preview.webp" alt="Rohil NextGen Logo" width="120" height="60" loading="' + loadingAttr + '" decoding="async" />' +
            "</a>" +
          "</div>" +
          '<ul class="nav-menu" id="navMenu">' +
            '<li class="nav-item dropdown-parent">' +
              '<a href="' + prefix + 'index.html" class="nav-link dropdown-toggle' + (isHomeSection ? " active" : "") + '"' + (isHome ? ' aria-current="page"' : "") + ' aria-haspopup="true" aria-expanded="false">Home <i class="fas fa-chevron-down"></i></a>' +
              '<div class="dropdown">' +
                linkHtml("techblog.html", "Techblog", isTechblog, "dropdown-item", prefix) +
                linkHtml("career.html", "Careers", isCareer, "dropdown-item", prefix) +
              "</div>" +
            "</li>" +
            '<li class="nav-item">' + linkHtml("assessment.html", "Assessment", isAssessment, "", prefix) + "</li>" +
            '<li class="nav-item">' + linkHtml("browsecourse.html", "Browse Courses", isBrowse, "", prefix) + "</li>" +
            '<li class="nav-item">' + linkHtml("expert.html", "Expert Courses", isExpert, "", prefix) + "</li>" +
            '<li class="nav-item dropdown-parent">' +
              '<a href="#" class="nav-link dropdown-toggle' + (isSupportSection ? " active" : "") + '" aria-haspopup="true" aria-expanded="false">Support <i class="fas fa-chevron-down"></i></a>' +
              '<div class="dropdown">' +
                linkHtml("placement.html", "Placement Training", isPlacement, "dropdown-item", prefix) +
                linkHtml("companies.html", "Tied-up Companies", isCompanies, "dropdown-item", prefix) +
                linkHtml("colleges.html", "Tied-up Colleges", isColleges, "dropdown-item", prefix) +
                linkHtml("placement-success.html", "Placement Success", isPlacementSuccess, "dropdown-item", prefix) +
              "</div>" +
            "</li>" +
            '<li class="nav-item">' + linkHtml("gallery.html", "Gallery", isGallery, "", prefix) + "</li>" +
            '<li class="nav-item">' + linkHtml("testimonials.html", "Testimonials", isTestimonials, "", prefix) + "</li>" +
            '<li class="nav-item">' + linkHtml("contact.html", "Contact", isContact, "", prefix) + "</li>" +
          "</ul>" +
          '<div class="hamburger" id="hamburgerBtn" aria-label="Toggle menu" role="button" tabindex="0">' +
            '<i class="fas fa-bars"></i>' +
          "</div>" +
        "</div>" +
      "</nav>"
    );
  }

  function buildFooterHtml(basePath) {
    var prefix = basePath || "";
    return (
      '<footer class="tech-footer" data-rn-shared="footer">' +
        '<div class="footer-content">' +
          '<div class="footer-column">' +
            "<h3>About Rohil NextGen Software Training Institute</h3>" +
            "<p>We are a premier technology education platform in Virudhunagar offering cutting-edge courses in software development, data science, cybersecurity, and IT training with placement support. Get the best software training in Virudhunagar with industry experts.</p>" +
            '<div class="social-links">' +
              '<a href="https://www.facebook.com/p/Rohilacademy-61574571321905/" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>' +
              '<a href="https://www.instagram.com/rohil_nextgen/" aria-label="Instagram"><i class="fab fa-instagram"></i></a>' +
              '<a href="https://www.youtube.com/@rohiltechdigitalteam" aria-label="YouTube"><i class="fab fa-youtube"></i></a>' +
              '<a href="https://www.linkedin.com/in/sofia-deepanraj-37740a3b3/" aria-label="LinkedIn" target="_blank" rel="noopener"><i class="fab fa-linkedin-in"></i></a>' +
              '<a href="https://x.com/RNextgen86200" aria-label="Twitter" target="_blank" rel="noopener"><i class="fab fa-x-twitter"></i></a>' +
            "</div>" +
          "</div>" +
          '<div class="footer-column">' +
            "<h3>Quick Links</h3>" +
            '<ul class="footer-links">' +
              '<li><a href="' + prefix + 'index.html"><i class="fas fa-chevron-right"></i> Home</a></li>' +
              '<li><a href="' + prefix + 'browsecourse.html"><i class="fas fa-chevron-right"></i> Browse Courses</a></li>' +
              '<li><a href="' + prefix + 'expert.html"><i class="fas fa-chevron-right"></i> Expert Courses</a></li>' +
              '<li><a href="' + prefix + 'companies.html"><i class="fas fa-chevron-right"></i> Tied-up Companies</a></li>' +
              '<li><a href="' + prefix + 'placement-success.html"><i class="fas fa-chevron-right"></i> Placements</a></li>' +
              '<li><a href="' + prefix + 'contact.html"><i class="fas fa-chevron-right"></i> Contact</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="footer-column">' +
            "<h3>Contact Rohil NextGen</h3>" +
            '<ul class="footer-links">' +
              '<li><a href="#"><i class="fas fa-map-marker-alt"></i> Rohil NextGen, Virudhunagar, Tamil Nadu</a></li>' +
              '<li><a href="tel:+919751867879"><i class="fas fa-phone"></i> +91 97518 67879</a></li>' +
              '<li><a href="mailto:admin@rohiltechnologies.com"><i class="fas fa-envelope"></i> admin@rohiltechnologies.com</a></li>' +
              '<li><a href="#"><i class="fas fa-clock"></i> Mon - Sat: 9:00 AM - 7:00 PM</a></li>' +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="footer-bottom">' +
          '<div class="copyright"><p>&copy; 2026 Rohil NextGen - Software Training Institute in Virudhunagar. All Rights Reserved.</p></div>' +
          '<div class="footer-bottom-links"><p>Designed By Rohil Technologies</p></div>' +
        "</div>" +
      "</footer>"
    );
  }

  function closeAllDropdowns(navEl, exceptDropdown) {
    navEl.querySelectorAll(".dropdown.active").forEach(function (d) {
      if (d !== exceptDropdown) {
        d.classList.remove("active");
        var parent = d.closest(".dropdown-parent");
        if (parent) {
          parent.classList.remove("open");
          var t = parent.querySelector(".dropdown-toggle");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  function closeMobileDrawer(navEl) {
    var menu = navEl.querySelector(".nav-menu");
    if (menu) menu.classList.remove("active");
    var overlay = document.getElementById("mobileOverlay") || document.querySelector(".mobile-overlay");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
    closeAllDropdowns(navEl, null);
  }

  function bindNavbarEvents(navEl) {
    if (!navEl || navEl.dataset.rnBound === "true") return;
    navEl.dataset.rnBound = "true";

    // Capture-phase delegation prevents duplicate toggle from legacy page scripts
    navEl.addEventListener("click", function (e) {
      var burger = e.target.closest(".hamburger");
      if (burger) {
        e.preventDefault();
        e.stopPropagation();
        var menu = navEl.querySelector(".nav-menu");
        if (!menu) return;
        var isOpen = menu.classList.toggle("active");
        var overlay = document.getElementById("mobileOverlay") || document.querySelector(".mobile-overlay");
        if (overlay) overlay.classList.toggle("active", isOpen);
        document.body.style.overflow = isOpen ? "hidden" : "";
        return;
      }

      var toggle = e.target.closest(".dropdown-toggle");
      if (toggle) {
        var parent = toggle.closest(".dropdown-parent");
        var dropdown = parent ? parent.querySelector(".dropdown") : null;
        if (!dropdown) return;

        var href = toggle.getAttribute("href");
        var isAlreadyOpen = dropdown.classList.contains("active");

        // First click opens dropdown; second click on Home (with real href) navigates
        if (href === "#" || !isAlreadyOpen || window.innerWidth <= 768 && !isAlreadyOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeAllDropdowns(navEl, dropdown);
          var nowOpen = dropdown.classList.toggle("active");
          if (parent) parent.classList.toggle("open", nowOpen);
          toggle.setAttribute("aria-expanded", nowOpen ? "true" : "false");
          return;
        }
        // Second click on Home while open -> allow navigation to index.html and close menu
        closeMobileDrawer(navEl);
        return;
      }

      var clickedLink = e.target.closest(".nav-link, .dropdown-item");
      if (clickedLink) {
        closeMobileDrawer(navEl);
      }
    }, true);

    navEl.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.closest(".hamburger")) {
        e.preventDefault();
        e.target.closest(".hamburger").click();
      }
    });

    if (!window.__rnNavGlobalBound) {
      window.__rnNavGlobalBound = true;

      document.addEventListener("click", function (e) {
        var activeNav = document.querySelector("nav.navbar[data-rn-shared='navbar']");
        if (!activeNav) return;

        if (e.target.closest(".mobile-overlay")) {
          closeMobileDrawer(activeNav);
          return;
        }
        if (!e.target.closest(".dropdown-parent")) {
          closeAllDropdowns(activeNav, null);
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
          var activeNav = document.querySelector("nav.navbar[data-rn-shared='navbar']");
          if (activeNav) closeMobileDrawer(activeNav);
        }
      });
    }
  }

  function mountNavbar(targetId, basePath) {
    var el = document.getElementById(targetId || "rn-navbar");
    if (!el) return;
    el.outerHTML = buildNavbarHtml(getCurrentPage(), basePath);
    var navEl = document.querySelector("nav.navbar[data-rn-shared='navbar']");
    bindNavbarEvents(navEl);
  }

  function mountFooter(targetId, basePath) {
    var el = document.getElementById(targetId || "rn-footer");
    if (!el) return;
    el.outerHTML = buildFooterHtml(basePath);
  }

  window.RohilComponents = {
    mountNavbar: mountNavbar,
    mountFooter: mountFooter
  };
})(window, document);
