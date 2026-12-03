import React from 'react';
import ReactDOM from 'react-dom/client';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import { alpha } from '@mui/material/styles';

import App from './App.jsx';

import { BORDER_COLORS, BORDER_RADIUS_PX, COLORS, FONT_MONO, FONT_SIZE, ROW_COLORS, SCROLLBAR_COLORS, SURFACE_COLORS, TEXT_COLORS } from './components/Parser/theme';

import './index.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: COLORS.accent,
    },
    secondary: {
      main: COLORS.accentStrong,
    },
    background: {
      default: SURFACE_COLORS.page,
      paper: SURFACE_COLORS.panel,
    },
    divider: BORDER_COLORS.subtle,
    text: {
      primary: TEXT_COLORS.primary,
      secondary: TEXT_COLORS.secondary,
      tertiary: TEXT_COLORS.tertiary,
      disabled: TEXT_COLORS.disabled,
    },
  },
  shape: {
    borderRadius: BORDER_RADIUS_PX.small,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    body2: {
      fontSize: FONT_SIZE.md,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          backgroundColor: SURFACE_COLORS.page,
        },
        body: {
          backgroundImage: SURFACE_COLORS.pageGradient,
        },
        '::selection': {
          backgroundColor: alpha(COLORS.accent, 0.3),
        },
        '::-webkit-scrollbar-thumb': {
          backgroundColor: SCROLLBAR_COLORS.thumb,
          borderRadius: 3,
        },
        '::-webkit-scrollbar-thumb:hover': {
          backgroundColor: SCROLLBAR_COLORS.thumbHover,
        },
        '::-webkit-resizer': {
          background: `linear-gradient(135deg, transparent 60%, ${SCROLLBAR_COLORS.thumb} 60%, ${SCROLLBAR_COLORS.thumb} 65%, transparent 65%, transparent 75%, ${SCROLLBAR_COLORS.thumb} 75%, ${SCROLLBAR_COLORS.thumb} 80%, transparent 80%)`,
        },
        'code, pre': {
          fontFamily: FONT_MONO,
        },
        '.list-row:hover': {
          backgroundColor: ROW_COLORS.hover,
        },
        '.list-row-selected, .list-row-selected:hover': {
          backgroundColor: ROW_COLORS.selected,
          boxShadow: `inset 2px 0 0 ${COLORS.accent}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${BORDER_COLORS.strong}`,
          borderRadius: BORDER_RADIUS_PX.large,
          boxShadow: '0 18px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': { borderColor: BORDER_COLORS.subtle },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: BORDER_COLORS.strong },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.accent },
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          backgroundColor: SURFACE_COLORS.raised,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${BORDER_COLORS.subtle}`,
        },
        head: {
          backgroundColor: SURFACE_COLORS.tableHeader,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        outlined: {
          borderColor: BORDER_COLORS.strong,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: SURFACE_COLORS.raised,
          border: `1px solid ${BORDER_COLORS.strong}`,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
          color: TEXT_COLORS.primary,
          fontSize: FONT_SIZE.sm,
        },
        arrow: {
          color: SURFACE_COLORS.raised,
          filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35))',
          '&:before': {
            border: `1px solid ${BORDER_COLORS.strong}`,
          },
        },
      },
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
