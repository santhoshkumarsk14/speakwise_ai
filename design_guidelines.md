# SpeakWise AI Design Guidelines

## Design Approach & Philosophy

**Selected Approach**: Hybrid - Material Design principles combined with Linear's clean productivity aesthetics and Notion's approachable interface design.

**Rationale**: SpeakWise AI requires clarity for real-time feedback while maintaining an approachable, confidence-inspiring aesthetic for language learners. The interface must balance data density with visual calm.

**Core Principles**:
- **Clarity over decoration**: Every element serves user comprehension
- **Confidence through structure**: Consistent patterns build user trust
- **Real-time responsiveness**: Visual feedback confirms system is listening and processing
- **Progressive disclosure**: Show complexity only when needed

---

## Typography System

**Primary Font**: Inter (via Google Fonts)
- Headings: 600-700 weight
- Body: 400-500 weight
- Captions/Labels: 500 weight

**Type Scale**:
- Hero Headline: text-5xl md:text-6xl lg:text-7xl, font-semibold, leading-tight
- Section Headings: text-3xl md:text-4xl, font-semibold
- Card Titles: text-xl md:text-2xl, font-semibold
- Body Text: text-base md:text-lg, leading-relaxed
- UI Labels: text-sm font-medium, tracking-wide uppercase
- Captions: text-xs md:text-sm
- Correction Display: text-lg md:text-xl, leading-relaxed (for readability)

**Special Typography**:
- Code/Transcript Text: font-mono for original speech transcripts
- Error Highlights: font-medium with subtle underline decoration

---

## Layout & Spacing System

**Tailwind Spacing Primitives**: 4, 6, 8, 12, 16, 24, 32
- Component padding: p-4 to p-8
- Section spacing: py-16 md:py-24 lg:py-32
- Card spacing: p-6 md:p-8
- Gap between elements: gap-4, gap-6, gap-8
- Container max-width: max-w-7xl for content sections

**Grid System**:
- Landing features: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Pricing cards: grid-cols-1 md:grid-cols-3
- Dashboard quick actions: grid-cols-1 md:grid-cols-2 gap-6
- Analytics metrics: grid-cols-2 md:grid-cols-4

**Correction Interface Layout**:
- Split-panel design: grid-cols-1 lg:grid-cols-2
- Original speech (left), AI corrections (right)
- Mobile: stacked vertically with clear visual separation

---

## Component Library

### Navigation
**Header**: Fixed top navigation with backdrop blur
- Logo + product name (left)
- Navigation links center-aligned on desktop
- CTA buttons (right): "Login" + "Start Free" with distinct visual hierarchy
- Mobile: Hamburger menu with slide-in drawer

**Dashboard Sidebar** (Desktop only, ≥1024px):
- Fixed left sidebar, w-64
- Icon + label navigation items
- Active state: subtle background fill + accent indicator
- Collapsible on medium screens

### Cards & Containers
**Feature Cards** (Landing):
- Rounded corners: rounded-2xl
- Padding: p-8
- Icon container: w-12 h-12, rounded-xl with subtle background
- Hover: subtle lift effect with shadow transition

**Correction Cards** (Real-time interface):
- Border: subtle, rounded-xl
- Three-column internal layout:
  1. Original text (with strikethrough for errors)
  2. Corrected version
  3. Professional suggestion
- Visual hierarchy through text weight and spacing

**Session Report Cards**:
- Accordion-style expandable sections
- Metric displays: Large number + label pattern
- Progress rings for scores (fluency, grammar accuracy)

### Buttons & CTAs
**Primary Actions**: 
- Rounded: rounded-lg
- Padding: px-8 py-3 md:px-10 py-4
- Font: font-semibold, text-base
- Shadow: subtle on default, stronger on hover
- Blurred background when over images

**Secondary Actions**:
- Border style with transparent background
- Same sizing as primary

**Icon Buttons**:
- Circular: rounded-full
- Size: w-10 h-10 or w-12 h-12
- Center-aligned icon

### Form Elements
**Input Fields**:
- Rounded: rounded-lg
- Padding: px-4 py-3
- Border: 2px solid, increases on focus
- Labels: text-sm font-medium, mb-2
- Error states: border changes with error message below

**Microphone/Recording Controls**:
- Large circular button: w-20 h-20
- Pulsing animation during active recording
- Visual waveform indicator during speech

### Data Visualization
**Analytics Charts**: Use Recharts library
- Line charts for improvement trends
- Bar charts for mistake frequency
- Donut charts for fluency scores
- Consistent spacing: gap-8 between chart elements

