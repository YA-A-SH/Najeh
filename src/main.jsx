import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Alert, Box, BottomNavigation, BottomNavigationAction, CssBaseline, IconButton, Stack, ThemeProvider, Typography } from '@mui/material';
import { motion, MotionConfig } from 'framer-motion';
import { CalendarDays, LayoutDashboard, Moon, Settings as Cog, Sun } from 'lucide-react';
import { StoreProvider, useStore } from './store';
import { makeTheme } from './theme';
import { tr } from './i18n';
import { Dashboard, CalendarPage, DayPage, Settings } from './pages';

const NAV = [['/', 'dashboard', LayoutDashboard], ['/calendar', 'calendar', CalendarDays], ['/settings', 'settings', Cog]];
function Shell() {
  const { state, patch, error } = useStore(), { pathname } = useLocation();
  const dark = state.mode === 'dark', lang = state.language || 'en', t = (k) => tr(lang, k);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  const active = pathname.startsWith('/calendar') ? '/calendar' : pathname.startsWith('/settings') ? '/settings' : '/';
  const navItems = NAV.map(([to, key, Icon]) => ({ to, label: t(key), Icon }));
  return <ThemeProvider theme={makeTheme(state.mode, lang)}><CssBaseline />
    <Box sx={{ minHeight: '100vh', width: '100%' }}>
      <Box sx={{ maxWidth: 1120, mx: 'auto', marginInlineStart: { md: '220px' }, px: { xs: 1.5, sm: 2.5, md: 4 }, pt: { xs: 1.5, md: 3 }, pb: { xs: 12, md: 4 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: { xs: 2, md: 3 } }}>
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Typography sx={{ fontWeight: 850, letterSpacing: 1.4, fontSize: 20, background: 'linear-gradient(100deg,#9b7cf2,#4dc8b5)', backgroundClip: 'text', color: 'transparent' }}>{t('app')}</Typography>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Typography sx={{ fontWeight: 850, letterSpacing: 2, fontSize: 22, color: 'primary.main' }}>{t('app')}</Typography>
            <Typography variant="caption" color="text.secondary">{t('oneStep')}</Typography>
          </Box>
          <IconButton aria-label={dark ? t('light') : t('dark')} onClick={() => patch({ mode: dark ? 'light' : 'dark' })}
            sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.paper', backdropFilter: 'blur(14px)' }}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</IconButton>
        </Stack>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{lang === 'ar' ? 'تعذر حفظ التغييرات. تحقق من مساحة التخزين في المتصفح.' : 'Could not save changes. Check browser storage availability.'}</Alert>}
        <motion.div key={pathname + lang} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
          <Routes><Route path="/" element={<Dashboard />} /><Route path="/calendar" element={<CalendarPage />} /><Route path="/calendar/:day" element={<DayPage />} />
            <Route path="/settings" element={<Settings />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>
        </motion.div>
      </Box>
      <Box component="nav" aria-label={t('menu')} sx={{ position: 'fixed', zIndex: 1200, bottom: 0, left: 0, right: 0, px: { xs: 1, sm: 2 }, pb: 'env(safe-area-inset-bottom)', display: { xs: 'block', md: 'none' } }}>
        <BottomNavigation showLabels value={active} sx={{ maxWidth: 560, mx: 'auto', height: 68, mb: 1, border: 1, borderColor: 'divider', borderRadius: 4, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,.16)' }}>
          {navItems.map(({to,label,Icon}) => <BottomNavigationAction key={to} component={NavLink} to={to} value={to} label={label} icon={<Icon size={20}/>} sx={{ minWidth: 0, '&.Mui-selected': { color: 'primary.main' } }} />)}
        </BottomNavigation>
      </Box>
      <Box component="nav" aria-label={t('menu')} sx={{ position: 'fixed', insetInlineStart: 0, top: 0, bottom: 0, width: 220, p: 2, display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 1, borderInlineEnd: 1, borderColor: 'divider', bgcolor: 'rgba(20,22,48,.04)', backdropFilter: 'blur(20px)' }}>
        <Typography sx={{ fontWeight: 900, fontSize: 24, color: 'primary.main', letterSpacing: 2, mb: 3, mt: 2, px: 1 }}>{t('app')}</Typography>
        {navItems.map(({to,label,Icon}) => <Box key={to} component={NavLink} to={to} end={to === '/'} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, borderRadius: 3, textDecoration: 'none', color: 'text.secondary', '&.active': { color: 'primary.main', bgcolor: 'action.selected' } }}>
          <Icon size={19}/><Typography fontWeight={650}>{label}</Typography>
        </Box>)}
      </Box>
    </Box>
  </ThemeProvider>;
}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><HashRouter><StoreProvider><Shell /></StoreProvider></HashRouter></MotionConfig>);
