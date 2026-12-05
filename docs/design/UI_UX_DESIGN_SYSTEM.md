# UI/UX Design System

**Status:** Premium visual refresh and canonical skill reader implemented on the finalization branch; browser, accessibility and visual QA pending

## Non-negotiable direction

The visual design in the original jailbreak prompt is retired. Retain its eight functional areas and interaction intent, but do not reuse its old layout, visual styling, screenshots, or terminal-like presentation.

Create a premium professional AI engineering workspace: clear, calm, confident, modern, information-dense only where useful, and visually consistent. Avoid cliché hacker screens, excessive neon, glowing text, matrix rain, cluttered panels, and decorative elements that compete with task content.

## Experience architecture

- Global shell: collapsible primary navigation, workspace/project switcher, command/search palette, notifications, profile/settings.
- Main workspace: page title and context, task-specific content, clear primary action.
- Optional inspector: contextual details, files, execution trace, permissions, or artifact preview.
- Chat workspace: conversation list, searchable history, project context, attachments, prompt library, composer, plan/progress, artifacts and verification report.
- Dashboard: active projects, recent tasks, system/provider health, skill and agent catalog, integration status, useful quick actions.
- Code Lab: editor/output/test panel with file tree and bounded run controls.
- Security Center: authorized scope, findings severity, evidence, remediation and audit trail.
- Settings: provider connections, platform adapters, permissions, privacy, theme, locale, data export/deletion.

## Visual foundations implemented in the first preview

1. Color roles: canvas, surface, elevated surface, text, muted text, border, primary, success, warning, danger, info; validate light and dark palettes.
2. Typography: readable UI sans family, clear type scale, tabular numerals for metrics, accessible line heights.
3. Spacing: consistent 4/8-based scale.
4. Shape/elevation: restrained radius and layered elevation, not excessive card nesting.
5. Components: navigation, buttons, inputs, tabs, tables, badges, dialogs, command palette, toasts, skeletons, empty/error states, charts, editor panels.
6. Motion: purposeful, short, respect reduced-motion settings.
7. Responsive behavior: desktop multi-pane; tablet collapsible/stacked panes; mobile single-column navigation and focused task views.

## Current implementation update

The finalization branch now adds a skip link, keyboard-accessible mobile navigation state, command search, a full canonical skill-source reader/copy action, production-build inclusion of the 19 skill files, refined mobile search behavior and explicit light-theme surface overrides. The local static workspace remains a preview: it does not execute code, run a live model or orchestrate tools. Server-backed account/chat/memory features remain optional.

## Remaining design workflow

Research patterns → define information architecture → produce low-fidelity wireframes → create high-fidelity design references → define tokens/components → implement shell and critical journeys → test responsive/accessibility → screenshot regression → review and refine.

## Required journeys

First launch/onboarding; activate Flick workspace; create/select project; start natural-language task; attach file; inspect plan and approve permissions; monitor task; review outputs/evidence; save/export; manage skills/providers; handle failure and recover; settings/privacy.

## Do not claim

Do not state the UI is professional, responsive, accessible, or visually verified until screenshots and tests of the implemented interface demonstrate it.
