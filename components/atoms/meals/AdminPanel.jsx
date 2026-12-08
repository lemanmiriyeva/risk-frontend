"use client"
import React, {useCallback, useEffect, useState} from 'react';
import {
    Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
    MenuItem, Skeleton, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {EmptyState, dialogPaperSx, panelSx} from "@/components/atoms/bulletin/bulletinShared";
import {ACCENT, CATEGORIES, OK_COLOR, addDays, dayMonth, errorText, fullDate, saveBlob, toIso, weekdayName} from "./mealsShared";

const EMPTY_ITEM = {category: 'main', name: '', calories: '', is_vegetarian: false, allergens: ''};

/* ------------------------------ Menyu redaktoru ------------------------------ */

function MenuEditor({initial, onClose, onSaved}) {
    const {enqueueSnackbar} = useSnackbar();
    const isEdit = !!initial?.id;
    const [date, setDate] = useState(initial?.date || '');
    const [note, setNote] = useState(initial?.note || '');
    const [items, setItems] = useState(initial?.items?.length ? initial.items.map((i) => ({...EMPTY_ITEM, ...i, calories: i.calories ?? ''})) : [{...EMPTY_ITEM, category: 'soup'}, {...EMPTY_ITEM}]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const setItem = (idx, patch) => setItems(items.map((it, i) => (i === idx ? {...it, ...patch} : it)));

    const save = async () => {
        setBusy(true); setError('');
        try {
            const body = {
                date, note,
                items: items.filter((i) => i.name.trim()).map((i) => ({
                    category: i.category, name: i.name.trim(), calories: i.calories === '' ? null : Number(i.calories),
                    is_vegetarian: i.is_vegetarian, allergens: i.allergens,
                })),
            };
            await service_api.post(NEXT_API_ENDPOINTS.MEALS.DAYS, body);
            enqueueSnackbar(isEdit ? 'Menyu yeniləndi' : 'Menyu əlavə edildi', {variant: 'success'});
            onSaved();
        } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
    };

    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="md" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>{isEdit ? `${weekdayName(date)}, ${dayMonth(date)} - menyunu redaktə et` : 'Yeni menyu'}</DialogTitle>
            <DialogContent dividers>
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: '200px 1fr'}, gap: 2, mb: 2.5}}>
                    <TextField type="date" label="Tarix" value={date} onChange={(e) => setDate(e.target.value)} disabled={busy || isEdit} InputLabelProps={{shrink: true}}
                               inputProps={{min: toIso(new Date())}}/>
                    <TextField label="Günün qeydi (könüllü)" value={note} onChange={(e) => setNote(e.target.value)} disabled={busy} inputProps={{maxLength: 300}}
                               placeholder="məs. Bayram menyusu"/>
                </Box>
                {items.map((it, idx) => (
                    <Box key={idx} sx={{display: 'grid', gridTemplateColumns: {xs: '1fr 1fr', md: '150px 1fr 100px 130px 150px 40px'}, gap: 1.25, mb: 1.25, alignItems: 'center'}}>
                        <TextField select size="small" label="Kateqoriya" value={it.category} onChange={(e) => setItem(idx, {category: e.target.value})} disabled={busy}>
                            {CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
                        </TextField>
                        <TextField size="small" label="Yeməyin adı" value={it.name} onChange={(e) => setItem(idx, {name: e.target.value})} disabled={busy} sx={{gridColumn: {xs: 'span 2', md: 'auto'}}}/>
                        <TextField size="small" type="number" label="kkal" value={it.calories} onChange={(e) => setItem(idx, {calories: e.target.value})} disabled={busy} inputProps={{min: 0, max: 5000}}/>
                        <FormControlLabel disabled={busy} control={<Checkbox checked={it.is_vegetarian} onChange={(e) => setItem(idx, {is_vegetarian: e.target.checked})}/>} label="Vegetarian"/>
                        <TextField size="small" label="Allergen" value={it.allergens} onChange={(e) => setItem(idx, {allergens: e.target.value})} disabled={busy}/>
                        <IconButton aria-label="Sətri sil" onClick={() => setItems(items.filter((_, i) => i !== idx))} disabled={busy || items.length === 1}><DeleteOutlineIcon/></IconButton>
                    </Box>
                ))}
                <Button startIcon={<AddIcon/>} onClick={() => setItems([...items, {...EMPTY_ITEM}])} disabled={busy || items.length >= 30} sx={{textTransform: 'none', mt: 0.5}}>Yemək əlavə et</Button>
                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, py: 1.75}}>
                <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                <Button onClick={save} variant="contained" disabled={busy || !date || !items.some((i) => i.name.trim())} sx={{textTransform: 'none', fontWeight: 600}}>Yadda saxla</Button>
            </DialogActions>
        </Dialog>
    );
}

