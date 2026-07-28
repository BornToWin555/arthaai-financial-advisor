# ArthaAI Design System Rules
**For use with Figma MCP integration and codebase consistency**

Version: v1.0 | Date: 2026-07-06 | Prototype: `arthaai-prototype.jsx`

---

## 1. Project Structure

### Architecture
ArthaAI is a **single-file React prototype** — all components, tokens, translations, constants, and screens live in one `.jsx` file. There are no separate CSS files, no build pipeline, and no component folders.

```
arthaai-prototype.jsx
  ├── TRANSLATIONS {}          ← All i18n strings (12 languages)
  ├── useT(lang) hook          ← Translation resolver
  ├── CONSTANTS (SCREEN, LANGUAGES, QUICK_ACTIONS, etc.)
  ├── S {} design tokens       ← Inline style primitives
  ├── Shared components        ← GradientButton, Card, TopBar, BottomNav, etc.
  ├── Screen components        ← LanguageScreen, WelcomeScreen, HomeScreen, etc.
  └── App()                    ← Root with screen router
```

### Screen Router
Navigation is state-driven — no React Router. The active screen is stored in `useState`.

```jsx
const SCREEN = {
  LANGUAGE: "language", WELCOME: "welcome", SIGNUP: "signup",
  OTP: "otp", HOME: "home", LEARN: "learn", TOOLS: "tools", PROFILE: "profile",
};

const [screen, setScreen] = useState(SCREEN.LANGUAGE);
// Navigate: setScreen(SCREEN.HOME)
```

### Screen Flow
```
LANGUAGE → WELCOME → SIGNUP → OTP → HOME
                  ↘ (guest)       ↗
                           HOME → LEARN / TOOLS / PROFILE
```

---

## 2. Design Tokens

All tokens are defined in the `S` object as inline CSS-in-JS style fragments. Always use `S.*` references — never hardcode hex values directly in component JSX.

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `S.bg` | `#0A0A0F` | Page/screen background |
| `S.surface` | `#13131A` + border `#1E1E2E` | Cards, panels, inputs |
| Gradient start | `#4A00FF` | Primary gradient (purple-blue) |
| Gradient end | `#8B2EFF` | Primary gradient (purple) |
| Gradient text end | `#D14DFF` | Logo/heading gradient |
| Text primary | `#FFFFFF` | Headings, labels |
| Text secondary | `#9A9AB0` | Subtitles, placeholders |
| Text muted | `#6B6B80` | Hints, helper text |
| Border | `#1E1E2E` | Card borders, dividers |
| Border input | `#2D2D40` | Form field borders |
| Success | `#22C55E` | Positive states, cheapest tag |
| Warning | `#F59E0B` | Caution states |
| Error | `#EF4444` | Destructive actions, errors |
| Active purple tint | `rgba(139,46,255,0.2)` | Icon button active state |
| Purple accent bg | `rgba(139,46,255,0.15)` | Chip/badge backgrounds |

```js
const S = {
  bg: { backgroundColor: "#0A0A0F" },
  surface: { backgroundColor: "#13131A", border: "1px solid #1E1E2E" },
  gradientBg: { background: "linear-gradient(135deg, #4A00FF 0%, #8B2EFF 100%)" },
  gradientText: {
    background: "linear-gradient(135deg, #8B2EFF, #D14DFF)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
  },
  glow: { boxShadow: "0 0 30px rgba(139,46,255,0.25)" },
  glowSm: { boxShadow: "0 0 14px rgba(139,46,255,0.2)" },
  textPrimary: { color: "#FFFFFF" },
  textSec: { color: "#9A9AB0" },
  success: { color: "#22C55E" },
  warning: { color: "#F59E0B" },
  error: { color: "#EF4444" },
};
```

### When mapping from Figma
- Figma `Surface/Default` → `S.surface`
- Figma `Background/App` → `S.bg`
- Figma `Brand/Primary` → `S.gradientBg`
- Figma `Text/Primary` → `#FFFFFF`
- Figma `Text/Secondary` → `#9A9AB0`
- Figma `Status/Success` → `#22C55E`
- Figma `Status/Error` → `#EF4444`

---

## 3. Typography

