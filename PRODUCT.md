# Codex 2077 Theme

## Platform

Desktop ChatGPT / Codex, in its existing web renderer. Windows uses the WPF console. The macOS launcher targets the Electron-based `com.openai.codex` app. Neither is a browser extension.

## Workflow

People read long replies, switch projects, inspect changes and compose requests while tools run. They need to distinguish their messages, activity, edits and the selected thread at a glance, in Chinese or English. Keep text legible in either system appearance and keep native zoom, input, keyboard navigation, control positions and diff semantics intact.

## Constraints

Styles are optional, window-local and removable. Use the existing loopback connection, renderer guard and layout rollback. Preserve the upstream default and license notices. Never publish actual chat content or local diagnostics as examples.
