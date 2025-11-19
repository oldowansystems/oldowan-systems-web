# Design Guidelines: Oldowan.ai Static Website

## User's Explicit Requirements

**Critical**: The user has provided complete HTML with inline styling and has explicitly requested:
- Deploy the exact HTML as index.html
- Keep styling inline as written
- No modifications to the design
- No framework conversion
- Host as-is

## Design Specifications from Provided HTML

### Visual Aesthetic
**Dark, minimalist tech aesthetic** with subtle gradients and refined typography. The design emphasizes clarity, professionalism, and modern engineering values.

### Typography System
- **System Font Stack**: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
- **Hero Title**: 40px (32px mobile), font-weight 600, line-height 1.1
- **Section Titles**: 12px uppercase, letter-spacing 0.16em
- **Card Titles**: 16px, font-weight 600
- **Body Text**: 13-16px, line-height 1.55-1.6

### Layout System
- **Container Max-Width**: 1080px
- **Padding**: 18-22px horizontal, responsive vertical spacing
- **Grid**: Auto-fit columns with 260px minimum, 22px gap
- **Card Minimum Height**: 140px

### Component Specifications

**Header**
- Border-bottom separator
- Logo mark: 30px circular gradient badge with "O" initial
- Logo text: Uppercase, wide letter-spacing (0.14em)

**Hero Section**
- 60px top padding, 40px bottom
- Max-width 650px for title, 540px for subtitle
- Clear hierarchy between title and subtitle

**Content Cards**
- 14px border-radius
- Subtle radial gradients
- Deep box-shadows (0 18px 35px rgba(0,0,0,0.45))
- 18px internal padding

**Footer**
- Border-top separator
- Contact email with link styling
- Subtle "Powered by" tagline at reduced opacity

### Asset Requirements
- **oldowan-icon.png**: Logo/icon asset (not currently used in HTML but requested for public folder)
- **building-photo.jpg**: Photo asset (not currently used in HTML but requested for public folder)

### Responsive Behavior
- Single breakpoint at 560px for hero title size reduction
- Grid auto-adjusts to single column on mobile via auto-fit minmax

**Implementation Note**: All styling is inline CSS within `<style>` tags. Preserve exactly as provided - no external stylesheets, no modifications.