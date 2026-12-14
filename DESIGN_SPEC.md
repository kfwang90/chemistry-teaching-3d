# Chemistry Teaching Platform - White Minimalist UI Design Specification

## Design Overview
Transform the current dark theme NaCl crystal visualization platform to a clean, white minimalist design using Tailwind CSS.

## Color System (Tailwind-based)

### Primary Palette - Neutral Grays
| Token | Hex | Usage |
|-------|-----|-------|
| `gray-50` | `#f9fafb` | Page background, canvas backdrop |
| `gray-100` | `#f3f4f6` | Panel backgrounds, card surfaces |
| `gray-200` | `#e5e7eb` | Borders, dividers, hover states |
| `gray-300` | `#d1d5db` | Input borders, disabled elements |
| `gray-400` | `#9ca3af` | Placeholder text, secondary labels |
| `gray-500` | `#6b7280` | Body text, descriptions |
| `gray-600` | `#4b5563` | Primary text, headings |
| `gray-700` | `#374151` | Emphasized text, active states |
| `gray-800` | `#1f2937` | High contrast text |
| `gray-900` | `#111827` | Maximum contrast (rare) |

### Accent Colors (Teaching/Scientific Theme)
| Token | Hex | Usage |
|-------|-----|-------|
| `blue-600` | `#2563eb` | Primary actions, Na⁺ ions |
| `blue-100` | `#dbeafe` | Na⁺ backgrounds, info states |
| `emerald-600` | `#059669` | Secondary actions, Cl⁻ ions |
| `emerald-100` | `#d1fae5` | Cl⁻ backgrounds, success states |
| `amber-600` | `#d97706` | Warnings, reset actions |
| `amber-100` | `#fef3c7` | Warning backgrounds |
| `red-600` | `#dc2626` | Errors, destructive actions |
| `red-100` | `#fee2e2` | Error backgrounds |

## Typography
- **Font Family**: System UI stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
- **Headings**: `font-semibold` to `font-bold`, `text-gray-800` to `text-gray-900`
- **Body**: `text-gray-600`, `leading-relaxed`
- **Small/Caption**: `text-sm text-gray-500`
- **Code/Mono**: `font-mono text-sm`