No external font library is imported in the prototype. Font declarations are in the `<style>` block inside the Root `App` component.

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
font-family: 'Inter', system-ui, sans-serif;
```

### Type Scale

| Use | Size | Weight | Color |
|---|---|---|---|
| App logo | 32px | 900 | `S.gradientText` |
| Screen title | 28–32px | 900 | `#FFFFFF` |
| Section heading | 18–22px | 800 | `#FFFFFF` |
| Card heading | 16px | 700 | `#FFFFFF` |
| TopBar title | 16px | 600 | `#FFFFFF` |
| Body text | 14–15px | 400–600 | `#FFFFFF` |
| Secondary body | 13–14px | 400 | `#9A9AB0` |
| Caption / label | 11–12px | 400–700 | `#9A9AB0` or `#6B6B80` |
| Button text | 15–17px | 700 | `#FFFFFF` |
| Nav tab label | 11px | 400/700 | `#9A9AB0` / `#C084FC` |

**Minimum font size rule: 11px absolute minimum. Never go below this.**

---

## 4. Spacing & Layout

### Phone Frame
- Viewport: **390 × 844px** (iPhone 14 equivalent)
- Outer radius: `44px`
- Box shadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 0 1px #1E1E2E`

### Spacing Primitives (inline values used)
| Context | Value |
|---|---|
| Screen horizontal padding | `16–24px` |
| Card padding | `16px` |
| Card border-radius | `18–24px` (cards), `14px` (inputs), `100px` (pills/buttons) |
| Gap between cards | `10–12px` |
| TopBar padding | `12px 20px` |
| BottomNav padding | `10px 0 8px` |
| Form field height | `52px` |
| Icon button size | `36 × 36px` |
| Primary button height | `56px` |

### Grid
- Quick actions: `grid-template-columns: 1fr 1fr` (2-col)
- Occupations: `grid-template-columns: 1fr 1fr 1fr` (3-col)
- Language chips: `grid-template-columns: 1fr 1fr 1fr 1fr` (4-col)

---

## 5. Component Library

### GradientButton
Primary CTA. Two variants: filled (gradient) and outlined.

```jsx
<GradientButton onClick={fn}>Label</GradientButton>          // filled
<GradientButton outline onClick={fn}>Label</GradientButton>  // outlined
<GradientButton disabled>Label</GradientButton>              // disabled (opacity 0.4)
```
- Height: `56px`, border-radius: `100px`, font: `700 17px`
- Filled: `S.gradientBg` + `S.glowSm`
- Outline: `border: 1.5px solid #8B2EFF`, color: `#C084FC`

### Card
General surface container for content blocks.

```jsx
<Card>content</Card>
<Card onClick={fn}>clickable card</Card>
<Card style={{ marginBottom: 14 }}>custom spacing</Card>
```
- Background: `S.surface`, border-radius: `20px`, padding: `16px`

### TopBar
Sticky navigation bar. Conditionally shows Back or Logo on left; Home, Globe, Mic, Bell on right.

```jsx
<TopBar
  title="Screen Title"    // optional — shown beside back button
  onBack={fn}             // shows ArrowLeft; omit to show ArthaAI logo
  onHome={fn}             // shows Home icon; omit to hide
  onLanguage={fn}         // Globe icon
  onVoice={fn}            // Mic icon
  onBell={fn}             // Bell icon
/>
```
- Height: `~54px`, sticky, `z-index: 50`
- Background: `rgba(10,10,15,0.95)` + `backdropFilter: blur(12px)`

### IconBtn
Circular icon button used in TopBar and action areas.

```jsx
<IconBtn icon={Globe} onClick={fn} />
<IconBtn icon={Globe} onClick={fn} active />  // purple tint bg
```
- Size: `36 × 36px`, border-radius: `50%`
- Default color: `#9A9AB0` | Active color: `#C084FC`

### BottomNav
4-tab navigation. Tabs are driven by `SCREEN` constants.

```jsx
<BottomNav current={activeTab} onChange={handleTabChange} lang={lang} />
```
- Icons: `Home, BookOpen, Layers, User` (Lucide)
- Active color: `#8B2EFF` (icon), `#C084FC` (label)
- Background: `#0D0D14`, sticky at bottom, `z-index: 50`

### VoiceFAB
Floating action button for voice. Pulsing animation every 2 seconds.

