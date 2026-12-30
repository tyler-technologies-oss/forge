# @tylertech/forge-ai

## 0.16.3

### Other Changes

- 2b5a888: Pick up the Forge motion refresh in the styles forge-ai compiles from Forge: the retuned and new easing tokens, the flat pressed state instead of the ripple, the focus indicator appearing without animation, and reduced-motion fades.

## 0.16.2

### Features

- 62c5310: **clarification-stepper**: add `forge-ai-clarification-stepper` component and `forge-ai-tool-clarification-stepper` tool renderer

## 0.16.1

### Features

- 3a3f161: **tool-call**: add `cancelled` tool call status for calls that end without a result

  Widening `ToolCall['status']` can break exhaustive status switches in consumer code.

- 3a3f161: **tool-call**: pass `toolDefinition` to element tool renderers
- 3a3f161: **assistant-response**: add `rendererOnly` to tool definitions so a tool call shows only its renderer, with no tool call indicator row; the renderer stays shown when the call errors or is cancelled

### Bug Fixes

- a75d0da: **markdown**: add `setTrustedImageOrigin()` for bundled consumers, enforce sanitizer forbid lists inside hooks, leave anchors without `href` inert, and keep `aria-*`/`role` attributes
- 3a3f161: **message-thread**: keep the thread pinned to the bottom when a tool renderer requests a scroll
- 57092e5: **tooltip**: keep the anchor's hover state while the tooltip animates in
- 57092e5: **tooltip**: open a hovered anchor's tooltip immediately, without the delay or slide-in animation, while another tooltip is open
- 57092e5: **tooltip**: skip the slide animation and keep the fade when the user prefers reduced motion

## 0.16.0

### Breaking Changes

