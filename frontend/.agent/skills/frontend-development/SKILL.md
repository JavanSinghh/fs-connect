---
name: Frontend Development
description: This skill should be used when the user asks to "build a frontend component", "update the UI", "modify the dashboard", "create a page", or mentions React, Tailwind, framer-motion, or Zustand in the context of the FSC frontend. Provides rules for styling, animation, state management, and component structure.
version: 0.1.0
---

# FSC Frontend Development Guide

This skill outlines the standards for developing the Foreign Student Connect (FSC) frontend.

## Core Technologies
The FSC frontend runs on **Vite + React**. 
Styles are handled strictly by **Tailwind CSS**. 
Animations are powered by **Framer Motion**.
State management utilizes **Zustand**.
Icons are imported from **lucide-react**.

## Development Rules

Follow these rules when implementing or updating components:

1. **Prioritize Aesthetics:** Use rich, gradient-based dark modes (Slate/Indigo blend), glassmorphism (backdrop-blur), and consistent border treatments (`border-slate-700/50`).
2. **Animate Everything:** Wrap all notable UI transitions (modals, list items, page changes) in `framer-motion` `<motion.div>` elements. Never render static, instantaneous DOM changes for major views. Use `AnimatePresence` for components that mount/unmount.
3. **Use Global State Correctly:** Integrate with Zustand (`useStore`) for any state shared across views (like user profile, authentication state, messaging connections). Avoid deep prop-drilling.
4. **Use SVG Icons:** Always use `lucide-react` for iconography. Apply appropriate stroke widths and responsive sizing.
5. **Keep Components Modular:** Extract complex interfaces into smaller components (e.g., `ChatInterface`, `ProfileCard`, `ChatList`) instead of piling everything into one mega-component.

## Additional Resources

### Reference Files
For deep details on routing, state schema, and directory layout:
- **`references/architecture.md`** - Frontend architecture patterns and Zustand schema.

### Examples
For a ready-to-use template demonstrating our specific glassmorphism styling and animation setup:
- **`examples/ComponentTemplate.jsx`** - Standard component boilerplate.
