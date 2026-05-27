# Frontend Architecture

## File Organization
- `src/components/`: Houses all React components. Components should be strictly self-contained except for global state access.
- `src/store/`: Contains the Zustand configuration (`useStore.js`).
- `src/App.jsx`: Main entry point. Handles top-level routing combining `react-router-dom`.
- `index.css`: Tailwind entry point. No custom CSS should be written here unless absolutely necessary (e.g., custom scrollbars).

## Zustand Store Schema
The global UI store (`useStore`) holds core relational data specifically used for mapping frontend interactions without requiring constant backend refetching:

```javascript
/* src/store/useStore.js */
{
  user: {
     id, name, email, college, homeCountry, currentCountry, dob, gender, bio, profileImage
  },
  connections: [
    { /* Identical schema to peer objects */ }
  ],
  setUser: (user payload),
  updateUser: (partial updates),
  addConnection: (single peer object)
}
```

## Styling Patterns
- **Colors:** Deep slates (`slate-900`, `slate-800`) paired with vibrant indigos (`indigo-500`, `indigo-600`).
- **Glassmorphism Base:** `bg-slate-800/40 backdrop-blur-xl border border-slate-700/50`.
- **Gradients:** Subtle background gradients/blobs using extreme blur `blur-[120px]`.
- **Shadows:** Use glowing colored shadows for primary buttons: `shadow-[0_0_20px_rgba(79,70,229,0.4)]`.
