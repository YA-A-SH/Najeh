import { createTheme, alpha } from '@mui/material';
export const makeTheme = (mode, language = 'en') => {
  const d = mode === 'dark';
  const primary = d ? '#b8a1ff' : '#6941c6';
  const paper = d ? alpha('#171b3b', 0.72) : alpha('#ffffff', 0.78);
  return createTheme({
    direction: language === 'ar' ? 'rtl' : 'ltr',
    palette: { mode, primary: { main: primary }, secondary: { main: d ? '#70d6c5' : '#168b7b' },
      background: { default: d ? '#090d20' : '#f4f3fb', paper },
      text: { primary: d ? '#f4f2ff' : '#202039', secondary: d ? '#aaa9c5' : '#74738b' } },
    shape: { borderRadius: 16 },
    typography: { fontFamily: '"Readex Pro", "Noto Sans Arabic", system-ui, sans-serif',
      h4: { fontWeight: 650, letterSpacing: '-.035em' }, h5: { fontWeight: 650 }, h6: { fontWeight: 650 },
      button: { textTransform: 'none', fontWeight: 600 } },
    components: {
      MuiCssBaseline: { styleOverrides: {
        html: { minHeight: '100%', background: d ? '#090d20' : '#f4f3fb' },
        body: { minHeight: '100vh', backgroundAttachment: 'fixed',
          backgroundImage: d
            ? 'radial-gradient(ellipse at 12% 0%, rgba(100,75,190,.30), transparent 42%), radial-gradient(ellipse at 95% 65%, rgba(35,130,145,.13), transparent 38%)'
            : 'radial-gradient(ellipse at 12% 0%, rgba(170,145,245,.24), transparent 42%), radial-gradient(ellipse at 95% 65%, rgba(90,190,180,.10), transparent 38%)' },
        '*': { boxSizing: 'border-box' }, '::selection': { background: alpha(primary, .25) }
      } },
      MuiCard: { styleOverrides: { root: { backgroundImage: 'none', backdropFilter: 'blur(22px)',
        borderRadius: 22, padding: 18, border: `1px solid ${alpha(d ? '#c7b8ff' : '#7962b9', .18)}`,
        boxShadow: d ? '0 18px 50px rgba(0,0,0,.20)' : '0 14px 40px rgba(48,38,90,.07)' } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiButton: { styleOverrides: { root: { borderRadius: 13, minHeight: 42 } } },
      MuiTextField: { defaultProps: { size: 'medium' } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 24, backgroundColor: d ? '#171b3b' : '#fff',
        border: `1px solid ${alpha(primary, .2)}`, backgroundImage: 'none' } } },
      MuiBottomNavigation: { styleOverrides: { root: { background: d ? 'rgba(17,21,48,.88)' : 'rgba(255,255,255,.88)',
        backdropFilter: 'blur(24px)', borderTop: `1px solid ${alpha(primary,.16)}` } } }
    }
  });
};
