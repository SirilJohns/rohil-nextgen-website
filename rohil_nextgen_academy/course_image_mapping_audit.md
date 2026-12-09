# Course Image Mapping Audit Report (`New folder` & `courses_banner_images`)

**Website Root:** `rohil_nextgen_academy/`  
**Listing Catalog:** `courses-data.js` (`253` courses across `11` categories)

---

## 1. Image Folder Inventory & Folder-Level Findings

| Metric | Count / Details |
|---|---:|
| Total files scanned across both folders | `198` (`94` in `New folder/`, `104` in `courses_banner_images/`) |
| Total image files scanned (`New folder` + `courses_banner_images`) | `197` (`93` PNGs in `New folder/`, `104` PNGs in `courses_banner_images/`) |
| Non-image files found inside `New folder/` | `1` (`student_report_card_preview.html`) |
| Exact binary duplicate files inside folders | `1` pair (`courses_banner_images/oop.png` and `courses_banner_images/op.png`, identical SHA-256) |
| Blank / placeholder texture files excluded from mapping | `2` (`courses_banner_images/ethical_hacking.png` and `courses_banner_images/malware analysis.png` — `439x439` black dot-grid textures without subject graphics) |
| Wrong-subject unused file excluded from mapping | `1` (`courses_banner_images/SOC.png` depicts a semiconductor "SoC" microchip rather than a Cybersecurity Security Operations Center) |
| Unused generic variant (`digital_risk_management.png` already used) | `1` (`courses_banner_images/risk_management.png`) |
| Page/category images in `New folder/` used outside `courses-data.js` cards | `10` (`Ai_ml.png`, `assessment.png`, `browse_courses.png`, `data_science_and_data_analytics.png`, `digital_marketing.png`, `erp_crm.png`, `full_stack.png`, `mobile_app_development.png`, `software_testing_and_qa.png`, `testimonial.png`) |
| Broken image paths across all `612` HTML files (after fixes) | `0` |

### Card Image Source Breakdown (`courses-data.js`, Post-Fix)

| Source Folder | Card Count |
|---|---:|
| `New folder/` | `86` |
| `courses_banner_images/` (user-referenced as `course_banner_images`) | `99` |
| `optimized-images/` (retained where no dedicated replacement exists in either folder) | `68` |
| **Total Course Cards** | **253** |

- **Shared image paths across `courses-data.js` cards:** `11` images are shared between closely related courses where only one matching asset exists (for example, `Microservices Architecture` & `Microservices Deployment`, `PHP Development` & `Laravel`, `Business Analytics` & `Microsoft Dynamics 365`, `Cloud Computing Fundamentals` / `Serverless Computing` / `AI Deployment`).

---

## 2. Browse Courses Audit Report

| Metric | Count |
|---|---:|
| Total course cards checked (`browsecourse.html` + `courses-data.js`) | `253` |
| Total individual course pages checked | `253` (`+ 66` standalone/legacy site pages across all non-expert HTML files) |
| Correct mappings preserved | `249` catalog courses |
| Incorrect course mappings fixed (cards + individual pages) | `4` |
| Legacy standalone course pages fixed (broken paths / case mismatches) | `7` |
| Missing images | `0` |
| Broken image paths (before -> after) | `6` legacy pages + `0` catalog cards -> **`0`** |

### Fixed Browse Courses Mappings

| ID | Course | Page | Previous Image | Fixed Image | Reason |
|---:|---|---|---|---|---|
| 163 | Microservices Deployment | `microservices-deployment.html` | `./optimized-images/full-stack.webp` | `./New%20folder/microservices_architecure.png` | Previously showed frontend HTML5/CSS3/jQuery logos; replaced with Microservices Architecture visual |
| 206 | Video Editing | `video-editing.html` | `./optimized-images/gaming.webp` | `./New%20folder/video_editing.png` | Previously showed "ROBLOX" gaming characters; replaced with dedicated Video Editing banner from `New folder/` |
| 223 | SAP S/4HANA | `sap-s-4hana.html` | `./optimized-images/datascience.webp` | `./courses_banner_images/sap_4hana.png` | Previously showed "DATA SCIENCE" visual; replaced with dedicated SAP S/4HANA banner from `courses_banner_images/` |
| 242 | Paid Advertising & Performance Marketing | `paid-advertising-and-performance-marketing.html` | `./optimized-images/High-Paying%20Jobs.webp` | `./New%20folder/digital_marketing.png` | Previously showed "Best Programming Languages to Learn for High-Paying Jobs"; replaced with Digital Marketing / SEM / Ads visual from `New folder/` |

### Additional Legacy / Standalone Browse Page Fixes

- `c-cpp.html`: `./optimized-images/c-cpp.webp` (404) -> `./courses_banner_images/c_programming.png`
- `data.html`: `./optimized-images/python-code.jpg` (404) -> `./New%20folder/data_analysis.png`
- `design.html`: `./optimized-images/coding.jpg` (404) -> `./courses_banner_images/web_design.png`
- `devops.html`: `./optimized-images/code.jpg` (404) -> `./optimized-images/devops.webp`
- `program.html`: `./optimized-images/coding.jpg` (404) -> `./optimized-images/coding.webp`
- `tech.html`: `./optimized-images/code.jpg` (404) -> `./optimized-images/coding.webp`, plus case-sensitive `./optimized-images/ai.webp` -> `./optimized-images/AI.webp`
- `techblog.html`: case-sensitive `./optimized-images/ai.webp` -> `./optimized-images/AI.webp`
- `professional.html`: removed stray newline inside `src="./gif/c15.gif"`

---

## 3. Expert Courses Audit Report