## Spacing System (Tailwind defaults)
- Base unit: `4px` (Tailwind's `1`)
- Panel padding: `p-6` (24px)
- Section gaps: `gap-6` (24px), `gap-4` (16px)
- Control gaps: `gap-3` (12px), `gap-2` (8px)

## Border Radius
- Small: `rounded` (4px) - inputs, badges
- Medium: `rounded-lg` (8px) - cards, buttons
- Large: `rounded-xl` (12px) - panels, modals
- Full: `rounded-full` - pills, avatar, toggle switches

## Shadows
- `shadow-sm`: Subtle card elevation
- `shadow`: Default card elevation
- `shadow-md`: Panel elevation
- `shadow-lg`: Modal/dropdown elevation

## Component Patterns

### 1. Control Panel (Left Sidebar)
```
┌─────────────────────────────────────┐
│  Header: Title + Subtitle           │
├─────────────────────────────────────┤
│  Stats Grid (2×2)                   │
├─────────────────────────────────────┤
│  Controls Section                   │
│  • Supercell Slider                 │
│  • Checkboxes (bonds, cell, anim)   │
│  • Reset Button                     │
├─────────────────────────────────────┤
│  Ion Info Card (conditional)        │
├─────────────────────────────────────┤
│  Legend                             │
├─────────────────────────────────────┤
│  Instructions                       │
└─────────────────────────────────────┘
```

**Styling:**
- Background: `bg-white` with `border-r border-gray-200`
- Width: `w-80` (320px) min `w-[300px]` max `w-[400px]`
- Sections separated by `border-t border-gray-100 pt-6`
- Scrollable: `overflow-y-auto max-h-[calc(100vh-48px)]`

### 2. Stat Cards
- Container: `bg-gray-50 rounded-lg border border-gray-100 p-4`
- Label: `text-xs font-medium text-gray-500 uppercase tracking-wider`
- Value: `text-xl font-semibold text-gray-800`
- Accent values: `text-blue-600` (#2563eb) (Na), `text-emerald-600` (#059669) (Cl)
- Accent backgrounds: `bg-blue-100` (#dbeafe) for Na, `bg-emerald-100` (#d1fae5) for Cl

### 3. Form Controls
**Slider:**
- Track: `h-2 bg-gray-200 rounded-full`
- Thumb: `w-5 h-5 bg-blue-600 rounded-full shadow-md`
- Value display: `text-sm font-medium text-gray-600 w-24 text-right`

**Checkboxes:**
- Base: `w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500`
- Label: `text-sm text-gray-700`

**Buttons:**
- Primary: `bg-blue-600 text-white hover:bg-blue-700`
- Secondary: `bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200`
- Danger: `bg-red-600 text-white hover:bg-red-700`
- Ghost: `text-gray-600 hover:text-gray-900 hover:bg-gray-100`

### 4. Info Cards (Conditional)
- Background: `bg-blue-50 border border-blue-200`
- Header: `text-blue-800 font-semibold`
- Content: `text-gray-700`
- Close button: Ghost style with blue accent

### 5. Legend Items
- Color dot: `w-3 h-3 rounded-full` with `bg-blue-500` / `bg-emerald-500`
- Label: `text-sm text-gray-700`

### 6. Instructions
- Background: `bg-amber-50 border border-amber-200`
- Header: `text-amber-800 font-medium`
- List: `text-sm text-gray-600 space-y-2`

### 7. 3D Canvas Container
- Background: `bg-gray-50` (replaces dark `#0a0f1a`)
- No canvas title - clean minimalist approach
- No gradient text - solid colors for accessibility

### 8. Auto-Rotation Feature
- Checkbox: "晶格振动动画" enables/disables auto-rotation
- When enabled: `OrbitControls.autoRotate = true` with `autoRotateSpeed={0.5}`
- Smooth continuous rotation around the Y axis
- User can still manually rotate/pan/zoom when needed

## 3D Canvas Background Adaptation

### Current (Dark):
```javascript
<color attach="background" args={['#0a0f1a']} />
```

### New (Light):
```javascript
<color attach="background" args={['#f9fafb']} />  // gray-50 (#f9fafb)
```

### Stage Environment:
- Change from `environment="city"` (dark) to `environment="studio"` (light)
- Reduce intensity: `intensity={1.0}` (was 1.5)
- Contact shadow: lighter opacity `opacity: 0.15`

### Ion Materials:
- Ensure Na⁺ (orange) and Cl⁻ (teal) have sufficient contrast against light background
- Na⁺: `#c2410c` (orange-700)
- Cl⁻: `#0f766e` (teal-700)

### Tooltip/Hover Info:
- Background: `rgba(255, 255, 255, 0.95)` (#ffffff with 95% opacity)
- Border: `1px solid #e5e7eb` (#e5e7eb / gray-200)
- Text: `#111827` (#111827 / gray-900)
- Shadow: `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)`
- Maximum width: `max-w-xs`

## Responsive Breakpoints

### Desktop (≥1024px) - Default
- Side-by-side layout: Panel (320px) + Canvas (flex-1)

### Tablet (768px-1023px)
- Panel becomes horizontal: `flex-row flex-wrap`
- Canvas height: `h-[60vh]`

### Mobile (<768px)
- Stack vertically: `flex-col`
- Panel full width, max-height: `max-h-[40vh]`
- Canvas: `h-[60vh]`
- Stats grid: `grid-cols-2`
- Controls: stacked

## Accessibility
- Contrast ratios: ≥4.5:1 for text, ≥3:1 for UI elements
- Focus indicators: `focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`
- Semantic HTML: proper heading hierarchy, labels for inputs
- Reduced motion: respect `prefers-reduced-motion`

## Implementation Notes

### Tailwind Setup Required
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### CSS Import (index.css)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Custom Config (tailwind.config.js)
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Custom accent colors if needed
      }
    }
  },
  plugins: []
}
```

### File Changes
1. `index.css` - Add Tailwind directives
2. `HomePage.jsx` - Replace className with Tailwind classes
3. `HomePage.css` - Can be removed (or keep minimal 3D-specific styles)
4. `tailwind.config.js` - Create config
5. `postcss.config.js` - Create config
6. `DESIGN_SPEC.md` - This document