**Stat Cards**:
- Large number display: text-4xl font-bold
- Label below: text-sm
- Trend indicator: small arrow icon with percentage change

### Overlays & Modals
**Modal Windows**:
- Centered: max-w-2xl
- Rounded: rounded-2xl
- Backdrop: blur with semi-transparent overlay
- Padding: p-8
- Close button: top-right corner

**Toast Notifications**:
- Fixed position: bottom-right
- Slide-in animation
- Auto-dismiss after 4 seconds
- Icon + message + dismiss button

---

## Landing Page Structure

### Hero Section (100vh)
**Layout**: Two-column grid (lg:grid-cols-2), items-center
- **Left Column**:
  - Eyebrow text: "AI-Powered English Coach"
  - Headline: "Speak Smarter, Sound Professional in Every Meeting"
  - Subheadline: 2-3 lines explaining real-time correction
  - CTA buttons: "Start Free Practice" + "Watch Demo" (gap-4)
  - Social proof: "Join 10,000+ professionals improving daily"
  
- **Right Column**: 
  - Large hero image/mockup showing the correction interface in action
  - Screenshot of split-panel correction display
  - Floating UI elements showing correction examples

### How It Works (3 Steps)
- Three-column grid on desktop
- Icon + number badge for each step
- Clear, concise descriptions
- Visual flow indicators between steps

### Feature Showcase
- Six feature cards in 3-column grid
- Icons from Heroicons
- Each card: Icon, title, 2-line description
- Alternating visual emphasis every 2 cards

### Real-Time Correction Demo Section
- Full-width container with subtle background
- Live animation showing text appearing → correction appearing
- Split-panel mockup matching actual product interface

### Pricing Section
- Three pricing tiers: Free, Pro, Team
- Cards with elevation hierarchy (Pro card elevated/featured)
- Feature list with checkmarks
- Clear CTA per tier
- "Enterprise" option with "Contact Sales" link

### Testimonials
- Carousel or 3-column grid
- User avatar, name, role
- Quote text: text-lg, italic
- Star rating display

### FAQ Section
- Accordion-style expandable questions
- 6-8 common questions
- Clean expand/collapse icons

### Footer
- Multi-column layout (4 columns desktop, stacked mobile)
- Product links, Resources, Company, Legal
- Newsletter signup form
- Social media icons
- Copyright text

---

## Dashboard Interface

### Dashboard Layout
- Header with user profile dropdown (right)
- Quick stats bar: Total sessions, Minutes practiced, Improvement score
- Main action cards: "Start Solo Practice" + "Create Meeting Room"
- Recent sessions list with timestamps
- Upgrade prompt for free users (if near limit)

### Practice/Meeting Interface
**Recording Panel**:
- Centered microphone control
- Waveform visualization during recording
- Timer display
- Participant indicators (meeting mode)
- "End Session" button always visible

**Correction Stream** (Real-time):
- Chat-style bubbles for each speech segment
- Left side: Original with inline error indicators
- Right side: Corrections in separate column
- Auto-scroll to latest
- Expandable "Why?" tooltips for suggestions

### Analytics Dashboard
- Date range selector at top
- Key metrics row: 4 stat cards
- Improvement trend line chart
- Top mistakes frequency bar chart
- Vocabulary suggestions word cloud or list
- Session history table: Date, Duration, Score, View Report link

---

## Images & Visual Assets

**Hero Section**: 
- Large screenshot/mockup of the correction interface showing a live meeting with split-panel corrections, professional quality, modern UI visible

**Feature Sections**:
- Interface screenshots showing key features (correction panel, analytics, meeting room)
- Optional: Illustrations of people in meetings feeling confident

**Testimonials**:
- User avatar images (can use placeholder services initially)

**Icons**: 
- Use Heroicons throughout for consistency
- Microphone, Chart, Users, Check, Alert icons prominently featured

---

## Animations & Micro-interactions

**Minimal Use**:
- Microphone pulse during active recording
- Smooth slide-in for correction suggestions (100-200ms)
- Progress bar for subscription usage
- Fade transitions for modal overlays
- Skeleton loaders during AI processing

**NO Animations For**:
- Page transitions
- Excessive hover effects
- Decorative movements

---

## Accessibility Standards

- Minimum contrast ratio: WCAG AA (4.5:1 for text)
- Focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Keyboard navigation support throughout
- Screen reader announcements for real-time corrections
- Sufficient tap targets: minimum 44x44px