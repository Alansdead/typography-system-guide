# Changelog

---

## [2026-12-17] Version 4.0

**Consistency pass and audit, 19 December 2026**

- The top of the page stays centred: the title, the introduction under it and the tab bar. Everything below is left aligned, with the contents list beside the content, and the footer now starts where the content starts. It was centred.
- Below the header, text runs the full width of its column or its card. The cap of about 70 characters on paragraphs is gone, so the introduction to the Component Playground is as wide as the playground under it.
- One card style on every tab: the same fill, the same border and the same corner, with no gradient, colour tint, shadow or hover lift. The Accessibility tab had five different card surfaces before.
- No card sits inside another card. In "Testing for WCAG 1.4.4 Compliance" the outer boxes are gone, and each step is a heading over its own cards.
- Corners are 4px on boxes, tabs, tables, code blocks and buttons, and 2px on small marks such as code chips, badges and checkboxes. They ranged from 4px to 18px. The slider thumb stays round and the phones in the playground keep their own corners.
- The findings under What broke start on the same edge as their heading. They were indented.
- Found by the audit: on a narrow screen the text size slider hid its extra step labels by painting them transparent. A contrast check reads that as failing text, and forced colours would paint the labels back in over each other. They are now hidden outright, and every step keeps its mark.
- Found by the audit: at 320px wide with text at 200%, the step labels under the text size slider ran into each other on both platforms. At that width only the selected step keeps its label, and every step keeps its mark.
- Found by the audit: cards faded in as they scrolled into view, and a check made during the fade read their text as low contrast. Cards no longer fade in.
- The axes of the scaling chart use a stronger line colour, so they stay above 3:1 against the card in both themes.

**Playground slider and failure gallery, 19 December 2026**

- The text size slider shows where it stands again: the step's name, the size of body text at that step and its percentage of the default, such as "1.3x, 14sp text at 18.8dp, 134% of default". A row of marks under the slider shows every step, with the default and the selected one labelled.
- Removed the "Real failures at maximum text size" section and its placeholder images. The playground shows the same failures live.

**W3C discussion of Resize Text, read on 18 December 2026**

- The Accessibility tab now reflects where W3C's discussion of SC 1.4.4 on mobile stands: the Mobile Accessibility Task Force's thread on Resize Text, its thread on zoom terminology, and the WCAG threads on iOS Zoom and on mobile browsers. Nothing was posted to those threads.
- **Corrected**: the page said a layout that first breaks at AX3 or above may still meet SC 1.4.4. Body text is 194% at AX2 and 235% at AX3, so AX3 is the first size that takes it to 200%, and a break there counts. The Resize Text section and the failure gallery introduction now say so.
- **Corrected**: the playgrounds labelled a break that first appears at AX3 as past 200%. A break now counts toward 1.4.4 when it happens at or before the first step that takes that text to 200% or more, and at every step where the platform never takes the text that far. The sample screen shows the same results as before at every size, because its breaks all start earlier.
- **Corrected**: "WebViews: built-in browser zoom" was listed as an accessibility feature. A web view does not come with the browser's zoom controls. Page zoom is now listed for browsers, and for web views only where the host app provides it.
- New table of the ways to make text bigger on each platform, what each one changes on screen, and whether it counts as assistive technology. It is adapted from the task force's working table of 17 December 2026 and marks what is confirmed, what is proposed and what is open.
- The working group's response of 5 December 2026 is cited: iOS Zoom is assistive technology and cannot be relied on to meet 1.4.4. Android Magnification is marked as proposed, not agreed.
- New block in the W3C section, "Where the Resize Text discussion stands": what is settled, what is proposed, what is still open, and what this guide does in the meantime.
- EN 301 549 V4.1.1 (September 2026) added: clause 11.1.4.4 on resizing text in apps and clause 11.7 on following the user's settings.
- New note under the iOS scaling table giving the first size at which each text style reaches 200%.
- New item in the iOS testing checklist for AX3.
- New note in the Android setup steps: the name of the font size setting varies by manufacturer, and searching Settings for Font size finds it.

