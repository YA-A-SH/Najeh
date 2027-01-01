import { useState } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { Box, Button, Card, CircularProgress, IconButton, Stack, TextField, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dateKey, fromKey, dayStats, useStore } from './store';
import TaskList from './TaskList';

const fmt = (d, o) => d.toLocaleDateString('en', o);
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

function DayCell({ k, label }) {
  const { state } = useStore(), { pct, done, list } = dayStats(state, k);
  const key = list.find((t) => t.important);
  return <Card component={Link} to={`/calendar/${k}`} aria-label={`${k}, ${pct === null ? 'no record' : pct + '% complete'}`}
    sx={{ p: { xs: 0.5, md: 1 }, minWidth: 0, minHeight: 78, textDecoration: 'none', borderRadius: 3, borderColor: k === dateKey() ? 'primary.main' : undefined,
      backgroundImage: pct ? `linear-gradient(0deg, rgba(139,92,246,.38) ${pct}%, transparent ${pct}%)` : 'none' }}>
    <Typography variant="body2">{label}</Typography>
    <Typography variant="caption" sx={{ display: 'block' }} color="text.secondary">{pct === null ? '' : `${pct}%`}</Typography>
    {pct !== null && <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>{done} done</Typography>}
    {key && <Typography variant="caption" color="primary" noWrap sx={{ display: 'block' }}>★ {key.title}</Typography>}
  </Card>;
}
const grid = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: { xs: 0.5, md: 1 } };

export function Dashboard() {
  const { state } = useStore(), now = new Date(), today = dateKey(now), s = dayStats(state, today);
  const hour = now.getHours();
  return <Stack spacing={3}>
    <Card sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center', justifyContent: 'space-between' }}>
      <Box>
        <Typography variant="h4" component="h1">{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}{state.name && `, ${state.name}`}</Typography>
        <Typography color="text.secondary">{fmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}. One step at a time is still progress.</Typography>
        <Button variant="contained" sx={{ mt: 2 }} onClick={() => document.getElementById('today').scrollIntoView({ behavior: 'smooth' })}>Start my day</Button>
      </Box>
      <Box sx={{ textAlign: 'center' }}>
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <CircularProgress variant="determinate" value={s.pct || 0} size={120} thickness={3} />
          <Typography variant="h5" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{s.pct ?? 0}%</Typography>
        </Box>
        <Typography variant="body2">{s.done} completed, {s.total - s.done} remaining</Typography>
      </Box>
    </Card>
    <Box sx={grid}>{Array.from({ length: 7 }, (_, i) => shift(now, i - now.getDay())).map((d) => <DayCell key={dateKey(d)} k={dateKey(d)} label={`${fmt(d, { weekday: 'short' })} ${d.getDate()}`} />)}</Box>
    <Card id="today"><Typography variant="h6" gutterBottom>Today’s tasks</Typography><TaskList day={today} /></Card>
  </Stack>;
}

export function CalendarPage() {
  const [m, setM] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const move = (n) => setM(new Date(m.getFullYear(), m.getMonth() + n, 1));
  return <Stack spacing={2}>
    <Stack direction="row" sx={{ alignItems: 'center' }}>
      <Typography variant="h4" component="h1" sx={{ flex: 1 }}>{fmt(m, { month: 'long', year: 'numeric' })}</Typography>
      <IconButton aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft /></IconButton>
      <IconButton aria-label="Next month" onClick={() => move(1)}><ChevronRight /></IconButton>
    </Stack>
    <Box sx={grid}>
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <Typography key={d} variant="caption" align="center">{d}</Typography>)}
      {Array.from({ length: m.getDay() }, (_, i) => <span key={i} />)}
      {Array.from({ length: days }, (_, i) => <DayCell key={i} k={dateKey(new Date(m.getFullYear(), m.getMonth(), i + 1))} label={i + 1} />)}
    </Box>
  </Stack>;
}

const JOURNAL = { did: 'What did I accomplish today?', learned: 'What did I learn?', well: 'What went well?', improve: 'What should I improve tomorrow?', notes: 'Additional notes' };
export function DayPage() {
  const { day } = useParams(), nav = useNavigate(), { state, log, logItem } = useStore();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || isNaN(fromKey(day))) return <Navigate to="/calendar" />;
  const s = dayStats(state, day), l = state.logs[day] || {};
  return <Stack spacing={3} key={day}>
    <Button sx={{ alignSelf: 'start' }} onClick={() => nav('/calendar')} startIcon={<ChevronLeft />}>Calendar</Button>
    <Box><Typography variant="h4" component="h1">{fmt(fromKey(day), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Typography>
      <Typography color="text.secondary">{s.pct === null ? 'Nothing recorded for this day' : `${s.done} of ${s.total} completed (${s.pct}%), ${s.total - s.done} incomplete`}</Typography></Box>
    <Card><Typography variant="h6" gutterBottom>Tasks and prayers</Typography><TaskList day={day} /></Card>
    <Card><Typography variant="h6" gutterBottom>Quran pages</Typography><Stack direction="row" spacing={2}>
      {[['read', 'Pages read'], ['memorized', 'Pages memorized']].map(([id, label]) => <TextField key={id} fullWidth type="number" label={label} disabled={day > dateKey()} value={l.quran?.[id] ?? ''}
        slotProps={{ htmlInput: { min: 0, step: 0.5 } }} onChange={(e) => (e.target.value === '' || +e.target.value >= 0) && logItem(day, 'quran', id, e.target.value)} />)}
    </Stack></Card>
    <Card><Typography variant="h6">Journal</Typography><Typography variant="caption">Saves as you type</Typography><Stack spacing={2} sx={{ mt: 2 }}>
      {Object.entries(JOURNAL).map(([id, label]) => <TextField key={id} multiline minRows={2} label={label} value={l.journal?.[id] || ''} onChange={(e) => logItem(day, 'journal', id, e.target.value)} />)}
    </Stack></Card>
  </Stack>;
}

export function Settings() {
  const { state, patch, clearDemo } = useStore();
  const demo = state.tasks.some((t) => t.demo);
  return <Stack spacing={3} sx={{ maxWidth: 520 }}>
    <Typography variant="h4" component="h1">Settings</Typography>
    <Card><TextField fullWidth label="Your name" value={state.name} onChange={(e) => patch({ name: e.target.value })} helperText="Used in your greeting. Saves as you type." /></Card>
    <Card><Typography gutterBottom>Demo tasks are examples. Removing them keeps tasks you added or edited.</Typography>
      <Button color="error" variant="outlined" disabled={!demo} onClick={() => window.confirm('Remove all demo tasks?') && clearDemo()}>{demo ? 'Remove demo tasks' : 'No demo tasks left'}</Button></Card>
  </Stack>;
}
