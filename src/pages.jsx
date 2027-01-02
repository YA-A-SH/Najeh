import { useState } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { Box, Button, Card, CircularProgress, IconButton, Stack, TextField, Typography, LinearProgress, MenuItem } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarDays, Sparkles, Target, CheckCircle2, Sun, Moon } from 'lucide-react';
import { dateKey, fromKey, dayStats, useStore } from './store';
import TaskList from './TaskList';
import { tr } from './i18n';

const fmt = (d, o, lang='en') => d.toLocaleDateString(lang === 'ar' ? 'ar' : 'en', o);
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const grid = { display:'grid', gridTemplateColumns:'repeat(7,minmax(0,1fr))', gap:{xs:.55,sm:.8} };
const weekday = (d, lang) => fmt(d,{weekday:'short'},lang);
function DayCell({ k, label }) {
  const { state } = useStore(), { pct, done, list } = dayStats(state, k), lang = state.language || 'en';
  const important = list.find((task) => task.important);
  return <Card component={Link} to={`/calendar/${k}`} aria-label={`${k}, ${pct === null ? 'no record' : pct + '%'}`}
    sx={{ p:{xs:.7,sm:1.1}, minWidth:0, minHeight:{xs:72,sm:94}, textDecoration:'none', borderRadius:3,
      borderColor:k===dateKey()?'primary.main':'divider', position:'relative', overflow:'hidden',
      backgroundImage:pct!==null?`linear-gradient(0deg, rgba(126,95,220,.17) ${pct}%, transparent ${pct}%)`:'none',
      transition:'transform .18s,border-color .18s', '&:active':{transform:'scale(.97)'}, '&:hover':{borderColor:'primary.main'} }}>
    <Typography variant="body2" sx={{fontWeight:700}}>{label}</Typography>
    <Typography variant="caption" color="text.secondary">{pct===null?'—':`${pct}%`}</Typography>
    {pct!==null && <Typography variant="caption" color="text.secondary" sx={{display:{xs:'none',sm:'block'}}}>{done} / {list.length}</Typography>}
    {important && <Typography variant="caption" color="primary" noWrap sx={{display:{xs:'none',md:'block'}}}>✦ {important.title}</Typography>}
  </Card>;
}
export function Dashboard() {
  const { state } = useStore(), lang=state.language||'en', t=(k)=>tr(lang,k), now=new Date(), today=dateKey(now), s=dayStats(state,today);
  const hour=now.getHours(), greeting=hour<12?t('goodMorning'):hour<18?t('goodAfternoon'):t('goodEvening');
  const week=Array.from({length:7},(_,i)=>shift(now,i-(now.getDay()||7)+1));
  const tasks=s.list, upcoming=tasks.filter(task=>!state.logs[today]?.done?.[task.id]);
  return <Stack spacing={2.2}>
    <Box sx={{mb:.3}}>
      <Typography variant="h4" component="h1" sx={{fontSize:{xs:27,sm:34}}}>{greeting}{state.name ? `${lang === 'ar' ? '، ' : ', '}${state.name}` : ''}</Typography>
      <Typography color="text.secondary" sx={{mt:.5}}>{fmt(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'},lang)} · {t('oneStep')}</Typography>
    </Box>
    <Card sx={{background:'linear-gradient(125deg,rgba(112,83,194,.20),rgba(58,177,160,.10))'}}>
      <Stack direction={{xs:'column',sm:'row'}} spacing={2} alignItems="center">
        <Box sx={{flex:1,width:'100%'}}>
          <Typography variant="overline" color="text.secondary">{t('progress')}</Typography>
          <Typography variant="h5" sx={{mt:.4}}>{s.pct ?? 0}%</Typography>
          <Typography color="text.secondary" variant="body2" sx={{mt:.4}}>{s.done} {t('completed')} · {Math.max(0,s.total-s.done)} {t('remaining')}</Typography>
          <LinearProgress variant="determinate" value={s.pct ?? 0} sx={{mt:2,height:8,borderRadius:10,bgcolor:'action.hover','& .MuiLinearProgress-bar':{borderRadius:10}}}/>
        </Box>
        <Box sx={{position:'relative',display:'inline-flex',m:1}}>
          <CircularProgress variant="determinate" value={s.pct??0} size={100} thickness={4} />
          <Box sx={{position:'absolute',inset:0,display:'grid',placeItems:'center'}}><CheckCircle2 size={29}/></Box>
        </Box>
      </Stack>
    </Card>
    <Card>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{mb:1.5}}>
        <Typography variant="h6">{t('week')}</Typography>
        <Button component={Link} to="/calendar" size="small" endIcon={<CalendarDays size={16}/>}>{t('calendar')}</Button>
      </Stack>
      <Box sx={grid}>{week.map((d)=> <DayCell key={dateKey(d)} k={dateKey(d)} label={`${weekday(d,lang)} ${d.getDate()}`}/>)}</Box>
    </Card>
    <Card id="today">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{mb:1}}>
        <Typography variant="h6">{t('todayTasks')}</Typography>
        <Typography variant="caption" color="text.secondary">{tasks.length} {t('taskCount')}</Typography>
      </Stack>
      <TaskList day={today}/>
    </Card>
  </Stack>;
}
export function CalendarPage() {
  const { state }=useStore(),lang=state.language||'en',t=(k)=>tr(lang,k);
  const [m,setM]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const days=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(), move=(n)=>setM(new Date(m.getFullYear(),m.getMonth()+n,1));
  const labels=lang==='ar'?['ح','ن','ث','ر','خ','ج','س']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  return <Stack spacing={2.2}>
    <Box><Typography variant="h4" component="h1" sx={{fontSize:{xs:28,sm:34}}}>{t('calendar')}</Typography><Typography color="text.secondary">{t('calendarIntro')}</Typography></Box>
    <Card>
      <Stack direction="row" alignItems="center" sx={{mb:2}}>
        <Typography variant="h6" sx={{flex:1}}>{fmt(m,{month:'long',year:'numeric'},lang)}</Typography>
        <IconButton aria-label={t('previous')} onClick={()=>move(-1)}><ChevronLeft/></IconButton>
        <IconButton aria-label={t('next')} onClick={()=>move(1)}><ChevronRight/></IconButton>
      </Stack>
      <Box sx={grid}>
        {labels.map((d,i)=><Typography key={i} variant="caption" align="center" color="text.secondary" sx={{py:1,fontWeight:700}}>{d}</Typography>)}
        {Array.from({length:m.getDay()},(_,i)=><Box key={`empty-${i}`} />)}
        {Array.from({length:days},(_,i)=><DayCell key={i} k={dateKey(new Date(m.getFullYear(),m.getMonth(),i+1))} label={i+1}/>)}
      </Box>
    </Card>
  </Stack>;
}
export function DayPage() {
  const {day}=useParams(),nav=useNavigate(),{state,logItem}=useStore(),lang=state.language||'en',t=(k)=>tr(lang,k);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||isNaN(fromKey(day))) return <Navigate to="/calendar"/>;
  const s=dayStats(state,day),l=state.logs[day]||{};
  const journal={did:'did',learned:'learned',well:'well',improve:'improve',notes:'notes'};
  return <Stack spacing={2.2} key={day}>
    <Button sx={{alignSelf:'start'}} onClick={()=>nav('/calendar')} startIcon={<ChevronLeft/>}>{t('backCalendar')}</Button>
    <Box><Typography variant="h4" component="h1" sx={{fontSize:{xs:27,sm:34}}}>{fmt(fromKey(day),{weekday:'long',day:'numeric',month:'long',year:'numeric'},lang)}</Typography>
      <Typography color="text.secondary">{s.pct===null?t('noData'):`${s.done} ${t('completed')} · ${s.pct}%`}</Typography></Box>
    <Card><Typography variant="h6" sx={{mb:2}}>{t('dayTasks')}</Typography><TaskList day={day}/></Card>
    <Card><Typography variant="h6" sx={{mb:2}}>{t('quran')}</Typography><Stack direction={{xs:'column',sm:'row'}} spacing={1.5}>
      {[['read','pagesRead'],['memorized','pagesMemorized']].map(([id,label])=><TextField key={id} fullWidth type="number" label={t(label)} disabled={day>dateKey()} value={l.quran?.[id]??''} slotProps={{htmlInput:{min:0,step:.5}}} onChange={(e)=>(e.target.value===''||+e.target.value>=0)&&logItem(day,'quran',id,e.target.value)}/>)}
    </Stack></Card>
    <Card><Typography variant="h6">{t('journal')}</Typography><Typography variant="caption" color="text.secondary">{t('saves')}</Typography><Stack spacing={1.5} sx={{mt:2}}>
      {Object.entries(journal).map(([id,key])=><TextField key={id} fullWidth multiline minRows={2} label={t(key)} value={l.journal?.[id]||''} onChange={(e)=>logItem(day,'journal',id,e.target.value)}/>)}
    </Stack></Card>
  </Stack>;
}
export function Settings() {
  const {state,patch,clearDemo}=useStore(),lang=state.language||'en',t=(k)=>tr(lang,k),demo=state.tasks.some(task=>task.demo);
  return <Stack spacing={2.2} sx={{maxWidth:650}}>
    <Box><Typography variant="h4" component="h1" sx={{fontSize:{xs:28,sm:34}}}>{t('settings')}</Typography><Typography color="text.secondary">{t('profile')} · NAJAH</Typography></Box>
    <Card><Typography variant="h6" sx={{mb:2}}>{t('profile')}</Typography>
      <TextField fullWidth label={t('yourName')} value={state.name||''} onChange={(e)=>patch({name:e.target.value})} helperText={t('nameHelp')}/>
    </Card>
    <Card><Typography variant="h6" sx={{mb:2}}>{t('appearance')}</Typography>
      <TextField select fullWidth label={t('appearance')} value={state.mode} onChange={(e)=>patch({mode:e.target.value})}>
        <MenuItem value="light">{t('light')}</MenuItem><MenuItem value="dark">{t('dark')}</MenuItem>
      </TextField>
    </Card>
    <Card><Typography variant="h6" sx={{mb:1.5}}>{t('language')}</Typography>
      <TextField select fullWidth label={t('language')} value={lang} onChange={(e)=>patch({language:e.target.value})}>
        <MenuItem value="ar">العربية</MenuItem><MenuItem value="en">English</MenuItem>
      </TextField>
      <Typography variant="caption" color="text.secondary" sx={{display:'block',mt:1.2}}>{t('languageHelp')}</Typography>
    </Card>
    <Card><Typography variant="h6" sx={{mb:1}}>{t('demo')}</Typography><Typography color="text.secondary" variant="body2" sx={{mb:2}}>{t('demoHelp')}</Typography>
      <Button color="error" variant="outlined" disabled={!demo} onClick={()=>window.confirm(lang==='ar'?'حذف جميع المهام التجريبية؟':'Remove all sample tasks?')&&clearDemo()}>{demo?t('removeDemo'):t('noDemo')}</Button>
    </Card>
    <Typography variant="caption" color="text.secondary" sx={{px:1}}>{t('data')}</Typography>
  </Stack>;
}
