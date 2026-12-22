# Mobile Number Consistency Audit Report — Rohil NextGen Website

**Project Scope:** `rohil_nextgen_academy/` (all folders and subdirectories scanned recursively)  
**Reference Mobile Number:** `+91 97518 67879` (Normalized: `+919751867879`)  
**Audit Type:** Read-only audit (no website files were modified)

---

## 1. Executive Summary & Audit Status

| Metric | Count / Result |
|---|---:|
| **Total HTML files scanned** | `617` |
| **Total JavaScript files scanned** | `39` *(plus `syllabus/vue.js`, verified as a binary PNG asset)* |
| **Total JSON files scanned** | `0` *(no standalone `.json` files; inline Schema.org JSON-LD blocks inside HTML files were scanned)* |
| **Additional text/config/style files scanned** | `43` (`8` CSS files + `35` config/markdown/XML/txt files including `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`, `.env.example`) |
| **Total phone number occurrences found** | **`147`** (`146` matching `+919751867879` + `1` mismatch) |
| **HTML pages displaying/containing the correct reference number** | **`614`** via shared footer ([components.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/components.js)) / dynamic FAQ ([common.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/common.js)); `74` HTML files contain literal occurrences in source (`73` clean + `1` page with both matching & mismatched entries) |
| **Pages with mismatched numbers** | **`1`** ([contact.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/contact.html)) |
| **Final Audit Status** | **INCONSISTENT (1 Mismatch Found)** |

