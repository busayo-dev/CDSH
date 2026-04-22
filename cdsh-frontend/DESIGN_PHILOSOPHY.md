# CDSH Admin Frontend - Design Philosophy

## Design Movement
**Modern Enterprise Minimalism** - A sophisticated, clean aesthetic that prioritizes clarity and efficiency while maintaining visual warmth and approachability. Inspired by contemporary SaaS dashboards and enterprise tools that balance professionalism with human-centered design.

## Core Principles

1. **Clarity First**: Information hierarchy is paramount. Every element has a clear purpose and visual weight proportional to its importance.
2. **Efficient Interactions**: Modals for forms, inline actions for quick updates, and progressive disclosure to avoid overwhelming the user.
3. **Subtle Sophistication**: Depth through soft shadows, refined typography, and strategic use of whitespace rather than decorative elements.
4. **Accessibility & Responsiveness**: WCAG AA compliant, keyboard-navigable, and fully responsive across all devices.

## Color Philosophy

**Primary Palette:**
- **Primary Blue** (`oklch(0.623 0.214 259.815)`): Trust, professionalism, and action. Used for CTAs, links, and key interactions.
- **Neutral Grays**: Carefully calibrated grays for text, borders, and backgrounds to ensure readability and reduce visual fatigue.
- **Success Green** (`oklch(0.577 0.245 27.325)` inverted): For positive actions and confirmations.
- **Accent Slate**: Soft slate for secondary actions and hover states.

**Reasoning**: The color palette evokes professionalism and trustworthiness while maintaining warmth through carefully chosen neutrals. The light theme ensures accessibility and reduces eye strain during long admin sessions.

## Layout Paradigm

**Sidebar + Content Layout**: A persistent left sidebar with collapsible navigation, paired with a full-width content area. This structure:
- Provides consistent navigation across all admin pages
- Allows for quick context switching between modules
- Scales well for both desktop and tablet views
- Maintains a clear visual hierarchy

**Grid System**: 12-column responsive grid with consistent spacing (8px base unit) for alignment and rhythm.

## Signature Elements

1. **Data Tables with Inline Actions**: Clean, scannable tables with hover-activated action buttons (edit, delete, view details).
2. **Modal Forms**: All create/edit operations use modals to maintain context and prevent accidental navigation.
3. **Card-Based Dashboards**: Modular card components for stats, charts, and quick actions.
4. **Breadcrumb Navigation**: Contextual breadcrumbs at the top of pages for easy navigation.

## Interaction Philosophy

- **Instant Feedback**: All actions provide immediate visual feedback (loading states, success/error toasts).
- **Confirmation Dialogs**: Destructive actions (delete) require confirmation to prevent accidents.
- **Smooth Transitions**: Subtle animations (fade-in, slide-up) for modals and state changes without being distracting.
- **Keyboard Shortcuts**: Power users can navigate using keyboard shortcuts (e.g., `Cmd+K` for search).

## Animation Guidelines

- **Modals**: Fade in with a subtle scale-up (0.3s ease-out)
- **Hover States**: Slight background color shift (0.15s ease)
- **Loading**: Smooth spinner rotation (1.5s linear, infinite)
- **Transitions**: All state changes use `ease-in-out` timing with 0.2-0.3s duration
- **No Distracting Motion**: Animations support usability, never distract from content

## Typography System

**Font Pairing:**
- **Display/Headings**: Geist (or similar modern sans-serif) - Bold, clean, and contemporary
- **Body/UI**: Inter - Highly legible, optimized for screens, excellent at small sizes

**Hierarchy:**
- **H1** (Page Titles): 32px, 700 weight, 1.2 line-height
- **H2** (Section Titles): 24px, 600 weight, 1.3 line-height
- **H3** (Subsections): 18px, 600 weight, 1.4 line-height
- **Body**: 14px, 400 weight, 1.5 line-height
- **Small/Labels**: 12px, 500 weight, 1.4 line-height

**Contrast**: All text meets WCAG AA standards (4.5:1 for normal text, 3:1 for large text).

---

## Implementation Notes

- Use Tailwind CSS utilities for all styling, with custom CSS only for complex animations
- Leverage shadcn/ui components for consistency and accessibility
- Use Lucide React icons exclusively for a cohesive icon system
- Maintain a 8px base spacing unit throughout (8, 16, 24, 32, 40, etc.)
- All forms use React Hook Form with Zod validation for type safety
- API calls use Axios with centralized error handling and retry logic