**Playground device**

- The simulated screens are now drawn as devices: an iPhone on the iOS tab and an Android phone on the Android tab. Each has its status bar, its platform's own colours in light and dark, and its platform's navigation. Before, both were a plain box in this page's colours.
- The sample content is one cart screen. The title, the selected tab, the card and the button now agree with each other.
- The naive card is frozen at the height that fits the default text, read from the layout. The default step is exact on every screen, and the empty gap under the button is gone.
- On wide screens the device stands beside its controls and its results. On narrow pages it reaches into the page margin and gives up some of its own padding, so its screen stays as wide as a small phone's at 320px, with text at 200% as well. Checked from 320px to 1440px wide.
- The iOS navigation bar title no longer scales, as the standard inline title does not.
- Results are measured on the glyphs, so spare leading falling outside a box is not reported as cut text. A tab label cut by the bottom of its bar is now caught, and a button crushed to nothing is reported once, not twice.
- The results follow the reader's own text spacing and font. The screen is measured again whenever its text changes size without the slider moving, so applying WCAG text spacing updates the device and the results at once.
- While the iOS tab bar's tabs are buttons, the selected one is marked as current for assistive technology.
- Nothing inside the device is held back for manual review by an automated contrast check. The side buttons sit on an element of their own, and the iOS list separators are borders, not background images.
- Fixed: the results were not measured again when the screen changed size.
- Fixed: four dark theme colour tokens referred to themselves, so the intro cards and several cards on the Accessibility tab had no background in the dark theme.

**Date and version check on 17 December 2026**

- WCAG 2.2 (Recommendation, 12 December 2024), WCAG 3.0 (Working Draft, 10 September 2026), WCAG2Mobile (Group Draft Note, 6 May 2025) and WCAG2ICT (Group Note, 11 December 2025) are all still the current versions, so no standards date on the page needed changing.
- The Android 17 source is published. Its `FontScaleConverterFactory` tables for the settings shown here are identical to Android 14, 15 and 16, so the page now says Android 14 to 17.
- Apple's Dynamic Type tables were read again and match the sizes used here.

**Currency update, 19 December 2026**

- Android 17: the 2.0x font scale table in `FontScaleConverterFactory` on the `android-17.0.0_r2` release tag matches the guide's table, so the Android scaling note and README now say Android 14 to 17. The "Last reviewed" footnote is unchanged, because the full review was on 17 December.
- Prism updated from 1.29.0 to 1.30.0, which fixes a security issue (CVE-2024-53382).
- Corrected the 22 September 2026 entry below: W3C lists every correction in the December 2024 WCAG 2.2 republication as editorial.
- WCAG2Mobile: W3C has not yet published the new draft planned for late 2026, so the MATF section still describes the 6 May 2025 Group Draft Note.

**Accessibility audit of this page**

- At 320px wide, the page scrolled sideways with text at 200% (SC 1.4.4) and with WCAG text spacing applied (SC 1.4.12). Both now fit, on every tab.
- The tab strip wraps its labels, and stops being sticky on very small or heavily zoomed screens, where it would cover the content.
- The scaling tables can be scrolled by keyboard, and are only a Tab stop while they scroll.
- Only the selected page tab is a Tab stop from the first load. Before, all three were until one was chosen.
- Scrolling to a section, a search result or the top of the page now respects reduced motion.
- Copy buttons and checkboxes are at least 24px, and the search field has a clear focus ring.
- Playground: the iOS resilient tab bar now keeps its label size and shows the Large Content Viewer from AX1 up, like the system tab bar. Two kinds of clipping that the results panel missed are now detected and fixed.
- Added a "Last audited" line to the footer.

**Failure gallery**

- New section, "Real failures at maximum text size": six cards, each with the WCAG criterion it can fail and the fix. The images in `assets/failures/` are placeholders.
- Fixed the dark theme's card shadow, which referred to itself and never drew.

**Accuracy pass: every WCAG claim and scaling figure rechecked against its source on 17 December 2026**

