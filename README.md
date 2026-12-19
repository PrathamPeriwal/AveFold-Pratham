# Pratham Periwal — Personal profile

A responsive Software Engineer profile built with plain HTML, CSS and vanilla JavaScript. No framework, package installation or build step is required.

## Run locally

Open `index.html` in a browser. The Resume link opens the supplied `Pratham_Periwal___Resume.pdf` in a new tab. Keep it beside `index.html` or update the link if you rename it. Google Fonts supplies Inter and JetBrains Mono when online, with system fallbacks.

## Files

- `index.html` contains the page structure, SVG artwork and controls.
- `styles.css` contains the design tokens, responsive layout, themes and motion.
- `app.js` contains the interactions and the skill and project data.

The source files are separate for independently cacheable styles and scripts, readable markup, cleaner diffs and easier changes.

## Features

- Themes follow the operating system until an explicit choice is saved.
- The card has a clockwise border trace, gentle pointer tilt and nonmodal skill drawers.
- Featured projects expand in place, with one open at a time.
- Copy email has a fallback. Save contact downloads a vCard.
- The name and background have subtle motion. Reduced motion slows the border trace and disables the other animated effects.
- Keyboard help is available from the question-mark button.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| T | Switch theme |
| C | Copy email |
| 1 | Open Ledgerly |
| 2 | Open Pacer |
| ? | Show keyboard help |
| Esc | Close open panels |

Shortcuts are ignored while typing or holding Ctrl, Alt or Meta.

## Edit content

Edit `SKILLS` in `app.js` for skill names, contexts and proof tiles. Edit `PROJECTS` for project descriptions, highlights, tags and links. Project summaries and stack row labels live in `index.html`.

## Accessibility

The page includes a skip link, semantic landmarks, visible focus indicators and labeled controls. The skill drawer returns focus to its trigger. Keyboard help uses a native modal dialog with focus containment and restoration.

## How I used Codex

Codex helped implement the layout, interactions and motion, then checked the page in Chrome and documented the results.

## Testing

| Check | How I checked | Result |
| --- | --- | --- |
| Layout | Headless Chrome at all seven requested sizes, both themes, each project open and closed | No horizontal overflow. Requested desktop sizes fit with at least 24px below content. Smaller screens scroll naturally. |
| Desktop boundaries | Chrome checks across widths 1024–1920 and heights 640–800 after transitions settled | Checked grid of sizes passed spacing and fit checks. |
| Zoom | Changed Chrome's Page Zoom setting to 200% | Page reflowed without horizontal scrolling and Pacer opened. |
| Theme | Emulated both OS themes, inspected the first animation frame, reloaded with a saved choice and changed the OS theme live | Correct initial frame, persistence and OS sync. |
| Keyboard | Tabbed through controls, opened projects and drawers, exercised shortcuts, modifiers, typing and help focus | Focus indicators appeared and focus returned on close. |
| Contact | Opened the local page, copied with the Clipboard API and with it disabled, downloaded and inspected the vCard | Both copy paths showed the toast. Filename, fields and CRLF endings matched. |
| Motion | Compared computed dash offsets with reduced motion on and off | One trace moved at 7s normally and 14s with reduced motion. |
| Links and errors | Inspected destinations and accessible names, opened the local résumé, monitored console and requests | Correct destinations and résumé tab. No errors or failed requests observed. |
| Contrast | Calculated contrast for the text and accent colors against the solid theme backgrounds | Lowest checked pair was 5.02:1. |

### Troubleshooting log

- The footer competed with the project rows. Removed it and adjusted short-screen columns and spacing.
- Four independently dashed rectangles produced ticks. Replaced them with one animated, three-segment trace.
- Contact labels clipped at 320px. Tightened the narrow-screen node spacing and rechecked bounds.
- Collapsed project details appeared in the accessibility snapshot. Added explicit hidden states alongside inert handling.
- The résumé filename differed from the original link. Updated the link to the file present in the folder.

### Known limitations

Checks used Chrome on Windows with local files. Other browsers and physical assistive technologies were not tested. The first-frame check and early theme script support flash prevention, but do not establish paint behavior on every device. Contrast checks used solid color pairs, not a complete independent WCAG audit. External destination URLs were checked in the markup without visiting each site. Google Fonts requires a connection.
