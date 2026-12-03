"use client"
import React, {useCallback, useEffect, useState} from 'react';
import {
    Alert, Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {EmptyState, dialogPaperSx, panelSx} from "@/components/atoms/bulletin/bulletinShared";
import {ACCENT, AUTOMATIONS, CONTROL_TYPES, FREQUENCIES, LevelPill, Pill, errorText} from "./rcsaShared";

const EMPTY = {
    code: '', title: '', control_type: 'preventive', automation: 'manual', owner: null, policy_clause: '', min_requirements_clause: '',
    doc_coverage: '', test_methodology: '', frequency: 'quarterly',
};

function ControlDialog({control, onClose, onSaved}) {
    const {enqueueSnackbar} = useSnackbar();
    const isNew = !control?.id;
    const [form, setForm] = useState(EMPTY);
    const [owners, setOwners] = useState([]);
    const [risks, setRisks] = useState([]);
    const [selectedRisks, setSelectedRisks] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!control) return;
        setError('');
        setForm(control.id ? {...EMPTY, ...control} : EMPTY);
        (async () => {
            try {
                const [o, r] = await Promise.all([service_api.get(NEXT_API_ENDPOINTS.RCSA.OWNERS), service_api.get(NEXT_API_ENDPOINTS.RCSA.RISKS)]);
                setOwners(o.data); setRisks(r.data);
                setSelectedRisks(r.data.filter((x) => (control.risk_ids || []).includes(x.id)));
            } catch (e) { setError(errorText(e)); }
        })();
    }, [control]);

    const set = (k) => (e) => setForm({...form, [k]: e.target.value});

    const save = async () => {
        setBusy(true); setError('');
        try {
            const body = {
                code: form.code, title: form.title, control_type: form.control_type, automation: form.automation, owner: form.owner,
                policy_clause: form.policy_clause, min_requirements_clause: form.min_requirements_clause, doc_coverage: form.doc_coverage,
                test_methodology: form.test_methodology, frequency: form.frequency,
            };
            const res = isNew
                ? await service_api.post(NEXT_API_ENDPOINTS.RCSA.CONTROLS, body)
                : await service_api.patch(NEXT_API_ENDPOINTS.RCSA.CONTROL(control.id), body);
            await service_api.put(NEXT_API_ENDPOINTS.RCSA.CONTROL_RISKS(res.data.id), {risk_ids: selectedRisks.map((r) => r.id)});
            enqueueSnackbar(isNew ? 'Nəzarət əlavə edildi' : 'Nəzarət yeniləndi', {variant: 'success'});
            onSaved();
        } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
    };

    const remove = async () => {
        setBusy(true);
        try {
            await service_api.delete(NEXT_API_ENDPOINTS.RCSA.CONTROL(control.id));
            enqueueSnackbar('Nəzarət kataloqdan çıxarıldı (tarixçə saxlanılır)', {variant: 'success'});
            onSaved();
        } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
    };

    if (!control) return null;
    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="md" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>{isNew ? 'Yeni nəzarət' : `${control.code} - redaktə`}</DialogTitle>
            <DialogContent dividers>
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: '180px 1fr'}, gap: 2, mb: 2}}>
                    <TextField label="Control ID" value={form.code} onChange={set('code')} disabled={busy || !isNew}
                               helperText={isNew ? 'Boş buraxsanız avtomatik (CTRL-001 ...)' : 'Dəyişdirilmir'} placeholder="CTRL-005"/>
                    <TextField label="Nəzarətin adı / tədbiri *" value={form.title} onChange={set('title')} disabled={busy}/>
                </Box>
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: 'repeat(3, 1fr)'}, gap: 2, mb: 2}}>
                    <TextField select label="Növ *" value={form.control_type} onChange={set('control_type')} disabled={busy}>
                        {CONTROL_TYPES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </TextField>
                    <TextField select label="İcra xarakteri" value={form.automation} onChange={set('automation')} disabled={busy}>
                        {AUTOMATIONS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </TextField>
                    <TextField select label="Yoxlama tezliyi" value={form.frequency} onChange={set('frequency')} disabled={busy}>
                        {FREQUENCIES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </TextField>
                </Box>
                <Autocomplete
                    options={owners} value={owners.find((o) => o.id === form.owner) || null} disabled={busy} sx={{mb: 2}}
                    getOptionLabel={(o) => `${o.full_name}${o.role ? ` — ${o.role}` : ''}`}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(e, v) => setForm({...form, owner: v ? v.id : null})}
                    renderInput={(params) => <TextField {...params} label="Nəzarət sahibi (1-ci xətt)" helperText="Qiymətləndirməni yalnız nəzarət sahibi apara bilər"/>}
                />
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: 'repeat(3, 1fr)'}, gap: 2, mb: 2}}>
                    <TextField label="Daxili siyasət bəndi" value={form.policy_clause} onChange={set('policy_clause')} disabled={busy}/>
                    <TextField label="Minimum tələblər bəndi" value={form.min_requirements_clause} onChange={set('min_requirements_clause')} disabled={busy}/>
                    <TextField label="Nəzəri sənəd əhatəsi" value={form.doc_coverage} onChange={set('doc_coverage')} disabled={busy}/>
                </Box>
                <TextField fullWidth multiline minRows={2} label="Test metodologiyası" value={form.test_methodology} onChange={set('test_methodology')} disabled={busy} sx={{mb: 2}}/>
                <Autocomplete
                    multiple disableCloseOnSelect options={risks} value={selectedRisks} disabled={busy}
                    getOptionLabel={(r) => r.designation} isOptionEqualToValue={(a, b) => a.id === b.id}
                    onChange={(e, v) => setSelectedRisks(v)}
                    renderOption={(props, r) => {
                        const {key, ...rest} = props;
                        return <li key={key} {...rest}><Box sx={{flex: 1, minWidth: 0}}><Typography noWrap sx={{fontSize: 14}}>{r.designation}</Typography></Box><LevelPill level={r.natural_level} score={r.natural_score}/></li>;
                    }}
                    renderInput={(params) => <TextField {...params} label="Bağlı risklər (bir nəzarət bir neçə riskə bağlana bilər)"/>}
                />
                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, py: 1.75, justifyContent: 'space-between'}}>
                {!isNew ? <Button color="error" onClick={remove} disabled={busy} sx={{textTransform: 'none'}}>Kataloqdan çıxar</Button> : <span/>}
                <Box>
                    <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                    <Button onClick={save} disabled={busy || !form.title.trim()} variant="contained" sx={{textTransform: 'none', fontWeight: 600}}>Yadda saxla</Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}