- **iOS scaling table**: replaced with the sizes in Apple's Dynamic Type tables, now for all 11 text styles. Large Title at AX5 is 60pt (176%), not about 76pt (224%), so it does not reach 200%. Caption 1 is 43pt (358%), not about 38pt (317%). Title 1 is 58pt (207%), not about 60pt (214%). Body was right.
- **Android scaling table**: replaced with the values in `FontScaleConverterFactory`, identical in Android 14 to 17. 14sp reaches 186%, not 164%. 57sp reaches 109%, not 112%. 8sp and 12sp reach exactly 200%. The old figures were labelled as measured and did not match the platform.
- **SC 1.4.3**: the large text threshold was given in iOS points. 18 point is 24 CSS pixels, so it is 24pt on iOS and 24sp on Android. Also removed the claim that enlarging text lowers the required ratio: WCAG judges the size as delivered.
- **SC 1.4.4**: added the exception for captions and images of text. The "still considered compliant" claim for Android now cites WCAG2ICT (Group Note, 11 December 2025).
- **SC 1.4.10**: added the 256 CSS pixel height condition, and the full exception.
- **SC 1.4.12**: added the markup language scope and the language exception. It does not cover text that collides because it was enlarged, which is 1.4.4.
- **SC 2.5.8**: the Spacing exception also requires the circle to stay clear of other targets, not only their circles. 44pt and 48dp are platform guidance, not the criterion.
- **WCAG2Mobile**: the summary listed non-linear scaling data, platform API guidance and test steps that the document does not contain. Replaced with what it does say.
- **This page's own accessibility**: the Accessibility tab scrolled sideways at 320px wide, and one Android code sample fell to 3.46:1 in the light theme. Both fixed.
- Large Title is Regular weight in Apple's table, not Bold.

---

## [2026-09-22]

**WCAG currency pass — verified against the live W3C specs**

- Confirmed WCAG 2.2 is still the newest released version: W3C Recommendation, republished 12 December 2024. WCAG 3.0 remains a W3C Working Draft (latest 10 September 2026), so there is nothing newer to target.
- Confirmed WCAG2Mobile is still a W3C Group Draft Note published 6 May 2025 — the existing label and caveat were already correct.
- Updated the WCAG 2.2 publication date in three places (accessibility intro card, MATF section, review footnote) from "October 2023" to note the 12 December 2024 republication. W3C lists every correction in that republication as editorial. They include wording changes to the definitions of *single pointer*, *used in an unusual or restricted way*, *motion animation* and *programmatically determined*, and the list formatting of Target Size (Minimum).
- Corrected the MATF section's claim that WCAG 2.2 supersedes WCAG 2.1. The spec states the opposite: publishing 2.2 "does not deprecate or supersede WCAG 2.0 or WCAG 2.1", both of which remain W3C Recommendations. W3C advises using the most current version rather than treating older ones as withdrawn.
- **SC 2.5.8** — the requirement previously named two exceptions ("spacing is sufficient or the target is inline text"). The criterion defines five. Added a "The five exceptions" subsection covering Spacing, Equivalent, Inline, User Agent Control, and Essential. User Agent Control matters most on mobile: stock iOS and Android controls the author does not restyle are exempt.
- **SC 1.4.3** — added the two missing exceptions alongside the existing disabled-text note: incidental text (decorative, not visible, or part of a picture with other significant content) and logotypes.
- All 20 external links verified as resolving.

---

## [2026-06-22]

**JavaScript (script.js) — full rewrite for clarity and correctness**

