import { useState } from 'react';
import { Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, Snackbar, Stack, Switch, TextField, Typography } from '@mui/material';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { CATEGORIES, dateKey, tasksOn, useStore } from './store';

export default function TaskList({ day }) {
  const { state, logItem, saveTask, removeTask } = useStore();
  const [form, setForm] = useState(null), [doomed, setDoomed] = useState(null), [msg, setMsg] = useState(''), [filter, setFilter] = useState('All');
  const today = dateKey(), log = state.logs[day] || {};
  const list = tasksOn(state, day).filter((t) => filter === 'All' || t.category === filter);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = (e) => { e.preventDefault(); if (!form.title.trim()) return; saveTask({ ...form, title: form.title.trim() }); setForm(null); setMsg('Task saved'); };

  return <>
    <Stack direction="row" spacing={1} sx={{ mb: 1, justifyContent: 'space-between' }}>
      <TextField select size="small" label="Category" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ minWidth: 180 }}>
        {['All', ...CATEGORIES].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
      </TextField>
      <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setForm({ title: '', category: CATEGORIES[3], repeat: 'once', from: day, time: '', notes: '', important: false })}>Add task</Button>
    </Stack>
    {!list.length && <Typography color="text.secondary" sx={{ py: 3 }}>No tasks here. Add one to plan this day.</Typography>}
    {list.map((t) => {
      const done = !!log.done?.[t.id];
      return <Stack key={t.id} direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', py: 0.5, borderBottom: 1, borderColor: 'divider' }}>
        <Checkbox checked={done} disabled={day > today} onChange={(e) => logItem(day, 'done', t.id, e.target.checked)} slotProps={{ input: { 'aria-label': `Complete ${t.title}` } }} />
        <Box sx={{ flex: 1, minWidth: 120 }}>
          <Typography sx={{ textDecoration: done ? 'line-through' : 'none' }}>{t.title}</Typography>
          <Typography variant="caption" color="text.secondary">{[t.category, t.time, t.repeat === 'daily' ? 'Every day' : '', t.demo ? 'Demo' : '', t.notes].filter(Boolean).join(', ')}</Typography>
        </Box>
        {t.important && <Chip size="small" color="primary" label="Important" />}
        {!done && day < today && <Chip size="small" color="warning" variant="outlined" label="Missed" />}
        {t.prayer && <TextField select size="small" label="Where" value={log.loc?.[t.id] || ''} disabled={day > today} onChange={(e) => logItem(day, 'loc', t.id, e.target.value)} sx={{ width: 110, ml: 1 }}>
          <MenuItem value="">Not set</MenuItem><MenuItem value="home">Home</MenuItem><MenuItem value="mosque">Mosque</MenuItem>
        </TextField>}
        <IconButton aria-label={`Edit ${t.title}`} onClick={() => setForm(t)}><Pencil size={16} /></IconButton>
        <IconButton aria-label={`Delete ${t.title}`} onClick={() => setDoomed(t)}><Trash2 size={16} /></IconButton>
      </Stack>;
    })}
    <Dialog open={!!form} onClose={() => setForm(null)} fullWidth maxWidth="xs">
      {form && <form onSubmit={submit}>
        <DialogTitle>{form.id ? 'Edit task' : 'Add task'}</DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <TextField autoFocus required label="Title" value={form.title} onChange={set('title')} />
          <TextField select label="Category" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField select label="Repeats" value={form.repeat} onChange={set('repeat')} disabled={!!form.id}><MenuItem value="once">Only this day</MenuItem><MenuItem value="daily">Every day</MenuItem></TextField>
          <TextField type="time" label="Time (optional)" value={form.time} onChange={set('time')} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField multiline label="Details" value={form.notes} onChange={set('notes')} />
          <FormControlLabel label="Important" control={<Switch checked={form.important} onChange={(e) => setForm({ ...form, important: e.target.checked })} />} />
        </Stack></DialogContent>
        <DialogActions><Button onClick={() => setForm(null)}>Cancel</Button><Button type="submit" variant="contained">Save task</Button></DialogActions>
      </form>}
    </Dialog>
    <Dialog open={!!doomed} onClose={() => setDoomed(null)}>
      <DialogTitle>Delete “{doomed?.title}”?</DialogTitle>
      <DialogContent>{doomed?.repeat === 'daily' ? 'It stops from this day on. Earlier days keep their history.' : 'This removes the task.'}</DialogContent>
      <DialogActions><Button onClick={() => setDoomed(null)}>Cancel</Button><Button color="error" onClick={() => { removeTask(doomed, day); setDoomed(null); setMsg('Task deleted'); }}>Delete task</Button></DialogActions>
    </Dialog>
    <Snackbar open={!!msg} message={msg} autoHideDuration={2500} onClose={() => setMsg('')} />
  </>;
}