- b2dca55: **forge-ai**: move to the Forge monorepo as a primitives-only package (see https://github.com/tyler-technologies-oss/forge/blob/main/packages/forge-ai/MIGRATION.md)
- b2dca55: **forge-ai**: remove unused button, icon-button, prompt-button, confirmation-prompt and attachment elements

### Features

- b2dca55: **forge-ai**: add `forge-ai-artifact-card`, `forge-ai-artifact-card-group`, `forge-ai-canvas` and `forge-ai-steps` components

### Bug Fixes

- b2dca55: **markdown**: harden sanitizer media handling
- b2dca55: **forge-ai**: fix dropdown, modal, dialog, tooltip and other primitive bugs

## 0.15.2

### Patch Changes

- 2f7433e: fix: return focus to the history button when Escape or light dismiss closes the launcher history popover
- 604755c: feat(sidebar): persist resized width per tab via sessionStorage with a localStorage fallback for new tabs, expose `width` property and `forge-ai-sidebar-resize` / `forge-ai-sidebar-chat-resize` events, retain width across expand/collapse

  BREAKING: `resizable` on `forge-ai-sidebar` and `forge-ai-sidebar-chat` is now `'on' | 'off'` (default `'on'`) instead of a boolean, so it can be disabled via attribute. Replace `.resizable=${false}` with `resizable="off"`.

## 0.15.1

### Patch Changes

- 0c70259: fix: history popover a11y, nested popover toggle leak, stale search reset

## 0.15.0

### Minor Changes

- a140e7b: feat(thread-history): make thread selection cancelable and add a failed-load state

### Patch Changes

- df678f4: fix(a11y): resolve chatbot accessibility audit findings
- 9f4bf82: fix(chatbot): stop sending stream event logs in request body
- 4515491: fix: normalize icon button density to medium across chat header

## 0.14.0

### Minor Changes

- 8834b49: feat(launcher): add support for chat history

  BREAKING: renamed thread-list API on `forge-ai-chatbot`/`forge-ai-conversations-panel` to match `forge-ai-chatbot-launcher`/`forge-ai-threads-search` vocabulary:
  - `recentThreads` -> `threads`
  - `showConversationRename`/`show-conversation-rename` -> `showThreadRename`/`show-thread-rename`
  - `showConversationDelete`/`show-conversation-delete` -> `showThreadDelete`/`show-thread-delete`
  - events `forge-ai-chatbot-conversation-{select,search,load-more,rename,delete}` -> `forge-ai-chatbot-thread-{select,search,load-more,rename,delete}`
  - types `ForgeAiChatbotConversation*EventData` -> `ForgeAiChatbotThread*EventData`

  `conversationsOpen`/`showConversations()`/`hideConversations()`/`toggleConversations()` are unchanged - they refer to the panel itself, not thread data.

## 0.13.13

### Patch Changes

- f82249d: fix(tool-calls): mount renderOnStart renderers before tool completion

## 0.13.12

### Patch Changes

- 5062920: feat(ai-chatbot): add addClientMessage/removeClientMessage API
- 8662d53: fix(thinking-indicator): show thinking indicator during between-step server turns
- 090fd8e: feat(tool-calls): surface error status and friendly names in native disclosure
- 07d435f: feat(conversations-panel): add loading indicator for recent chats
- b04422e: feat(markdown): forbid additional inputs when sanitizing
- e834a24: revert(data-table): stop freezing height at first paint

## 0.13.11

### Patch Changes

- c69ce37: fix(thinking-indicator): ensure thinking indicator is visible when streaming unhandled events
- fe40235: fix(a11y): resolve chatbot accessibility issues

## 0.13.10

### Patch Changes

- 2f6452e: fix(tool-call): fix tool call artifact spacing

## 0.13.9

### Patch Changes

- 5440757: fix(chatbot): remove internal tools cache to support dynamic tools

## 0.13.8

### Patch Changes

- ab84d27: feat(ai-thinking-indicator): update status messages for improved user feedback
- 6b2318d: feat(ai-threads): add selectedThreadId property for managing active thread selection

## 0.13.7

### Patch Changes

- 6f1d5f4: feat(ai-chatbot): add conversation-related event data types to exports
- 2eafa07: feat(ai-chatbot): add selectedThreadId property to manage active conversation thread
- be2b248: fix(ai-chat-header): update condition for rendering dropdown menu separator

## 0.13.6

### Patch Changes

- 6a831f0: feat(chatbot): add new CSS var to control header title color
- 1ad8d51: fix(data-table): render raw <a> text as HTML
- 6a831f0: feat(chatbot): expose clearOption property
- 7f0a6dc: feat(ai-tool-call-indicator): remove description and fix rendering artifacts
- 1ad8d51: fix(markdown): render tables and code blocks as scrollable

## 0.13.5

### Patch Changes

- 351ccd4: fix(ai-message-thread): render user markdown as complete content

## 0.13.4

### Patch Changes

- aa3c5c6: fix(message-thread): improve auto-scroll handling
- 5f12ca9: feat(chatbot): update thread name display logic with conditional rendering
- 8a5577c: fix(chatbot): fix error message content wrapping
- 04a5c34: feat(launcher): increase default font-size
- fc32709: feat(chatbot): add export option control to chatbot components
- a1aa22d: feat(chatbot): remove default empty state logo
- 03056d5: refactor(chatbot): update tool call UX and debug mode integration
- 1439791: feat: expose maxFileSize and acceptedFileTypes for file picker through chatbot base
- 8a5577c: feat(data-table): add CSV export button

## 0.13.2

### Patch Changes

- e375fac: fix(ai-dialog): use fixed positioning to avoid scrolling
- f46a425: fix(chatbot): add markdown table styling
- 0e21447: feat(launcher): allow for showing thread name via configuration
- ab42926: feat: added new threads and threads-search components
- 13e3bf0: feat(chatbot): add support for conversations
- 1ad03fd: refactor(agent-info): update agent info dialog values and layout
- 9f2e513: feat(chatbot): support generic context items
- ab42926: feat(chatbot): added `startNewChat()` method
- 10335c4: feat(sidebar): add resizable support