function CopyDialog({day, today, onClose, onDone}) {
    const {enqueueSnackbar} = useSnackbar();
    const options = Array.from({length: 21}, (_, i) => addDays(today, i)).filter((d) => d !== day.date);
    const [picked, setPicked] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const toggle = (d) => setPicked(picked.includes(d) ? picked.filter((x) => x !== d) : [...picked, d]);

    const go = async () => {
        setBusy(true); setError('');
        try {
            const res = await service_api.post(NEXT_API_ENDPOINTS.MEALS.DAY_COPY(day.id), {dates: picked});
            const {created, skipped} = res.data;
            enqueueSnackbar(`${created.length} gün üçün kopyalandı${skipped.length ? `, ${skipped.length} gün atlandı (menyusu var)` : ''}`, {variant: created.length ? 'success' : 'info'});
            onDone();
        } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
    };

    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>{weekdayName(day.date)}, {dayMonth(day.date)} menyusunu kopyala</DialogTitle>
            <DialogContent>
                <Typography sx={{fontSize: 13, color: C.inkMuted, mb: 1.5}}>Kopyalanacaq günləri seçin. Artıq menyusu olan günlər dəyişdirilmir.</Typography>
                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1}}>
                    {options.map((d) => (
                        <Chip key={d} clickable label={`${weekdayName(d).slice(0, 3)} ${dayMonth(d)}`} color={picked.includes(d) ? 'primary' : 'default'}
                              variant={picked.includes(d) ? 'filled' : 'outlined'} onClick={() => toggle(d)}/>
                    ))}
                </Box>
                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2}}>
                <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                <Button onClick={go} variant="contained" disabled={busy || !picked.length} sx={{textTransform: 'none', fontWeight: 600}}>Kopyala ({picked.length})</Button>
            </DialogActions>
        </Dialog>
    );
}

function MenuSection({week, reload, onWeek}) {
    const {enqueueSnackbar} = useSnackbar();
    const [editing, setEditing] = useState(null);
    const [copying, setCopying] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const remove = async () => {
        try {
            await service_api.delete(NEXT_API_ENDPOINTS.MEALS.DAY(deleting.id));
            enqueueSnackbar('Menyu silindi', {variant: 'success'});
            setDeleting(null); reload();
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); setDeleting(null); }
    };

    return (
        <Box>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap'}}>
                <IconButton aria-label="Əvvəlki həftə" onClick={() => onWeek(addDays(week.start, -7))}><ChevronLeftIcon/></IconButton>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 18, fontWeight: 600, minWidth: 210, textAlign: 'center'}}>{dayMonth(week.start)} – {fullDate(week.end)}</Typography>
                <IconButton aria-label="Növbəti həftə" onClick={() => onWeek(addDays(week.start, 7))}><ChevronRightIcon/></IconButton>
                <Box sx={{flex: 1}}/>
                <Button variant="contained" startIcon={<AddIcon/>} onClick={() => setEditing({})} sx={{textTransform: 'none', fontWeight: 600}}>Yeni menyu (tarix seç)</Button>
            </Box>
            <Box sx={{...panelSx}}>
                {week.days.map((d, i) => (
                    <Box key={d.date} sx={{display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.25, borderTop: i ? `1px solid ${C.line}` : 'none', flexWrap: 'wrap'}}>
                        <Box sx={{width: 150}}>
                            <Typography sx={{fontWeight: 700, fontSize: 14}}>{weekdayName(d.date)}</Typography>
                            <Typography sx={{fontSize: 12.5, color: C.inkFaint}}>{dayMonth(d.date)}{d.is_today ? ' · bu gün' : ''}</Typography>
                        </Box>
                        <Box sx={{flex: 1, minWidth: 220}}>
                            {d.has_menu
                                ? <Typography sx={{fontSize: 13.5}}>{d.items.map((x) => x.name).join(' · ')}</Typography>
                                : <Typography sx={{fontSize: 13.5, color: C.inkFaint}}>Menyu yoxdur</Typography>}
                        </Box>
                        {d.has_menu && <Chip size="small" label={`${d.counts.eat} yeyəcək · ${d.counts.skip} yeməyəcək`}/>}
                        {d.is_past ? <Chip size="small" variant="outlined" label="keçib"/> : d.has_menu ? (
                            <Box>
                                <IconButton aria-label="Redaktə et" onClick={() => setEditing({id: d.id, date: d.date, note: d.note, items: d.items})}><EditOutlinedIcon fontSize="small"/></IconButton>
                                <IconButton aria-label="Kopyala" onClick={() => setCopying(d)}><ContentCopyIcon fontSize="small"/></IconButton>
                                <IconButton aria-label="Sil" onClick={() => setDeleting(d)}><DeleteOutlineIcon fontSize="small"/></IconButton>
                            </Box>
                        ) : (
                            <Button size="small" startIcon={<AddIcon/>} onClick={() => setEditing({date: d.date})} sx={{textTransform: 'none'}}>Menyu əlavə et</Button>
                        )}
                    </Box>
                ))}
            </Box>
            {editing && <MenuEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }}/>}
            {copying && <CopyDialog day={copying} today={week.today} onClose={() => setCopying(null)} onDone={() => { setCopying(null); reload(); }}/>}
            <Dialog open={!!deleting} onClose={() => setDeleting(null)} PaperProps={{sx: dialogPaperSx}}>
                <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>Menyunu silmək?</DialogTitle>
                <DialogContent><Typography sx={{fontSize: 14}}>{deleting && `${weekdayName(deleting.date)}, ${dayMonth(deleting.date)}`} menyusu və əməkdaşların bu gün üçün verdiyi <b>bütün cavablar silinəcək</b>.</Typography></DialogContent>
                <DialogActions sx={{px: 3, pb: 2}}>
                    <Button onClick={() => setDeleting(null)} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                    <Button onClick={remove} color="error" variant="contained" sx={{textTransform: 'none'}}>Sil</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

