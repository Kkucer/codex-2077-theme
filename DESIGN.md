# Alloy · 银翼

The macOS preset styles the native desktop renderer. The launcher retains `macOS/Afterglow.svg` and the CLI identifier `afterglow` for continuity. The Windows default remains Deep Dive.

| Role | Value | Use |
| --- | --- | --- |
| Cool white | `#f4f5f6` | Conversation pane |
| Silver | `#d5d9dd` | Brushed navigation and project controls |
| Ink | `#1c2024` | Body text and icons |
| Graphite | `#282d32` | Primary actions and tooltips |
| Signal orange | `#ff5a0a` | Selected thread detail, input focus and stop control |
| Oxide | `#983400` | Small accent text and focus outlines on light surfaces |

Keep the original orbit centered in the conversation pane. Size it against both pane width and viewport height. Its fine gray ticks and low-opacity fill stay behind text. Keep the side margins clear. Use the system typeface, native code themes and native hit areas. Keep file summaries opaque and preserve green and red change counts. The side panel seam follows the native shell. Short diagonal marks align with the launcher glyph.

`Theme/theme/brushed.png` is a locally synthesized grayscale texture, made by averaging noise along the horizontal axis at four scales. `Theme/theme/orbit.svg` adapts the former inline vector mark. Both are loaded from the local bundle and inlined by `Theme/scripts/theme.mjs`. Regenerate each edited file's `.sha256` with the lowercase hex digest of its bytes, then run `node Theme/scripts/theme.mjs check --style=afterglow`. The reported digest covers the final CSS including both assets.

`docs/afterglow.png` is a 1440 × 820 Chromium capture of `Theme/tests/alloy.html` using fictional content. Run `node --test Theme/tests/*.test.mjs` with Chrome available for rendering checks. Set `CHROME_BIN` to the browser executable if needed. Verify the real client's new chat, active thread, project selector, code blocks and keyboard focus after desktop updates.
