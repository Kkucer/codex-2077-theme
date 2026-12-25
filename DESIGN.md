# Afterglow · 余烬

The preset in `Theme/theme/afterglow.css` paints the existing desktop renderer. The app owns layout, font metrics, keyboard navigation, hit areas and scrolling. Keep the CSS independent of `deep-dive.css`; the two styles share the renderer marker and quota runtime.

| Role | Value | Use |
| --- | --- | --- |
| Canvas | `#100d12` | Unboxed assistant replies, right-aligned orbital mark |
| Panel | `#21141b` | Menus and elevated surfaces |
| Foreground | `#f5e9e6` | Messages and input, including light host mode |
| Secondary | `#bea6ac` | Captions, inactive navigation and hints |
| Ember | `#ff625c` | Composer bezel, navigation header and reply ticks |
| Signal | `#66e6ed` | Selection, keyboard focus, links and active controls |
| Activity | `#e2b28d` | Readable tool summaries, distinct from diff counts |

Use cut corners on the selected thread and diagonal marks on the composer. The original orbital glyph is shared with `macOS/Afterglow.svg`. Move the watermark farther off the reading column on narrow windows. Keep file rows opaque underneath, with green and red reserved for their native change counts. Use the system typeface for both Chinese and English and retain native code fonts.

When editing the stylesheet, regenerate its SHA-256 sidecar and run `node Theme/scripts/theme.mjs check --style=afterglow`. Check both system appearances, keyboard focus, disabled actions, long messages, compact activity labels and file summaries. The preview in `docs/afterglow.png` is a Chromium rendering of a synthetic conversation using the preset, not a capture of a personal session.