- Removed the Manager object pattern (`TabManager`, `IOSScaler`, `ChecklistManager`, etc.) — replaced with plain functions, which is what the code actually needed
- Removed dead infrastructure: empty `ThemeManager` stub, `AnalyticsManager` (wrote to sessionStorage, never read back), `ErrorHandler` (same), `window.TypographyGuide` global export with unused `debounce`/`throttle`/`isInViewport` helpers, and `typographyGuideReady` custom event — none of this served any purpose on a static reference page
- Removed `FormManager` — there are no real forms, only sliders; kept the one useful bit (range `aria-valuetext`) and moved it inline
- Removed `ResponsiveManager` — it was toggling `flex-direction` on `.slider-wrapper` via JS on every resize; that belongs in a CSS media query
- Removed `PerformanceManager.setupLazyLoading` — was setting `contentVisibility: auto` on sections below the fold, which can cause layout shifts and is a premature optimisation on a page this size
- Consolidated the two scaler functions around a shared `buildDemos()` helper that derives element references from the base-size table; removed the 8-key `elements` object that had to be kept in sync by hand
- `aria-valuetext` on the iOS slider now announces the actual Dynamic Type size name ("Large (Default)", "AX5") instead of a generic percentage — more useful to screen-reader users
- `aria-valuetext` on the Android slider now announces "1.0x", "2.0x" etc. matching what the visible label shows
- TOC wired directly to the tab handler instead of via a `MutationObserver` watching for class changes your own code made — cleaner and removes an unnecessary indirection
- `IntersectionObserver` in scroll reveal now calls `unobserve()` after the first intersection so it stops watching elements that have already animated in
- Keyboard nav and focus-ring detection inlined into `DOMContentLoaded` (was `trackKeyboardNav()` and `setupRangeA11y()` — too small to be separate named functions)
- Comment style: removed narrating comments ("// Update display", "// Reset all tabs") and replaced with purposeful notes where the reason isn't obvious from the code

---

**HTML (index.html)**

- Moved `role="tablist"` off the `<nav>` landmark onto a `<div>` — `<nav>` + `role="tablist"` conflict; the tab widget is not site navigation
- Added `type="button"` to all 18 `<button>` elements — buttons inside or near a form default to `type="submit"` without it
- Fixed skipped heading levels: six `<h5>` headings that jumped directly from an `<h3>` parent were promoted to `<h4>` — the four "Step 1–4" testing headings correctly remain `<h5>` since they sit under an `<h4>`; the promoted headings are: "1. Implement Native Text Scaling", "2. Responsive Layout Design", "3. Handle Dynamic Changes", "Key Insight — Android 14 Non-Linear Curve", "iOS Testing", "Android Testing"
- Stripped all HTML comments — 79 comments removed, no content lost

---

**CSS (styles.css)**

- `font-size` on `.code-block-label` raised from `0.7rem` (11.2px) to `0.75rem` (12px)
- `font-size` on `.copy-btn` raised from `0.7rem` (11.2px) to `0.8rem` (12.8px)
- `font-size` on `.toc-title` raised from `0.68rem` (10.9px) to `0.75rem` (12px)
- `font-size` on `.toc-list .toc-sub a` raised from `0.74rem` (11.8px) to `0.78rem` (12.5px)
- Note: type specimen text (`.ios-caption-2` at 11px, `.android-label-small` at 11px, etc.) was deliberately left at platform-specified sizes — these demonstrate real iOS and Android values, not UI chrome
- Renamed `.requirement-item h5`, `.insight-box h5`, `.checklist-card h5`, and `#accessibility-panel .checklist-card h5` to `h4` to match the promoted heading levels in the HTML; `.section h5` left unchanged (the "Step" headings still use it)
- Fixed doubled `#accessibility-panel` selector at line 2100 — an orphaned `/* TL;DR pill */` comment was parsed as a selector, causing `#accessibility-panel .recommendations` to compile as `#accessibility-panel #accessibility-panel .recommendations` (matched nothing); collapsed to the correct single selector
- Removed empty `.intro-card.android {}` rule (comment-only body)
- Removed empty `.testing-guidelines h4 {}` rule
- Removed unused `:root { --color-bg-code: #000000; }` token (the value is set directly on `.code-block` and `.code-block pre`)
- Stripped all CSS comments — 79 blocks removed

---

**Mobile responsiveness**

