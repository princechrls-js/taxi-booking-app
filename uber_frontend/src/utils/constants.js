import { Platform } from 'react-native';

export const MAPTILER_API_KEY = "DplgfLL4xIsOtXVyXE08";

// ─── Rapido-inspired Design Tokens ───────────────────────────────────
export const COLORS = {
  // Brand
  brand: '#FFCB05',         // Rapido Yellow
  brandDark: '#E6B800',     // Pressed/active state
  brandLight: '#FFF3CC',    // Light tint backgrounds

  // Core
  primary: '#1A1A2E',       // Dark navy for buttons/headers
  secondary: '#FFFFFF',     // White
  background: '#F5F5F8',    // Soft grey background
  surface: '#FFFFFF',       // Card surfaces
  surfaceAlt: '#F0F0F5',    // Alternate surface (input fields)

  // Text
  text: '#1A1A2E',          // Primary text
  textSecondary: '#6B6B80', // Secondary/subtitle text
  textLight: '#9999AA',     // Placeholders, hints
  textOnBrand: '#1A1A2E',   // Text on yellow background
  textWhite: '#FFFFFF',     // Text on dark backgrounds

  // Status
  success: '#00C853',       // Green for success/online
  successLight: '#E8F8EF',
  error: '#FF3B30',         // Red for errors/cancel
  errorLight: '#FFEBEE',
  warning: '#FF9500',       // Orange warnings
  warningLight: '#FFF3E0',  // Light orange background
  info: '#007AFF',          // Blue info

  // UI Elements
  border: '#E8E8EE',        // Subtle borders
  borderDark: '#D0D0DA',    // Darker borders
  shadow: '#000000',        // Shadow color (use with opacity)
  overlay: 'rgba(0,0,0,0.5)', // Modal overlays
  divider: '#F0F0F5',       // Section dividers

  // Map specific
  routeLine: '#1A1A2E',     // Route polyline color
  pickupGreen: '#00C853',   // Pickup marker
  dropoffRed: '#FF3B30',    // Dropoff marker
};

// ─── Typography ──────────────────────────────────────────────────────
export const FONTS = {
  h1: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  h2: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  h3: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  body: { fontSize: 16, fontWeight: '400', color: COLORS.text },
  bodyBold: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  caption: { fontSize: 13, fontWeight: '400', color: COLORS.textSecondary },
  small: { fontSize: 12, fontWeight: '500', color: COLORS.textLight },
  button: { fontSize: 16, fontWeight: '700' },
  price: { fontSize: 24, fontWeight: '800', color: COLORS.text },
};

// ─── Spacing ─────────────────────────────────────────────────────────
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ─── Border Radius ───────────────────────────────────────────────────
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

// ─── Vehicle Types ───────────────────────────────────────────────────
export const VEHICLE_TYPES = [
  { id: 'bike', label: 'Bike', icon: '🏍️', multiplier: 0.7, eta: '2 min' },
  { id: 'auto', label: 'Auto', icon: '🛺', multiplier: 1.0, eta: '4 min' },
  { id: 'cab', label: 'Cab', icon: '🚕', multiplier: 1.5, eta: '6 min' },
];