```jsx
<VoiceFAB onOpen={fn} />
```
- Size: `60 × 60px`, circular, `S.gradientBg`
- Position: `absolute, bottom: 80px, right: 20px, z-index: 40`
- Uses `PulseRing` component for animation

### PulseRing
Animated pulse rings around a circular element.

```jsx
<div style={{ position: "relative" }}>
  <PulseRing active={isActive} />
  <Mic size={26} color="#fff" />
</div>
```

### Waveform
Animated bar waveform for voice-active state.

```jsx
<Waveform active={isListening} />
```
- 10 bars, height animated via CSS when `active=true`
- Bar width: `3px`, gap: `3px`, total height: `28px`

### VoiceSheet
Bottom sheet overlay for voice input.

```jsx
<VoiceSheet onClose={fn} lang={lang} />
```
- Full-screen overlay `rgba(0,0,0,0.7)` + blur
- Sheet: `S.surface`, `border-radius: 28px 28px 0 0`
- Contains hold-to-speak mic button + prompt suggestions

---

## 6. Icon System

### Library
**Lucide React** — `lucide-react` package (or `lucide` UMD for standalone HTML).

```js
import {
  Mic, Home, BookOpen, Layers, User, Bell, Globe, ChevronRight,
  Shield, ArrowLeft, Check, Play, X, Search, Plus, AlertTriangle,
  Building2, TrendingUp, ShieldAlert, SendHorizontal, Target,
  BarChart2, BookMarked, Wallet, Info, Star, Volume2, Radio,
  DollarSign, Landmark, GraduationCap, Banknote, BadgeAlert,
  Repeat2, ClipboardList, Flag, Eye, EyeOff, PhoneCall
} from "lucide-react";
```

### Icon Sizes
| Context | Size |
|---|---|
| TopBar icons | `20px` |
| BottomNav icons | `22px` |
| Form/card action icons | `18–20px` |
| VoiceFAB mic | `26px` |
| Large screen mic (Welcome) | `40px` |
| Inline text icons | `14–16px` |

### Icon Color Rules
- Default / inactive: `#9A9AB0`
- Active / selected: `#8B2EFF` or `#C084FC`
- On gradient background: `#FFFFFF`
- Success context: `#22C55E`
- Error / destructive: `#EF4444`

### Data Arrays with Icons
Icon references in data arrays use the imported component directly:

```js
const QUICK_ACTIONS = [
  { icon: Landmark, labelKey: "openBank", color: "#4A00FF" },
  // ...
];
// Usage:
{QUICK_ACTIONS.map(({ icon: Icon, labelKey, color }) => (
  <Icon size={20} color={color} />
))}
```

---

## 7. Styling Approach

### Method
**Inline CSS-in-JS** — all styles are JavaScript objects passed directly to the `style` prop. No CSS files, no CSS Modules, no Styled Components, no Tailwind.

```jsx
// Correct pattern
<div style={{ backgroundColor: "#13131A", borderRadius: 20, padding: 16 }}>

// Extend with spread
<div style={{ ...S.surface, borderRadius: 24, marginBottom: 16 }}>
```

### Style Composition Rules
1. Always start with `S.*` token spread, then override specific properties
2. Never hardcode colors inline — reference the token object
3. For gradient backgrounds use `S.gradientBg` spread, not raw CSS strings
4. `borderRadius` values are always numbers (px), not strings

### Animations
Defined in a `<style>` tag inside the Root `App` component:

```css
@keyframes ping {
  75%, 100% { transform: scale(2); opacity: 0; }
}
@keyframes wave {
  from { transform: scaleY(0.5); }
  to   { transform: scaleY(1); }
}
```

### No Dark Mode Toggle
The app is dark-only. There is no light/dark mode switch. All colors assume a dark background.

---

## 8. Multilingual System

### Architecture
Flat key-value translation object per language. 12 languages supported.

```js
const TRANSLATIONS = {
  en: { tagline: "Your voice. Your money. Your guide.", ... },
  hi: { tagline: "आपकी आवाज़। आपका पैसा। आपका मार्गदर्शक।", ... },
  // mr, bn, ta, te, kn, ml, or, bho, as, mni
};
```

### Language Codes
`en` · `hi` · `mr` · `bn` · `ta` · `te` · `kn` · `ml` · `or` · `bho` · `as` · `mni`