/* ------------------------------ Mətbəx hesabatı ------------------------------ */

function ReportSection({week}) {
    const {enqueueSnackbar} = useSnackbar();
    const [date, setDate] = useState(addDays(week.today, 1));
    const [to, setTo] = useState(addDays(week.today, 1));
    const [report, setReport] = useState(null);
    const [exporting, setExporting] = useState(false);

    const load = useCallback(async () => {
        setReport(null);
        try { setReport((await service_api.get(NEXT_API_ENDPOINTS.MEALS.REPORT, {params: {date}})).data); } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); setReport({has_menu: false}); }
    }, [date, enqueueSnackbar]);
    useEffect(() => { load(); }, [load]);

    const exportExcel = async () => {
        setExporting(true);
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.MEALS.REPORT_EXPORT, {params: {from: date, to}, responseType: 'blob', timeout: 0});
            saveBlob(res.data, `yemek-hesabati-${date}_${to}.xlsx`);
        } catch (e) { enqueueSnackbar('Hesabat yüklənmədi (tarix aralığı 1-63 gün olmalıdır)', {variant: 'error'}); } finally { setExporting(false); }
    };

    return (
        <Box>
            <Box sx={{display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 2.5}}>
                <TextField type="date" size="small" label="Tarix" value={date} InputLabelProps={{shrink: true}} onChange={(e) => { setDate(e.target.value); if (e.target.value > to) setTo(e.target.value); }}/>
                <Box sx={{flex: 1}}/>
                <TextField type="date" size="small" label="Excel: son tarix" value={to} InputLabelProps={{shrink: true}} inputProps={{min: date}} onChange={(e) => setTo(e.target.value)}/>
                <Button variant="outlined" startIcon={exporting ? <CircularProgress size={16}/> : <FileDownloadOutlinedIcon/>} onClick={exportExcel} disabled={exporting} sx={{textTransform: 'none', fontWeight: 600}}>
                    Excel yüklə
                </Button>
            </Box>
            {!report ? <Skeleton variant="rounded" height={220}/> : !report.has_menu ? (
                <Box sx={panelSx}><EmptyState title="Bu tarix üçün menyu yoxdur"/></Box>
            ) : (
                <>
                    <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: 'repeat(3, 1fr)'}, gap: 2, mb: 3}}>
                        {[['Yeyəcək (porsiya)', report.totals.eat, OK_COLOR], ['Yeməyəcək', report.totals.skip, '#6B7280'], ['Cavab verməyib', report.totals.no_answer, '#B98900']].map(([t, v, c]) => (
                            <Box key={t} sx={{...panelSx, p: 2, borderTop: `4px solid ${c}`}}>
                                <Typography sx={{fontSize: 12, fontWeight: 700, color: C.inkFaint, textTransform: 'uppercase'}}>{t}</Typography>
                                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 34, fontWeight: 600, color: c, lineHeight: 1.15}}>{v}</Typography>
                                <Typography sx={{fontSize: 12, color: C.inkFaint}}>{report.totals.total} nəfərdən</Typography>
                            </Box>
                        ))}
                    </Box>
                    <Typography sx={{fontSize: 13.5, mb: 2}}><b>Menyu:</b> {report.items.map((i) => i.name).join(' · ')}</Typography>
                    <Box sx={{...panelSx, mb: 3}}>
                        <TableContainer>
                            <Table size="small" aria-label="Struktur bölmə üzrə cavablar">
                                <TableHead><TableRow>{['Struktur bölmə', 'Yeyəcək', 'Yeməyəcək', 'Cavab yoxdur', 'Cəmi'].map((h) => <TableCell key={h} sx={{fontWeight: 700, fontSize: 12}}>{h}</TableCell>)}</TableRow></TableHead>
                                <TableBody>
                                    {report.departments.map((d) => (
                                        <TableRow key={d.department}>
                                            <TableCell>{d.department}</TableCell>
                                            <TableCell sx={{color: OK_COLOR, fontWeight: 700}}>{d.eat}</TableCell>
                                            <TableCell>{d.skip}</TableCell>
                                            <TableCell>{d.no_answer}</TableCell>
                                            <TableCell>{d.total}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                    {[['eat', 'Yeyəcəklər'], ['skip', 'Yeməyəcəklər'], ['no_answer', 'Cavab verməyənlər']].map(([k, label]) => (
                        <Box key={k} component="details" sx={{...panelSx, px: 2, py: 1.25, mb: 1.25}}>
                            <Box component="summary" sx={{cursor: 'pointer', fontWeight: 650, fontSize: 14}}>{label} ({report.people[k].length})</Box>
                            <Box sx={{mt: 1, columnWidth: 260, fontSize: 13.5}}>
                                {report.people[k].map((p) => <Box key={p.id} sx={{py: 0.25, breakInside: 'avoid'}}>{p.full_name} <Box component="span" sx={{color: C.inkFaint, fontSize: 12}}>· {p.department}</Box></Box>)}
                            </Box>
                        </Box>
                    ))}
                </>
            )}
        </Box>
    );
}