> **Non-Public / Special HTML Files (3 of 617):** `google010e2fa9a924ab9b.html` (Google Search Console verification file), `New folder/student_report_card_preview.html`, and `students.html` (admin portal) do not include a contact footer or phone numbers (`0` mismatches).
>
> **Excluded Non-Contact Digits:** Postal codes (`626001`), Facebook Pixel ID (`2068205667229556`), Google Maps embed IDs/coordinates, and the illustrative form placeholder in [assessment.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/assessment.html#L173) (`placeholder="10–15 digits (e.g. 9876543210)"`) are not business phone numbers and were not counted as mismatches.

---

## 2. Mismatched Mobile Number Details

| File Path | Line | Raw Value | Normalized | Expected | Context |
|---|---:|---|---|---|---|
| [contact.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/contact.html#L1941) | `1941` | `917824928339` | `+917824928339` | `+919751867879` | `const whatsappURL = \`https://api.whatsapp.com/send?phone=917824928339&text=${whatsappMessage}\`;` (Contact form **"Send via WhatsApp"** button handler `#whatsappBtn`) |

Note that [contact.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/contact.html) simultaneously displays `+91 97518 67879` in `7` other places on the same page:
- Line `7`, `1412`, `1419`, `1423` (Meta description / Open Graph / Twitter Card)
- Line `1440` (Top bar `<span itemprop="telephone">+91 97518 67879</span>`)
- Line `1505` (Contact Information card `<p>+91 97518 67879</p>`)
- Line `2189` (Course assistant chatbot contact reply)

---

## 3. Telephone (`tel:`) Link Validation

All **`5`** literal `tel:` links across HTML and shared JavaScript match `+919751867879`:

| File Path | Line | `href` Target | Normalized | Status |
|---|---:|---|---|---|
| [components.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/components.js#L118) | `118` | `tel:+919751867879` | `+919751867879` | Valid (shared footer across `614` pages) |
| [common.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/common.js#L29) | `29` | `tel:+919751867879` | `+919751867879` | Valid (shared EMI FAQ section) |
| [autocad.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/autocad.html#L602) | `602` | `tel:+919751867879` | `+919751867879` | Valid |
| [iot.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/iot.html#L585) | `585` | `tel:+919751867879` | `+919751867879` | Valid |
| [vlsi.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/vlsi.html#L585) | `585` | `tel:+919751867879` | `+919751867879` | Valid |

---

## 4. WhatsApp Link & Script Validation

Checked both static WhatsApp anchor links (`wa.me/...`, `api.whatsapp.com/...`) and dynamic JavaScript URL builders (`wa.me/${...}`):

| File Path | Line(s) | Implementation | Number / Target | Normalized | Status |
|---|---|---|---|---|---|
| [index.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/index.html#L2740) | `2740` | Static placement badge `<a href="https://wa.me/919751867879">` | `919751867879` | `+919751867879` | Valid |
| [browsecourse.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/browsecourse.html#L2020-L2025) | `2020`, `2025` | `openWhatsApp()` (`const phoneNumber = "919751867879"`) | `919751867879` | `+919751867879` | Valid |
| [career.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/career.html#L1652) | `1652` | Floating `<a href="https://wa.me/919751867879?text=...">` | `919751867879` | `+919751867879` | Valid |
| [career.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/career.html#L1935-L1936) | `1935`, `1936` | Job application submit (`const whatsappNumber = "919751867879"`) | `919751867879` | `+919751867879` | Valid |
| [career.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/career.html#L2006) | `2006` | Chatbot WhatsApp reply (`wa.me/919751867879`) | `919751867879` | `+919751867879` | Valid |
| [techblog.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/techblog.html#L3418-L3423) | `3418`, `3423` | `contactViaWhatsApp()` (`const phoneNumber = "919751867879"`) | `919751867879` | `+919751867879` | Valid |
| [techblog.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/techblog.html#L3444-L3451) | `3444`, `3451` | `sendPostThoughts()` (`const phoneNumber = "919751867879"`) | `919751867879` | `+919751867879` | Valid |
| [techblog.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/techblog.html#L3528) | `3528` | `subscribeViaWhatsApp()` (`https://wa.me/919751867879?text=...`) | `919751867879` | `+919751867879` | Valid |
| [internship.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/internship.html#L3193-L3196) | `3193`, `3196` | `openWhatsApp()` (`const phoneNumber = "+919751867879"`) | `+919751867879` | `+919751867879` | Digits match *(uses `+91...` inside `wa.me/`; `wa.me/` convention omits `+`)* |
| **[contact.html](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/contact.html#L1941)** | **`1941`** | `#whatsappBtn` (`https://api.whatsapp.com/send?phone=917824928339&text=...`) | **`917824928339`** | **`+917824928339`** | **MISMATCH** |

---

## 5. Matching Format Distribution (`146` Reference Occurrences)

All `146` matching occurrences include the India country code (`+91` or `91`) and normalize to `+919751867879` across `74` HTML files and `2` shared JS files ([components.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/components.js), [common.js](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/common.js)):

| Raw String Format | Occurrences | Typical Context |
|---|---:|---|
| `+91 97518 67879` | `97` | Header top bars, shared footer display text, SEO meta descriptions, contact card, chatbot replies |
| `+91-9751867879` | `33` | Structured data JSON-LD `"telephone"` across course pages (`ai-ml.html`, `app.html`, etc.) |
| `+919751867879` | `8` | `tel:` href attributes, Schema.org `"telephone"`, and `internship.html` `wa.me/` variable |
| `919751867879` | `8` | WhatsApp `wa.me/` URLs and WhatsApp JS variables (`browsecourse.html`, `career.html`, `index.html`, `techblog.html`) |

---

## 6. Final Conclusion

The Rohil NextGen website **almost uniformly** uses `+91 97518 67879` (`+919751867879`) across `614` shared-footer pages and `146` source occurrences — **except for one discrepancy**:

- [contact.html:1941](file:///d:/rohil-nextgen%20-%20Copy%20-%20Copy/rohil_nextgen_academy/contact.html#L1941) sends the Contact Form **"Send via WhatsApp"** submission to **`917824928339`** (`+91 78249 28339`) instead of `919751867879` (`+91 97518 67879`).
- All header bars, shared footer links (`components.js`), EMI FAQ links (`common.js`), `tel:` links, Schema.org JSON-LD blocks, chatbots, and other WhatsApp buttons/forms consistently point to `+919751867879`.
