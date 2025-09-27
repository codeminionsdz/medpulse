# MedPulse Medical Academy Design Guidelines

## Design Approach
**Reference-Based Approach** - Drawing inspiration from modern educational platforms like Coursera, Khan Academy, and medical platforms like Medscape, combined with clean administrative interfaces like Notion and Linear for the admin panel.

## Core Design Elements

### Color Palette
**Brand Colors (as specified):**
- Primary: Dark Navy Blue (#1E2A5E) → 228 70% 24%
- Secondary: Turquoise Green (#00A89E) → 176 100% 33%
- Neutral: White and Gray variations

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Text Primary: 228 70% 15%
- Text Secondary: 0 0% 45%

**Dark Mode:**
- Background: 228 25% 8%
- Surface: 228 20% 12%
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 70%

**Status Colors:**
- Success (Correct Answer): 142 76% 36%
- Error (Wrong Answer): 0 84% 60%
- Warning (Locked Content): 38 92% 50%

### Typography
- **Primary Font:** Inter (Google Fonts) - Clean, medical-grade readability
- **Headings:** Font weights 600-700, sizes from text-lg to text-3xl
- **Body:** Font weight 400-500, text-sm to text-base
- **UI Elements:** Font weight 500, text-xs to text-sm

### Layout System
**Spacing Framework:** Tailwind units of 2, 4, 6, and 8 as primary spacing values
- Micro spacing: p-2, m-2 (8px)
- Standard spacing: p-4, m-4 (16px)
- Section spacing: p-6, m-6 (24px)
- Major spacing: p-8, m-8 (32px)

### Component Library

**Navigation:**
- Sidebar: Fixed left panel with medical icons (Heroicons)
- Width: w-64 on desktop, mobile drawer overlay
- Brand logo at top with MedPulse branding

**Content Cards:**
- Quiz/Exam cards: Rounded corners (rounded-lg), subtle shadows
- Lock icons for paid content with blur overlay
- Progress indicators with turquoise accent bars

**Interactive Elements:**
- Quiz answers: Full-width buttons with clear hover states
- Correct answers: Green background with checkmark
- Wrong answers: Red background with X mark
- Navigation: "Next" buttons with turquoise primary color

**Forms & Inputs:**
- Consistent border radius (rounded-md)
- Focus states with turquoise ring
- File upload areas with dashed borders
- Payment proof upload with preview capability

**Data Visualization:**
- Statistics charts using subtle gradients
- Progress bars with turquoise primary color
- Score displays with large, readable typography

**Admin Panel:**
- Table layouts for content management
- Action buttons grouped logically
- Status badges for payment approvals
- Modal dialogs for content editing

### Content Organization

**Student Interface:**
- Dashboard: Grid layout showing recent activity, progress metrics
- Quiz Interface: Single question per screen, clean answer layout
- Exam Interface: Timer prominently displayed, file management area
- Favorites: Grid of saved content with easy removal options

**Admin Interface:**
- Password protection screen with medical-themed background
- Content management tables with inline editing
- Payment review interface with image previews
- Student statistics with filterable data tables

### Images
**Hero Section:** No large hero image - focus on clean, functional dashboard layout upon login
**Content Images:** Quiz questions may include medical diagrams/images - display with rounded corners and proper aspect ratios
**Avatars/Icons:** Medical-themed iconography throughout using Heroicons medical subset
**Background Elements:** Subtle geometric patterns in brand colors for visual interest without distraction

### Responsive Behavior
- **Desktop:** Full sidebar navigation, multi-column layouts
- **Tablet:** Collapsible sidebar, adjusted grid systems
- **Mobile:** Bottom navigation bar, single-column layouts, touch-optimized quiz interfaces

### Light/Dark Mode Toggle
- Prominent toggle in top navigation
- Smooth transitions between modes
- Consistent brand color application across both themes
- Proper contrast ratios maintained in both modes

This design system emphasizes medical professionalism while maintaining educational accessibility, ensuring both students and administrators can efficiently navigate their respective interfaces.