import { createTheme, alpha } from '@mui/material';
export const makeTheme = (mode) => {
  const d = mode === 'dark';
  const paper = d ? alpha('#1b2150', 0.62) : alpha('#ffffff', 0.72);
  return createTheme({
    palette: { mode, primary: { main: d ? '#a78bfa' : '#6236d9' },
      background: { default: d ? '#0a0e29' : '#f3f3f8', paper } },
    shape: { borderRadius: 12 },
    typography: { fontFamily: '"Readex Pro", system-ui, sans-serif', h4: { fontWeight: 300 }, h6: { fontWeight: 500 }, button: { textTransform: 'none' } },
    components: {
      MuiCard: { styleOverrides: { root: { backdropFilter: 'blur(18px)', borderRadius: 20, padding: 20, border: `1px solid ${alpha(d ? '#c4b5fd' : '#6236d9', 0.16)}`, boxShadow: d ? '0 12px 32px #0004' : '0 8px 24px #3b267010' } } },
      MuiDialog: { styleOverrides: { paper: { backgroundColor: d ? '#171c45' : '#fff' } } },
      MuiCssBaseline: { styleOverrides: { body: { minHeight: '100vh', backgroundAttachment: 'fixed', backgroundImage: d ? 'radial-gradient(at 80% 0%, #3b2a7a 0, transparent 55%)' : 'radial-gradient(at 80% 0%, #e4dcff 0, transparent 55%)' } } },
    },
  });
};