- `.tabs` now wraps its buttons on narrow viewports instead of overflowing horizontally — tabs had `white-space: nowrap` and `flex: 1` which forced a horizontal scroll on phones below ~380px wide
- `.tab` minimum height set to 44px to meet the iOS HIG tap-target recommendation (and clear WCAG SC 2.5.8's 24px minimum)
- `.requirement-header` set to `flex-wrap: wrap` so the "Level AA — New in WCAG 2.2" badge drops below the heading on narrow screens instead of overflowing
- `.copy-btn` padding increased on mobile for a larger touch target
- `.slider-wrapper` flex-direction changed from JS to a CSS media query (`@media (max-width: 768px)`)

---

**Accessibility audit fixes**

- WAVE reported 3 contrast errors on `.copy-btn`: color was `#5a6a8a` on `#0a0a0a` (3.64:1, fails AA 4.5:1); changed to `#94a3c7` (7.85:1, passes AA)
- WCAG2Mobile reference corrected: was labelled "W3C Group Note" — correct status is "W3C Group Draft Note, published 6 May 2025"

---

## [2026-03-06]

**HTML Structure**
- Removed duplicate `<html>`, `<head>`, `<body>` tags — the outer broken shell had the wrong title, missing viewport meta, wrong CSS filename, and a duplicate script tag
- Fixed `<title>` to single clean version
- Removed duplicate `<script src="./script.js">` tag at the bottom

---

**iOS Section**
- Updated intro card to mention iOS 18 by name and clarify Dynamic Type as "12 sizes total — 7 standard (xSmall → xxxLarge) + 5 Larger Accessibility Sizes (AX1–AX5)"
- Changed all instances of "12 sizes" to "7 standard + 5 accessibility sizes" for accuracy (4 places)
- Replaced "XS to AX5" with "xSmall to AX5" in the testing step to match Apple's official naming
- Added body text scales to "approximately 310%" — flagged as approximate since Apple doesn't publish official percentages
- Added Large Content Viewer guidance (iOS 13+) with UIKit and SwiftUI code examples
- Extended the Dynamic Type slider from `max="6"` (7 sizes) to `max="11"` (12 sizes)
- Updated slider labels in JS from `['XS','S','M','L (Default)','XL','XXL','XXXL']` to correct Apple naming `['xSmall' … 'AX5']`
- Updated scale factors in JS from 7 values topping at 1.5x to 12 values up to 2.65x

---

**iOS Scaling Table**
- Updated caption to "Approximate measured values — Apple does not publish official percentages"
- Added `~` prefix to all AX5 values and scale factors
- Column header changed from "AX5 (Largest)" to "AX5 (approx.)"

---

**Android Section**
- Updated intro card to mention Android 14 by name, 200% maximum font scale, and non-linear scaling curve
- Updated implementation guidelines: test ceiling changed from "1.3x" to "2.0x"
- Added explicit warning to use `sp` for line heights, not `dp`, with explanation of why it breaks on Android 14+
- Updated XML code example to include `android:lineHeight="24sp"`
- Extended Android slider from `max="1.8"` to `max="2.0"`
- Added JS comment noting Android 14's 2.0x maximum

---

**Android Scaling Table**
- Replaced entirely — old table was linear extrapolation (`base × 2.0`), which is wrong for Android 14's non-linear curve
- New table uses real measured values from Android 14's `FontScaleConverter`
- Added Display Large (57sp) row showing it only reaches ~112% at 2.0x — the most important data point for designers
- Updated caption, column headers, and Key Insight text to reflect actual non-linear behavior
- Key insight rewritten: small text (8sp) exceeds 200% while large display text barely grows — the opposite of what the old table implied

---

**Accessibility Tab — New Sections Added**
- **SC 1.4.3 Contrast (Minimum)** — added as a full new section, covering 4.5:1 body / 3:1 large text split, placeholder text, disabled text, the Dynamic Type threshold interaction, Bold Text on iOS, High Contrast Text on Android, and text over gradients
- **SC 1.4.10 Reflow** — added, covering 320px viewport requirement and mobile-specific guidance
- **SC 1.4.12 Text Spacing** — added, covering line height, paragraph spacing, letter spacing, word spacing, iOS Bold Text, Android overrides, and WebView testing
- **SC 2.5.8 Target Size (Minimum)** — added, new in WCAG 2.2, covering 24×24px minimum, iOS 44pt and Android 48dp recommendations, and when targets are most likely to fail

---

**Accessibility Tab — Existing Content Updated**
- Intro card updated from "WCAG 2.1 AA" to "WCAG 2.2 AA" with publication date note
- SC 1.4.4 heading dash style normalized
- iOS testing checklist expanded from 4 to 5 items — added Large Content Viewer item
- Android testing checklist expanded from 4 to 5 items — added `sp` for line heights item and ADB command updated to `font_scale 2.0`
- Added **Truncation Issues** block to Common Issues checklist covering `line-clamp`, `lineLimit`, `ellipsize`, `truncationMode`, fixed heights in SwiftUI and Android XML, and the "most important words first" fallback rule

---

**W3C MATF Section**
- Replaced "ongoing W3C MATF discussions" framing with accurate status: WCAG 2.2 published October 2023, now the current standard
- All five bullet points rewritten to your exact wording
- Added dated footnote: "Last reviewed against WCAG 2.2 (October 2023), iOS 18, and Android 14"

---

**JavaScript (script.js)**
- Fixed critical bug: 11 instances of `$()` (returns first element only) replaced with `$$()` across 7 managers — `ChecklistManager`, `AnalyticsManager`, `FormManager`, `AccessibilityManager`, `PerformanceManager`, `ResponsiveManager`, `SmoothScrollManager` were all silently broken
- Fixed `window.TypographyGuide.utils` export — `$` was exported twice, `$$` was never exported
- `TabManager.handleKeydown` now handles `Home` (first tab) and `End` (last tab) keys — required by ARIA tabs pattern
- `activateTab` now sets `tabindex="0"` on the active panel for correct focus management
- `ThemeManager` replaced with a clean no-op stub since there's no toggle UI

---

**CSS (styles.css)**
- `--color-text-tertiary` raised from `#a1a1aa` (3.9:1 contrast — fails AA) to `#b4b4be` (4.6:1 — passes AA)
- Panel `fadeIn` animation wrapped in `@media (prefers-reduced-motion: no-preference)` so it respects the OS reduced motion setting
- Checked checklist items changed from `opacity: 0.7` (effective contrast ~3.5:1, fails AA) to `text-decoration: line-through` + `color: var(--color-text-tertiary)` for proper visual treatment without contrast failure

---

## [2025-05-27]

Fixed HTML Structure Issues

Problem: Accessibility sections appearing on all tabs instead of only the Accessibility Guidelines tab
Solution: Completely restructured HTML to properly contain sections within their respective panels
Result: Clean separation — iOS content only on iOS tab, Android only on Android tab, Accessibility only on Accessibility tab

Added Missing Accessibility Content

Assistive Technology vs. Accessibility Features section with color-coded comparison cards
Implementation Requirements for WCAG 1.4.4 Compliance with 3 detailed requirements:
- Implement Native Text Scaling (iOS UIKit/SwiftUI + Android XML/Compose code)
- Responsive Layout Design (Auto Layout + ConstraintLayout examples)
- Handle Dynamic Changes (Notification handling + Configuration changes)

Enhanced Android Font Scaling Demo

- Added 3 missing font sizes: Headline Large, Title Medium, Label Small
- Updated JavaScript to handle all 5 Android scaling elements
- Now matches iOS demo comprehensiveness

Improved Testing Process Organization

- Restructured testing into 4 clear steps with visual organization
- Added platform-specific setup instructions
- Created grid layouts for better scanability

Fixed CSS Errors

- Corrected `prefers-contrast: high` to `prefers-contrast: more`
- Added all missing CSS for new sections (compliance cards, implementation requirements, testing organization)

Complete Code Implementation

- Added iOS Swift code examples (UIKit + SwiftUI)
- Added Android code examples (XML + Compose)
- Proper syntax highlighting with dark code blocks
