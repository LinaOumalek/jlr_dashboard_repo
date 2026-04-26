JLR Programme Management Dashboard: Brand Identity & UI Guidelines

## 1. Design Philosophy
The visual identity of the JLR Programme Management Dashboard is built on the principle of **"Modern Luxury"**. It balances the precision of high-end engineering with the elegance of a premium automotive brand. Every visual element is designed to feel intentional, exclusive, and high-performance.

---

## 2. Color Palette
The palette is rooted in deep, dark tones to provide a "cinematic" backdrop, allowing data and key metrics to stand out with authority.

| Element | Hex Code | Usage |
| :--- | :--- | :--- |
| **JLR Gold** | `#c5a368` | Primary accent, primary metrics, active states, and focus elements. |
| **Obsidian Black** | `#050505` | Primary background for the login and core dashboard container. |
| **Deep Charcoal** | `#111214` | Secondary card backgrounds and section containers. |
| **Pure White** | `#FFFFFF` | Primary text and high-contrast icons. |
| **System Status (Green)** | `#22c55e` | Success states, "On Track" status, and growth metrics. |
| **System Status (Amber)** | `#f59e0b` | Warnings, "At Risk" status, and pending items. |
| **System Status (Red)** | `#ef4444` | Critical errors, "Delayed" status, and high-risk items. |

---
## 3. Typography
We use a dual-font system to separate narrative from technical data.

### **Primary Sans: Inter**
*   **Usage**: Headlines, navigation, labels, and general UI.
*   **Characteristics**: Clean, neutral, and highly legible at all sizes.
*   **Styling**: 
    *   **Hero Headlines**: Extra Light (200) or Black (900) for high contrast.
    *   **Micro-labels**: Uppercase with `tracking-[0.4em]` (wide letter spacing) to evoke luxury.

### **Technical Mono: JetBrains Mono**
*   **Usage**: Data values, percentages, project IDs, and timestamps.
*   **Characteristics**: Signals precision, accuracy, and engineering rigor.

---

## 4. UI Components & Layout patterns

### **The "Glass & Steel" Card**
*   **Background**: `bg-white/[0.02]` or `bg-[#111214]`.
*   **Border**: Thin `border-white/5` or `border-white/10`.
*   **Effect**: Subtle back-drop blur (`backdrop-blur-md`) when layered over gradients.

### **Interactive Elements**
*   **Buttons**: Solid Gold (`#c5a368`) with black text for primary actions. Large letter-spacing.
*   **Inputs**: Minimalist transparent fields with gold focus states.
*   **Hover states**: Subtle brightness increases (125%) or translation (move x/y by 2px) to provide premium feedback.
## 5. Iconography
We strictly use **Lucide React** for its clean, geometric, and consistent stroke weight (default 2px). 
*   Icons should never be filled; they should remain as high-quality line art.
*   Color should be used functionally (Gold for branding, RAG colors for status).

---

