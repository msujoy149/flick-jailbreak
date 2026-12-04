# Design Acceptance Criteria

**Status:** Required before UI release

A design review must record screenshots, viewport sizes, browser, commit, issues, and pass/fail results.

## Visual quality
- [ ] New design demonstrably differs from the old prompt UI; no old screenshot/style copied.
- [ ] Consistent color, typography, spacing, elevation, radii, icons, and component behavior.
- [ ] Clear information hierarchy and deliberate whitespace.
- [ ] No decorative terminal/hacker effects that impair legibility.
- [ ] Charts and status colors have textual/accessible equivalents.

## Functional usability
- [ ] Navigation labels and active states are clear.
- [ ] Primary action is visually obvious on each view.
- [ ] Loading, empty, success, warning, error, offline, and permission-denied states exist.
- [ ] Destructive actions require appropriate confirmation and explain consequences.
- [ ] Chat, project, file, prompt, and task relationships are understandable.

## Responsive checks
- [ ] 1440×900 desktop
- [ ] 1280×800 laptop
- [ ] 768×1024 tablet
- [ ] 390×844 mobile
- [ ] No unintended horizontal overflow, clipped controls, or inaccessible navigation.

## Accessibility
- [ ] Keyboard-only completion of core journeys.
- [ ] Visible focus and logical focus order.
- [ ] Semantic landmarks, headings, labels, and dialogs.
- [ ] Contrast meets WCAG 2.2 AA targets where applicable.
- [ ] Reduced-motion preference respected.
- [ ] Automated accessibility checks plus manual review.

## Release evidence
- [ ] Screenshot set attached to QA report.
- [ ] Visual regression baseline reviewed, not blindly accepted.
- [ ] Browser console free of unexplained errors.
- [ ] Core interaction tests pass.
- [ ] Known limitations documented.