/* ------------------------------ Excel ilə menyu ------------------------------ */

function ExcelSection({reload}) {
    const {enqueueSnackbar} = useSnackbar();
    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [checked, setChecked] = useState(null);
    const [errors, setErrors] = useState([]);
    const [done, setDone] = useState(null);

    const reset = () => { setFile(null); setChecked(null); setErrors([]); setDone(null); };
    const template = async () => {
        try { saveBlob((await service_api.get(NEXT_API_ENDPOINTS.MEALS.TEMPLATE, {responseType: 'blob', timeout: 0})).data, 'menyu-sablon.xlsx'); } catch (e) { enqueueSnackbar('Şablon yüklənmədi', {variant: 'error'}); }
    };
    const send = async (dryRun) => {
        setBusy(true); setErrors([]);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('dry_run', dryRun ? '1' : '0');
            const res = await service_api.post(NEXT_API_ENDPOINTS.MEALS.IMPORT, fd, {headers: {'Content-Type': 'multipart/form-data'}, timeout: 0});
            if (dryRun) setChecked(res.data.summary); else { setDone(res.data.summary); setChecked(null); enqueueSnackbar('Menyu daxil edildi', {variant: 'success'}); reload(); }
        } catch (e) {
            setChecked(null);
            const list = e?.response?.data?.errors;
            setErrors(Array.isArray(list) ? list : [{sheet: '', row: 0, message: errorText(e)}]);
        } finally { setBusy(false); }
    };
    const s = checked || done;

    return (
        <Box sx={{display: 'grid', gap: 2.5, maxWidth: 900}}>
            <Box sx={{...panelSx, p: 2.5}}>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 18, fontWeight: 600, mb: 1}}>1. Şablonu yükləyin</Typography>
                <Typography sx={{fontSize: 13.5, color: C.inkMuted, mb: 2}}>Hər sətir bir yeməkdir; eyni tarixə bir neçə sətir yazın. Kateqoriya və vegetarian üçün açılan siyahı qurulub.</Typography>
                <Button variant="contained" startIcon={<FileDownloadOutlinedIcon/>} onClick={template} sx={{textTransform: 'none', fontWeight: 600}}>Menyu şablonunu yüklə</Button>
            </Box>
            <Box sx={{...panelSx, p: 2.5}}>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 18, fontWeight: 600, mb: 1}}>2. Doldurulmuş faylı yükləyin</Typography>
                <Typography sx={{fontSize: 13.5, color: C.inkMuted, mb: 2}}>Fayl əvvəlcə yoxlanılır (heç nə yazılmır). Bir sətirdə belə xəta varsa heç nə daxil edilmir. Faylda olan tarixlərin menyusu əvəz olunur, əməkdaşların cavabları saxlanılır.</Typography>
                <Box sx={{display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center'}}>
                    <Button component="label" variant="outlined" startIcon={<UploadFileOutlinedIcon/>} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                        Excel faylı seçin (.xlsx)
                        <input hidden type="file" accept=".xlsx" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { reset(); setFile(f); } }}/>
                    </Button>
                    {file && <Chip label={file.name} onDelete={busy ? undefined : reset}/>}
                    {file && !checked && !done && <Button variant="contained" onClick={() => send(true)} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>{busy ? <CircularProgress size={20}/> : 'Yoxla'}</Button>}
                </Box>
                {errors.length > 0 && (
                    <Box sx={{mt: 2.5}}>
                        <Alert severity="error" sx={{mb: 1.5}}>Faylda {errors.length} xəta var. Düzəldib yenidən yükləyin, heç nə daxil edilmədi.</Alert>
                        <TableContainer sx={{maxHeight: 300, border: `1px solid ${C.line}`, borderRadius: '10px'}}>
                            <Table size="small" stickyHeader aria-label="Excel xətaları">
                                <TableHead><TableRow>{['Sətir', 'Xəta'].map((h) => <TableCell key={h} sx={{fontWeight: 700}}>{h}</TableCell>)}</TableRow></TableHead>
                                <TableBody>{errors.map((er, i) => <TableRow key={i}><TableCell>{er.row || '—'}</TableCell><TableCell>{er.message}</TableCell></TableRow>)}</TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                )}
                {s && (
                    <Box sx={{mt: 2.5}}>
                        <Alert icon={<CheckCircleOutlineIcon/>} severity="success" sx={{mb: 1.5}}>
                            {done ? 'Menyu uğurla daxil edildi.' : `Fayl düzgündür: ${s.days_created} yeni gün, ${s.days_updated} yenilənən gün, cəmi ${s.items} yemək.`}
                        </Alert>
                        {checked && (
                            <Box sx={{display: 'flex', gap: 1.5}}>
                                <Button variant="contained" color="success" onClick={() => send(false)} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>{busy ? <CircularProgress size={20}/> : 'Təsdiqlə və daxil et'}</Button>
                                <Button onClick={reset} disabled={busy} sx={{textTransform: 'none', color: C.inkMuted}}>Ləğv et</Button>
                            </Box>
                        )}
                        {done && <Button onClick={reset} sx={{textTransform: 'none'}}>Yeni fayl yüklə</Button>}
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default function AdminPanel({week, reload, onWeek}) {
    const [tab, setTab] = useState('menu');
    return (
        <Box>
            <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{mb: 3}} variant="scrollable" scrollButtons="auto">
                <Tab value="menu" label="Menyu yazmaq" sx={{textTransform: 'none', fontWeight: 600}}/>
                <Tab value="report" label="Mətbəx hesabatı" sx={{textTransform: 'none', fontWeight: 600}}/>
                <Tab value="excel" label="Excel ilə yüklə" sx={{textTransform: 'none', fontWeight: 600}}/>
            </Tabs>
            {tab === 'menu' && <MenuSection week={week} reload={reload} onWeek={onWeek}/>}
            {tab === 'report' && <ReportSection week={week}/>}
            {tab === 'excel' && <ExcelSection reload={reload}/>}
        </Box>
    );
}
