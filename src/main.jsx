import { createRoot } from 'react-dom/client';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Alert, Box, Button, CssBaseline, IconButton, Stack, ThemeProvider, Typography } from '@mui/material';
import { motion, MotionConfig } from 'framer-motion';
import { CalendarDays, LayoutDashboard, Moon, Settings as Cog, Sun } from 'lucide-react';
import { StoreProvider, useStore } from './store';
import { makeTheme } from './theme';
import { Dashboard, CalendarPage, DayPage, Settings } from './pages';

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/calendar', 'Calendar', CalendarDays], ['/settings', 'Settings', Cog]];

function Shell() {
  const { state, patch, error } = useStore(), { pathname } = useLocation(), dark = state.mode === 'dark';
  return <ThemeProvider theme={makeTheme(state.mode)}><CssBaseline />
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="nav" aria-label="Main" sx={{ position: { xs: 'fixed', md: 'sticky' }, bottom: { xs: 0, md: 'auto' }, top: { md: 0 }, left: 0, right: { xs: 0, md: 'auto' }, zIndex: 10,
        height: { md: '100vh' }, width: { md: 210 }, flexShrink: 0, display: 'flex', flexDirection: { xs: 'row', md: 'column' }, justifyContent: { xs: 'space-around', md: 'flex-start' }, gap: 1, p: 1.5,
        bgcolor: 'background.paper', backdropFilter: 'blur(18px)' }}>
        <Typography variant="h6" color="primary" sx={{ display: { xs: 'none', md: 'block' }, p: 1, letterSpacing: 2 }}>NAJAH</Typography>
        {NAV.map(([to, label, Icon]) => <Button key={to} component={NavLink} to={to} end={to === '/'} color="inherit" startIcon={<Icon size={18} />}
          sx={{ justifyContent: 'flex-start', '&.active': { color: 'primary.main', bgcolor: 'action.selected' } }}>{label}</Button>)}
      </Box>
      <Box component="main" sx={{ flex: 1, minWidth: 0, maxWidth: 1100, mx: 'auto', p: { xs: 1.5, md: 3 }, pb: { xs: 11, md: 3 } }}>
        <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
          <IconButton aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={() => patch({ mode: dark ? 'light' : 'dark' })}>{dark ? <Sun /> : <Moon />}</IconButton>
        </Stack>
        {error && <Alert severity="error" sx={{ mb: 2 }}>Your changes could not be saved. Check that browser storage is allowed and not full.</Alert>}
        <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Routes><Route path="/" element={<Dashboard />} /><Route path="/calendar" element={<CalendarPage />} /><Route path="/calendar/:day" element={<DayPage />} />
            <Route path="/settings" element={<Settings />} /><Route path="*" element={<Navigate to="/" />} /></Routes>
        </motion.div>
      </Box>
    </Box>
  </ThemeProvider>;
}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><HashRouter><StoreProvider><Shell /></StoreProvider></HashRouter></MotionConfig>);
