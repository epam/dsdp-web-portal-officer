import {
  OSDefaultLight as defaultTheme,
} from '#web-components/styles';
import { createMuiTheme } from '#web-components/exports/theme';
import { ThemeFlags } from '#web-components/types/theme';
import createBreakpoints from '#web-components/styles/createBreakpoints';

export default () => {
  const theme = (APPLICATION_THEME as typeof defaultTheme) || defaultTheme;
  // Fonts must come from the theme actually in use: if the registry theme failed to load, fall back to the default one
  const themeName = (APPLICATION_THEME && REGISTRY_ENVIRONMENT_VARIABLES.theme) || 'OSDefaultLight';
  const themeUrl = `${import.meta.env.BASE_URL}/themes/${themeName}`;
  const breakpoints = createBreakpoints({
    values: {
      xs: 0,
      mobile: 320,
      tabletS: 632,
      tabletL: 960,
      desktopS: 1260,
      desktopL: 1548,
      desktopMax: 1842,
    },
  });

  return createMuiTheme({
    typography: theme.typography,
    spacing: theme.spacing || 6,
    breakpoints,
    colors: theme.colors,
    borders: theme.borders,
    shadow: theme.shadow,
    flags: theme.flags as ThemeFlags,
    overrides: {
      MuiCssBaseline: {
        '@global': {
          '@font-face': [...theme.fonts.map((font) => ({
            fontFamily: font.fontFamily,
            fontStyle: font.fontStyle,
            fontWeight: font.fontWeight,
            src: `url('${themeUrl}/fonts/${font.fontName}') format('${font.fontFormat}')`,
          }))],
        },
      },
      MuiPaper: {
        elevation4: {
          boxShadow: 'none',
        },
      },
      MuiBackdrop: {
        root: {
          backgroundColor: theme.colors.layout.dialogOverlay,
        },
      },
    },
    palette: {
      background: {
        default: theme.colors.layout.backgroundPrimary,
      },
      text: {
        primary: theme.colors.text.primary,
      },
    },
  });
};
