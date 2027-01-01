/**
 * @file Makes Cognito's sign-in pages look like the app, using the app's own logo and colors. Any
 * setting not given here keeps Cognito's default. The pages can't use the app's fonts.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const web = join(__dirname, '../../apps/web');
const logo = readFileSync(join(web, 'public/logo.svg')).toString('base64');
const theme = readFileSync(join(web, 'src/theme.css'), 'utf8');

/**
 * Looks up one of the app's colors.
 *
 * @param name - Name of the color in theme.css, without "--color-".
 * @returns The color as Cognito writes it: eight hex digits, the last two for opacity.
 * @throws If theme.css doesn't define it as a hex color.
 */
function color(name: string): string {
  const hex = theme.match(new RegExp(`--color-${name}:\\s*#([0-9a-f]{6}|[0-9a-f]{3});`, 'i'))?.[1];
  if (!hex) throw new Error(`theme.css has no hex color named ${name}`);
  return `${hex.length === 3 ? hex.replace(/./g, '$&$&') : hex}ff`.toLowerCase();
}

const primary = color('primary');
const onPrimary = color('on-primary');
const soft = color('primary-soft');
const surface = color('surface');
const text = color('text');
const muted = color('text-muted');
const border = color('border');
const strongBorder = color('border-strong');
const danger = color('danger');
/** Darker than any color in the theme, for buttons and links being pointed at. */
const primaryDark = '23512cff';
const radius = 6;

/** The app has no dark mode, so only the light colors are set and the pages always use them. */
export const signInStyle = {
  categories: {
    global: { colorSchemeMode: 'LIGHT' },
    form: { displayGraphics: false },
  },
  components: {
    pageBackground: { image: { enabled: false }, lightMode: { color: color('bg') } },
    favicon: { enabledTypes: ['SVG'] },
    form: {
      borderRadius: radius,
      logo: { enabled: true, location: 'CENTER', position: 'TOP', formInclusion: 'IN' },
      lightMode: { backgroundColor: surface, borderColor: border },
    },
    pageText: { lightMode: { headingColor: text, bodyColor: text, descriptionColor: muted } },
    primaryButton: {
      lightMode: {
        defaults: { backgroundColor: primary, textColor: onPrimary },
        hover: { backgroundColor: primaryDark, textColor: onPrimary },
        active: { backgroundColor: primaryDark, textColor: onPrimary },
      },
    },
    secondaryButton: {
      lightMode: {
        defaults: { backgroundColor: surface, borderColor: primary, textColor: primary },
        hover: { backgroundColor: soft, borderColor: primaryDark, textColor: primaryDark },
        active: { backgroundColor: soft, borderColor: primaryDark, textColor: primaryDark },
      },
    },
    alert: { borderRadius: radius, lightMode: { error: { borderColor: danger } } },
  },
  componentClasses: {
    buttons: { borderRadius: radius },
    input: {
      borderRadius: radius,
      lightMode: { defaults: { backgroundColor: surface, borderColor: strongBorder }, placeholderColor: muted },
    },
    inputLabel: { lightMode: { textColor: text } },
    inputDescription: { lightMode: { textColor: muted } },
    link: { lightMode: { defaults: { textColor: primary }, hover: { textColor: primaryDark } } },
    focusState: { lightMode: { borderColor: color('goldenrod') } },
    optionControls: {
      lightMode: {
        defaults: { backgroundColor: surface, borderColor: strongBorder },
        selected: { backgroundColor: primary, foregroundColor: onPrimary },
      },
    },
  },
};

/** The app's logo, above the form and in the browser tab. */
export const signInAssets = ['FORM_LOGO', 'FAVICON_SVG'].map((category) => ({
  category,
  colorMode: 'LIGHT',
  extension: 'SVG',
  bytes: logo,
}));
