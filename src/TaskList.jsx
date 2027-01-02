import { useEffect, useRef, useState } from 'react';
import { Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, Snackbar, Stack, Switch, TextField, Typography, Alert } from '@mui/material';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { CATEGORIES, dateKey, tasksOn, useStore } from './store';
import { tr } from './i18n';

const catKey = (c) => ({ 'Worship':'worship', 'Study and Work':'study', 'Health and Habits':'health', 'Personal Tasks':'personal' }[c] || c);
export default function TaskList({ day }) {
  const { state, logItem, saveTask, removeTask } = useStore();
  const lang = state.language || 'en', t = (k) => tr(lang,k);
  const [form, setForm] = useState(null), [doomed, setDoomed] = useState(null), [msg, setMsg] = useState(''), [toastKey, setToastKey] = useState(0), [filter, setFilter] = useState('All');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const notify = (text) => { clearTimeout(timer.current); setMsg(text); setToastKey(v => v + 1); timer.current = setTimeout(() => setMsg(''), 2300); };
  const today = dateKey(), log = state.logs[day] || {};
  const list = tasksOn(state, day).filter((task) => filter === 'All' || task.category === filter);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form?.title?.trim()) return;
    const editing = !!form.id;
    saveTask({ ...form, title: form.title.trim() });
    setForm(null); notify(editing ? t('updated') : t('saved'));
  };
  return <>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} sx={{ mb: 2, justifyContent: 'space-between' }}>
      <TextField select size="small" label={t('category')} value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ minWidth: { xs: '100%', sm: 175 } }}>
        <MenuItem value="All">{t('all')}</MenuItem>
        {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{t(catKey(c))}</MenuItem>)}
      </TextField>
      <Button variant="contained" startIcon={<Plus size={18}/>} onClick={() => setForm({ title:'', category:CATEGORIES[3], repeat:'once', from:day, dueDate:day, time:'', notes:'', important:false })}
        sx={{ alignSelf: { xs: 'stretch', sm: 'auto' }, boxShadow: 'none' }}>{t('addTask')}</Button>
    </Stack>
    {!list.length && <Box sx={{ py: 4, textAlign: 'center', border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 4 }}>
      <Typography color="text.secondary">{t('noTasks')}</Typography>
    </Box>}
    <Stack spacing={1}>
      {list.map((task) => {
        const done = !!log.done?.[task.id];
        return <Stack key={task.id} direction="row" spacing={1} alignItems="center" sx={{ p: { xs: 1, sm: 1.3 }, borderRadius: 3, border: 1, borderColor: 'divider', bgcolor: 'rgba(255,255,255,.025)', minWidth: 0 }}>
          <Checkbox checked={done} disabled={day > today} onChange={(e) => logItem(day, 'done', task.id, e.target.checked)} slotProps={{ input: { 'aria-label': `${task.title}` } }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 650, textDecoration: done ? 'line-through' : 'none', opacity: done ? .6 : 1, overflowWrap: 'anywhere' }}>{task.title}</Typography>
            <Typography variant="caption" color="text.secondary">{[t(catKey(task.category)), task.time, task.repeat === 'daily' ? t('daily') : '', task.dueDate ? `${t('taskDeadline')}: ${task.dueDate}` : '', task.demo ? t('demo') : ''].filter(Boolean).join(' · ')}</Typography>
            {task.notes && <Typography variant="body2" color="text.secondary" sx={{ mt: .4 }}>{task.notes}</Typography>}
          </Box>
          {task.important && <Chip size="small" color="primary" label={t('important')} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}/>}
          {task.prayer && <TextField select size="small" label={t('where')} value={log.loc?.[task.id] || ''} disabled={day > today} onChange={(e) => logItem(day,'loc',task.id,e.target.value)} sx={{ width: { xs: 92, sm: 125 } }}>
            <MenuItem value="">{t('notSet')}</MenuItem><MenuItem value="home">{t('home')}</MenuItem><MenuItem value="mosque">{t('mosque')}</MenuItem>
          </TextField>}
          <IconButton size="small" aria-label={t('editTask')} onClick={() => setForm({ ...task })}><Pencil size={17}/></IconButton>
          <IconButton size="small" aria-label={t('deleteTask')} color="error" onClick={() => setDoomed(task)}><Trash2 size={17}/></IconButton>
        </Stack>;
      })}
    </Stack>
    <Dialog open={!!form} onClose={() => setForm(null)} fullWidth maxWidth="sm" fullScreen={false}
      sx={{ '& .MuiDialog-container': { alignItems: { xs: 'flex-end', sm: 'center' } }, '& .MuiDialog-paper': { width: '100%', m: { xs: 0, sm: 2 }, borderRadius: { xs: '24px 24px 0 0', sm: 4 }, maxHeight: { xs: '92dvh', sm: '90vh' } } }}>
      {form && <Box component="form" onSubmit={submit}>
        <DialogTitle sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', pb:1 }}>
          {form.id ? t('editTask') : t('addTask')}
          <IconButton onClick={() => setForm(null)} aria-label={t('close')}><X size={19}/></IconButton>
        </DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <TextField autoFocus required fullWidth label={t('taskTitle')} value={form.title} onChange={set('title')} />
          <TextField select fullWidth label={t('category')} value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <MenuItem key={c} value={c}>{t(catKey(c))}</MenuItem>)}</TextField>
          <TextField select fullWidth label={t('repeat')} value={form.repeat} onChange={set('repeat')} disabled={!!form.id}><MenuItem value="once">{t('once')}</MenuItem><MenuItem value="daily">{t('daily')}</MenuItem></TextField>
          <TextField fullWidth type="date" label={t('taskDeadline')} value={form.dueDate || form.from || day} onChange={set('dueDate')} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField fullWidth type="time" label={t('time')} value={form.time || ''} onChange={set('time')} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField fullWidth multiline minRows={2} label={t('details')} value={form.notes || ''} onChange={set('notes')} />
          <FormControlLabel label={t('important')} control={<Switch checked={!!form.important} onChange={(e) => setForm({ ...form, important: e.target.checked })}/>} />
        </Stack></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setForm(null)} color="inherit">{t('cancel')}</Button>
          <Button type="submit" variant="contained">{t('save')}</Button>
        </DialogActions>
      </Box>}
    </Dialog>
    <Dialog open={!!doomed} onClose={() => setDoomed(null)} fullWidth maxWidth="xs">
      <DialogTitle>{t('deleteConfirm')}</DialogTitle>
      <DialogContent><Typography color="text.secondary">{doomed?.repeat === 'daily' ? t('deleteDaily') : doomed?.title}</Typography></DialogContent>
      <DialogActions><Button onClick={() => setDoomed(null)} color="inherit">{t('cancel')}</Button><Button color="error" variant="contained" onClick={() => { removeTask(doomed, day); setDoomed(null); notify(t('deleted')); }}>{t('delete')}</Button></DialogActions>
    </Dialog>
    <Snackbar key={toastKey} open={!!msg} autoHideDuration={2200} onClose={() => setMsg('')} anchorOrigin={{ vertical:'bottom', horizontal: lang === 'ar' ? 'left' : 'right' }}>
      <Alert severity="success" variant="filled" onClose={() => setMsg('')} sx={{ borderRadius: 3, boxShadow: 5 }}>{msg}</Alert>
    </Snackbar>
  </>;
}
