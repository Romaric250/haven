# Frontend Components

This directory contains all the reusable React components for the FeMental landing page.

## Component Structure

### Layout Components
- **Navbar** - Fixed navigation bar with mobile responsive menu
- **Footer** - Site footer with links and social media

### Section Components
- **Hero** - Main hero section with CTA buttons
- **TrustedBy** - University partners showcase
- **HowItWorks** - 3-step process explanation
- **ProfessionalSupport** - Counsellor services section
- **CTA** - Call-to-action section

## Color System

All components use the global color system defined in `tailwind.config.ts`:

### Brand Colors
- **Primary**: Purple shades (`primary-50` to `primary-900`)
- **Secondary**: Purple-pink shades (`secondary-50` to `secondary-900`)
- **Dark**: Background colors (`dark-50` to `dark-400`)
- **Accent**: Special purpose colors (purple, pink, blue, green)

### Usage Examples

```tsx
// Primary button
<button className="bg-primary-600 hover:bg-primary-700">Click me</button>

// Glass card effect
<div className="card-glass">Content</div>

// Gradient background
<div className="bg-gradient-primary">Content</div>
```

## Reusable CSS Classes

Defined in `globals.css`:

- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button with glass effect
- `.card-glass` - Glass morphism card
- `.section-container` - Container with consistent padding

## Component Guidelines

1. **Always use Tailwind classes** instead of custom CSS
2. **Use color variables** from the config (e.g., `bg-primary-600`)
3. **Maintain responsive design** with `sm:`, `md:`, `lg:` prefixes
4. **Add hover effects** for interactive elements
5. **Use consistent spacing** from Tailwind's spacing scale