| Metric | Count |
|---|---:|
| Total expert listing / category cards checked | `11` category cards on `expert.html` + `253` course cards across `11` `expert-category-*.html` pages |
| Total individual expert course pages checked | `281` (`253` catalog `expert-*.html` + `4` hardware `expert-*.html` + `24` standalone `expert1..24.html`) |
| Correct mappings preserved | `244` catalog `expert-*.html` + `11` category cards + `4` hardware `expert-*.html` + `20` `expert1..24.html` |
| Incorrect / mismatched mappings fixed | `9` catalog `expert-*.html` (`4` semantic + `5` card-vs-banner mismatches) + `4` broken banners in `expert1..24.html` |
| Missing images | `0` |
| Broken image paths (before -> after) | `4` (`expert5.html`, `expert13.html`, `expert18.html`, `expert22.html`) -> **`0`** |

### Fixed Expert Course Detail Mappings

| Scope / ID | Page | Previous Banner | Fixed Banner | Reason |
|---|---|---|---|---|
| #131 | `expert-ai-api-integration.html` | `./optimized-images/The%20New%20Way%20to%20Build%20Apps%20with%20AI.webp` | `./optimized-images/Model%20Context%20Protocol%20(MCP).webp` | Synchronized banner with card and Browse course page |
| #132 | `expert-ai-application-development.html` | `./optimized-images/How%20to%20Build%20AI-Powered%20Web%20Applications%20Using%20Python%20and%20FastAPI.webp` | `./optimized-images/The%20New%20Way%20to%20Build%20Apps%20with%20AI.webp` | Synchronized banner with card and Browse course page |
| #134 | `expert-ai-model-fine-tuning.html` | `./optimized-images/llm.webp` | `./optimized-images/artificial.webp` | Synchronized banner with card and Browse course page |
| #139 | `expert-ai-powered-mobile-application.html` | `./optimized-images/The%20New%20Way%20to%20Build%20Apps%20with%20AI.webp` | `./optimized-images/Chatbots%20to%20Smart%20Apps.webp` | Synchronized banner with card and Browse course page |
| #141 | `expert-multimodal-ai.html` | `./optimized-images/AII.webp` | `./optimized-images/art-int.webp` | Synchronized banner with card and Browse course page |
| #163 | `expert-microservices-deployment.html` | `./optimized-images/full-stack.webp` | `./New%20folder/microservices_architecure.png` | Replaced frontend framework icons with Microservices Architecture banner |
| #206 | `expert-video-editing.html` | `./optimized-images/gaming.webp` | `./New%20folder/video_editing.png` | Replaced ROBLOX gaming image with dedicated Video Editing banner |
| #223 | `expert-sap-s-4hana.html` | `./optimized-images/datascience.webp` | `./courses_banner_images/sap_4hana.png` | Replaced Data Science image with dedicated SAP S/4HANA banner |
| #242 | `expert-paid-advertising-and-performance-marketing.html` | `./optimized-images/High-Paying%20Jobs.webp` | `./New%20folder/digital_marketing.png` | Replaced programming-languages image with Digital Marketing banner |
| Standalone | `expert5.html` | `./optimized-images/d.avif` (404) | `./New%20folder/digital_marketing.png` | Repaired broken Digital Marketing hero image |
| Standalone | `expert13.html` | `./optimized-images/n-e-t.webp` (404) | `./optimized-images/asp.net1.webp` | Repaired broken .NET Development hero image |
| Standalone | `expert18.html` | `./optimized-images/Business\ Analyst.webp` (404) | `./optimized-images/ba.webp` | Repaired broken Business Analytics hero image |
| Standalone | `expert22.html` (linked from `index.html`) | `./optimized-images/odoo-banner.webp` (404) | `./courses_banner_images/oodo_erp_development.png` | Repaired broken Odoo Development hero image and set `background-size: cover` |

---

## 4. Verification Summary

- **Automated static & case-sensitivity scan across all `612` HTML files:** `0` missing, broken, or case-mismatched image paths; `0` mismatches between `courses-data.js` cards and Browse/Expert detail `.banner` images across all `253` courses.
- **Visual contact-sheet inspection:** Reviewed all `93` images in `New folder/`, `104` images in `courses_banner_images/`, and `optimized-images/` used by course cards.
- **Live headless Chrome verification (`http://127.0.0.1:4179/`):**
  - `browsecourse.html`: `256` rendered `<img>` elements (`253` course cards + `3` layout images), `0` broken images (`brokenCount: 0`), hero banner loaded (`New folder/browse_courses.png`).
  - `expert.html`: `13` `<img>` elements (`11` category cards + chatbot/logo), `0` broken images.
  - Sampled `expert-category-*.html` pages (`uiux-graphic-design`, `erp-crm-enterprise`, `cloud-devops`, `digital-marketing`, `ai-ml`) and all `17` updated Browse & Expert detail pages (`video-editing.html`, `sap-s-4hana.html`, `paid-advertising-and-performance-marketing.html`, `microservices-deployment.html`, `expert-video-editing.html`, `expert-sap-s-4hana.html`, `expert-paid-advertising-and-performance-marketing.html`, `expert-microservices-deployment.html`, `expert-ai-api-integration.html`, `expert-ai-application-development.html`, `expert-ai-model-fine-tuning.html`, `expert-ai-powered-mobile-application.html`, `expert-multimodal-ai.html`, `expert5.html`, `expert13.html`, `expert18.html`, `expert22.html`): all loaded with `0` broken images and `0` HTTP 404 image requests. (Note: an unrelated pre-existing script tag `/image-optimizer.js` returned HTTP 404 locally and was left untouched per audit scope.)
