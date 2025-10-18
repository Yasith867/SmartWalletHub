# MonadVote DApp Design Guidelines

## Design Approach
**System-Based with Web3 Best Practices**

Primary inspiration from modern Web3 applications (Uniswap, MetaMask, Linear) combined with Material Design principles for information-dense blockchain interactions. Focus on clarity, trust, and transaction transparency.

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 15% 8% (deep charcoal)
- Surface: 220 12% 12% (elevated surface)
- Surface Elevated: 220 10% 16% (cards, modals)
- Primary: 280 85% 65% (vibrant purple - Monad brand)
- Success: 142 76% 45% (transaction success)
- Error: 0 84% 60% (transaction failure)
- Warning: 38 92% 50% (pending states)
- Text Primary: 0 0% 98%
- Text Secondary: 220 10% 65%
- Border: 220 12% 20%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Surface Elevated: 220 20% 97%
- Primary: 280 75% 55% (adjusted for light bg)
- Text Primary: 220 15% 15%
- Text Secondary: 220 8% 45%
- Border: 220 12% 88%

**Accent Colors:**
- Info: 210 90% 58% (blockchain info, addresses)
- Monad Brand: Use purple as primary throughout

### B. Typography

**Font Stack:**
- Primary: 'Inter' (Google Fonts) - body text, UI elements
- Monospace: 'JetBrains Mono' (Google Fonts) - wallet addresses, transaction hashes, chain IDs

**Scale:**
- Display (h1): 2.5rem / 600 weight - page titles
- Heading (h2): 1.75rem / 600 weight - section headers
- Subheading (h3): 1.25rem / 600 weight - card titles
- Body: 1rem / 400 weight - standard text
- Small: 0.875rem / 400 weight - helper text, labels
- Micro: 0.75rem / 500 weight - status badges
- Mono: 0.875rem / 400 weight - technical data

### C. Layout System

**Spacing Primitives:**
Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistent spacing rhythm
- Micro spacing: p-2, m-2 (tight elements)
- Standard spacing: p-4, gap-4, m-4 (component padding)
- Section spacing: p-8, py-12 (cards, containers)
- Page margins: px-4 md:px-8 lg:px-16

**Container Structure:**
- Max width: max-w-7xl for main content
- Wallet/Account panels: max-w-md
- Proposal cards: max-w-2xl
- Full-width modals with max-w-4xl inner content

**Grid System:**
- Proposal lists: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Stats/metrics: grid-cols-2 md:grid-cols-4
- Wallet info sections: single column on mobile, 2-column on desktop

### D. Component Library

**Navigation:**
- Fixed top navbar: 64px height, backdrop blur, border-b
- Logo + DApp name (left), wallet connection status (right)
- Dark/light mode toggle, network indicator
- Mobile: hamburger menu with slide-out drawer

**Smart Account Creation Panel:**
- Card-based interface with clear step indicators (1. Generate → 2. Deploy → 3. Ready)
- Large "Create Smart Wallet" primary button
- Display: Account signer address (truncated), Smart account address (after creation)
- Deployment status badge (Pending/Deployed) with icon
- Progress indicator during deployment
- Transaction hash link to Monad Explorer

**Wallet Connection Card:**
- Prominent card showing connection status
- Display network (Monad Testnet badge with chain ID)
- Account address with copy button
- Balance display (MON)
- Deployment status indicator

**Proposal Cards:**
- Elevated cards (shadow-lg in light, border highlight in dark)
- Title (h3), description (truncated with "read more")
- Vote counts: Large upvote/downvote numbers with icons
- Progress bar showing vote distribution
- Primary action buttons: "Upvote" / "Downvote"
- Secondary info: Proposal ID, total votes
- "Already Voted" disabled state with checkmark

**Create Proposal Form:**
- Clean form with labels above inputs
- Title input: Large text field
- Description: Textarea with character counter
- Submit button: Full-width, primary color
- Form validation feedback inline

**Transaction Status:**
- Toast notifications: slide-in from top-right
- Success: green background, checkmark icon, explorer link
- Pending: amber background, spinner, "Transaction submitted"
- Error: red background, error icon, error message

**Status Badges:**
- Pill-shaped badges with icon + text
- Deployed: green with checkmark
- Pending: amber with spinner
- Not Deployed: gray with info icon
- Network badge: purple with Monad logo space

**Modals:**
- Centered overlay with backdrop blur
- Max width 2xl, padding p-8
- Close button (top-right)
- Proposal details modal: Title, full description, vote breakdown chart, voting buttons

### E. Interaction Patterns

**Button States:**
- Primary: purple bg, white text, subtle shadow
- Secondary: outline with purple border
- Disabled: 50% opacity, cursor-not-allowed
- Loading: spinner + "Processing..." text

**Transaction Feedback:**
- Optimistic UI updates where safe
- Clear loading states during blockchain interactions
- Always show transaction hash when available
- Link to explorer for verification

**Wallet Address Display:**
- Full address on hover/click to copy
- Truncated format: 0x1234...5678 (first 6, last 4)
- Copy button with checkmark feedback
- Monospace font

**Vote Interaction:**
- Immediate visual feedback on click
- Disable both buttons after vote
- Show transaction pending state
- Update counts after confirmation

### F. Visual Enhancements

**Minimal Animations:**
- Button hover: slight scale (1.02) + brightness increase
- Card hover: subtle lift (shadow increase)
- Loading states: gentle pulse for skeletons
- Toast: slide-in from right with fade
- NO complex animations - keep blockchain interactions clear

**Web3 Visual Elements:**
- Subtle grid pattern background (very low opacity)
- Gradient overlays on hero section only (purple to blue)
- Chain ID badge always visible in header
- Explorer link icons next to addresses/hashes

## No Large Hero Image
This is a utility-focused DApp - no hero image needed. The main page starts directly with wallet connection/creation interface, followed by proposal list.

**Visual Priority:**
1. Smart wallet creation/connection panel (top priority)
2. Network and deployment status (always visible)
3. Proposal list (clean cards in grid)
4. Transaction feedback (prominent but non-intrusive)

**Trust Signals:**
- Always show network name and chain ID
- Display contract addresses
- Link all transactions to Monad Explorer
- Show deployment status clearly
- Monospace fonts for all blockchain data