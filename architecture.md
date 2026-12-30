# Luma Market — Architecture & Design

## Design movement
Editorial Japanese-Scandi commerce: quiet luxury, tactile materials, gallery-like spacing, and warm daylight.

## Core principles
- Product-first composition with generous breathing room.
- Warm neutrals, charcoal typography, and one ownable vermilion accent.
- Motion is soft and purposeful: reveal, glide, scale, and tactile press states.
- Every shopping action is immediate and reversible.

## Color philosophy
A parchment ground makes the storefront feel physical and calm; charcoal carries authority; vermilion creates a memorable spark for actions, sale moments, and the Luma sun mark.

## Layout paradigm
A magazine-like vertical narrative: asymmetrical hero, editorial category rails, wide split feature moments, and dense-but-breathable product shelves. Desktop uses intentional offset blocks instead of a uniform centered grid.

## Signature elements
1. The Luma sun-disc wordmark.
2. Hairline dividers and pill labels borrowed from gallery catalogues.
3. Vermilion cursor-like accents and floating “new / loved / limited” tags.

## Interaction philosophy
Browsing should feel like handling objects in a good shop. Hover reveals alternate imagery and metadata; adding to cart produces a small confirmation toast and updates the cart badge; drawers and modals slide in from the edge rather than interrupting the page.

## Animation
Use short ease-out transitions (180–450ms), staggered reveals on first load, gentle image scale on hover, and a subtle floating hero accent. Avoid constant movement and keep reduced-motion users comfortable.

## Typography system
Use Inter for UI and Fraunces for editorial display moments. Headlines are large, low-weight, sentence case; product names are compact and readable; metadata uses uppercase tracking.

## Brand essence
Considered objects for softer, slower living — for people who notice the little things. Calm, curious, tactile.

## Brand voice
Headlines: “Make room for better things.” CTAs: “Shop the edit.” Microcopy: “A small upgrade to your everyday.”

## Wordmark & logo
A custom-feeling Luma wordmark paired with a four-ray sun-disc glyph; the mark appears as a vermilion dot with fine charcoal rays.

## Signature brand color
Luma Vermilion: #E4533D.

## Technical architecture
React + TypeScript + Tailwind CSS + Framer Motion, using local client state for demo commerce interactions. Wouter provides route-aware views. Product data is kept in `client/src/pages/Home.tsx` as an intentionally simple frontend seam ready to move to tRPC/database-backed queries later. The managed server/database remain enabled for future auth, orders, and payments.