export default function ControlsTab({me}) {
    const {enqueueSnackbar} = useSnackbar();
    const [rows, setRows] = useState(null);
    const [search, setSearch] = useState('');
    const [editing, setEditing] = useState(undefined);   // undefined: bağlı, {}: yeni, obyekt: redaktə

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.CONTROLS, {params: search.trim() ? {search: search.trim()} : {}});
            setRows(res.data);
        } catch (e) { setRows([]); enqueueSnackbar(errorText(e), {variant: 'error'}); }
    }, [search, enqueueSnackbar]);
    useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

    return (
        <Box>
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', mb: 2.5}}>
                <TextField size="small" placeholder="Control ID və ya ad…" value={search} onChange={(e) => setSearch(e.target.value)} sx={{minWidth: 260}}/>
                <Typography sx={{flex: 1, fontSize: 13, color: C.inkMuted, minWidth: 220}}>
                    {me.can_manage_catalog ? 'Nəzarət kataloqu (Control Library): risklərlə «çoxdan-çoxa» bağlanır.' : 'Sizə təhkim olunmuş nəzarətlər.'}
                </Typography>
                {me.can_manage_catalog && (
                    <Button variant="contained" startIcon={<AddIcon/>} onClick={() => setEditing({})} sx={{textTransform: 'none', fontWeight: 600}}>Yeni nəzarət</Button>
                )}
            </Box>
            {rows === null ? <Skeleton variant="rounded" height={200}/> : rows.length === 0 ? (
                <Box sx={panelSx}><EmptyState title="Nəzarət tapılmadı" icon={<ShieldOutlinedIcon sx={{fontSize: 40}}/>}
                                              hint={me.can_manage_catalog ? 'Yeni nəzarət əlavə edin və ya Excel şablonu ilə toplu yükləyin.' : undefined}/></Box>
            ) : (
                <Box sx={panelSx}>
                    <TableContainer>
                        <Table size="small" aria-label="Nəzarət kataloqu">
                            <TableHead>
                                <TableRow>
                                    {['Control ID', 'Nəzarət', 'Növ', 'İcra xarakteri', 'Sahib', 'Tezlik', 'Risk'].map((h) => (
                                        <TableCell key={h} sx={{fontWeight: 700, fontSize: 12, color: C.inkFaint, whiteSpace: 'nowrap'}}>{h}</TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((c) => (
                                    <TableRow key={c.id} hover sx={{cursor: me.can_manage_catalog ? 'pointer' : 'default'}} onClick={() => me.can_manage_catalog && setEditing(c)}>
                                        <TableCell sx={{fontWeight: 700, color: ACCENT, whiteSpace: 'nowrap'}}>{c.code}</TableCell>
                                        <TableCell sx={{minWidth: 240}}>{c.title}</TableCell>
                                        <TableCell sx={{whiteSpace: 'nowrap'}}>{c.control_type_display}</TableCell>
                                        <TableCell sx={{whiteSpace: 'nowrap'}}>{c.automation_display}</TableCell>
                                        <TableCell sx={{whiteSpace: 'nowrap'}}>{c.owner_display || <span style={{color: '#C42F3D'}}>təyin edilməyib</span>}</TableCell>
                                        <TableCell sx={{whiteSpace: 'nowrap'}}>{c.frequency_display}</TableCell>
                                        <TableCell>{c.risk_ids.length ? <Pill color={ACCENT}>{c.risk_ids.length} risk</Pill> : <Pill color="#B98900">bağlı risk yoxdur</Pill>}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}
            <ControlDialog control={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); load(); }}/>
        </Box>
    );
}