### useT Hook
```js
function useT(lang) {
  const code = lang || "en";
  return (key) => (TRANSLATIONS[code] && TRANSLATIONS[code][key])
    || TRANSLATIONS.en[key]   // fallback to English
    || key;                   // fallback to key itself
}

// Usage in any screen component:
const t = useT(lang);
<span>{t("openBank")}</span>
```

### labelKey / titleKey Pattern
Data arrays never store raw label strings. They store translation key references:

```js
// Correct
{ icon: Landmark, labelKey: "openBank", color: "#4A00FF" }
// Render: {t(labelKey)}

// Wrong — do not do this
{ icon: Landmark, label: "Open Bank Account", color: "#4A00FF" }
```

This applies to: `QUICK_ACTIONS` (labelKey), `LEARN_MODULES` (titleKey), `BottomNav tabs` (labelKey).

---

## 9. Screen Component Contract

Every screen component follows this prop signature pattern:

```jsx
function [Name]Screen({ lang, onBack, onHome, onLanguage, ...screenSpecificProps }) {
  const t = useT(lang);
  return (
    <div style={{ ...S.bg, display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <TopBar title={t("screenTitle")} onBack={onBack} onHome={onHome} onLanguage={onLanguage} ... />
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {/* screen content */}
      </div>
    </div>
  );
}
```

### Navigation Props (all screens)
| Prop | Destination | Present on |
|---|---|---|
| `onBack` | Previous screen | All except Language |
| `onHome` | Home screen | All except Home |
| `onLanguage` | Language screen | All main tab screens |
| `onVoice` | VoiceSheet open | All main tab screens |

### Pre-auth screens (Language, Welcome, Signup, OTP)
- Use custom top bars (not `TopBar` component) except Welcome/Signup/OTP
- Language screen: minimal header with only Home icon
- Signup/OTP: custom header div with Back + title + Home icon

---

## 10. Figma → Code Mapping Rules

When translating Figma frames to this codebase:

### Colors
Map Figma color styles directly to `S.*` tokens or hex values defined above. Do not introduce new hex values — extend `S` if needed.

### Components
| Figma Component | Code Component |
|---|---|
| Primary CTA button | `<GradientButton>` |
| Secondary/ghost button | `<GradientButton outline>` |
| Card / surface | `<Card>` |
| Navigation header | `<TopBar>` |
| Bottom navigation | `<BottomNav>` |
| Floating mic button | `<VoiceFAB>` |
| Voice input sheet | `<VoiceSheet>` |
| Icon-only button | `<IconBtn>` |

### Spacing
Convert Figma auto-layout gap → `gap: Xpx` in flexbox style object.
Convert Figma padding → `padding: "Xpx Ypx"` inline.

### New Screens
1. Add screen ID to `SCREEN` constant
2. Create `function [Name]Screen({ lang, onBack, onHome, ... })` component
3. Add all translation keys to all 12 languages in `TRANSLATIONS`
4. Wire up in Root `App` with full `onBack` / `onHome` props

### New Translation Keys
Always add to all 12 language objects. If translation unavailable, copy the English value — the `useT` hook will fall back to English anyway, but all keys must exist for completeness.

---

## 11. Assets

### Images / Media
No external images are used in the current prototype. All visuals are achieved through:
- CSS gradients (`radial-gradient`, `linear-gradient`)
- Lucide icons
- CSS shapes (circles, rounded rects)

### CDN Dependencies (standalone HTML mode)
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.development.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.development.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.2/babel.min.js"></script>
<script src="https://unpkg.com/lucide@0.383.0/dist/umd/lucide.min.js"></script>
```

---

## 12. Do / Don't

| Do | Don't |
|---|---|
| Use `S.*` tokens for all colors | Hardcode hex values inline |
| Use `labelKey` / `titleKey` in data arrays | Store raw label strings in data arrays |
| Add translations to all 12 languages | Add a key to only one language |
| Pass `onBack` and `onHome` to every screen | Create screens without navigation |
| Use Lucide icons from the existing import list | Add new icon libraries |
| Keep components in the single JSX file | Create separate CSS or component files |
| Extend `S` for new tokens | Create one-off style objects |
| Test in all 12 languages after adding copy | Test in English only |
