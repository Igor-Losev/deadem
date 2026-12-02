import React from 'react';
import ReactDOM from 'react-dom/client';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

import App from './App.jsx';

import { COLORS, FONT_MONO, FONT_SIZE, ROW_COLORS, TEXT_COLORS } from './components/Parser/theme';

import './index.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#7c4dff',
    },
    secondary: {
      main: '#b388ff',
    },
    background: {
      default: 'transparent',
      paper: 'rgba(255, 255, 255, 0.06)',
    },
    divider: 'rgba(255, 255, 255, 0.08)',
    text: {
      primary: TEXT_COLORS.primary,
      secondary: TEXT_COLORS.secondary,
      tertiary: TEXT_COLORS.tertiary,
      disabled: 'rgba(255, 255, 255, 0.3)',
    },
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
          backgroundColor: 'rgba(36, 36, 58, 0.84)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 18px 45px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        },
        head: {
          backgroundColor: '#1a1a2e',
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
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(255, 255, 255, 0.08)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.15)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1e1e2e',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
          color: TEXT_COLORS.primary,
          fontSize: FONT_SIZE.sm,
        },
        arrow: {
          color: '#1e1e2e',
          filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35))',
          '&:before': {
            border: '1px solid rgba(255, 255, 255, 0.12)',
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
