"use client"
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
    Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Skeleton, Tab, Table,
    TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {EmptyState, dialogPaperSx, panelSx} from "@/components/atoms/bulletin/bulletinShared";
import AssessmentDialog from "./AssessmentDialog";
import {
    ACCENT, CAMPAIGN_TYPES, EffectivenessPill, LEVEL_META, LevelPill, MetricBar, Pill, STATUS_META, StatusPill, errorText, fmtDate, labelOf,
} from "./rcsaShared";

/* ------------------------------ Yeni kampaniya ------------------------------ */

function CreateCampaignDialog({open, onClose, onCreated}) {
    const {enqueueSnackbar} = useSnackbar();
    const [form, setForm] = useState({name: '', campaign_type: 'quarterly', start_date: '', end_date: '', adhoc_reason: ''});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => { if (open) { setForm({name: '', campaign_type: 'quarterly', start_date: '', end_date: '', adhoc_reason: ''}); setError(''); } }, [open]);

    const submit = async () => {
        setBusy(true); setError('');
        try {
            const body = {...form, start_date: form.start_date || null, end_date: form.end_date || null};
            const res = await service_api.post(NEXT_API_ENDPOINTS.RCSA.CAMPAIGNS, body);
            enqueueSnackbar('Kampaniya başladıldı: bütün risk və nəzarətlərin anlıq surəti çıxarıldı', {variant: 'success'});
            onCreated(res.data);
        } catch (e) {
            setError(errorText(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>Yeni RCSA kampaniyası</DialogTitle>
            <DialogContent>
                <Alert severity="info" sx={{mb: 2}}>
                    Kampaniya başlayanda reyestrdəki bütün risklərin və onlara bağlı nəzarətlərin anlıq surəti çıxarılır. Hər nəzarət
                    «Qiymətləndirilməyib / Test edilməyib» vəziyyətində açılır. Bağlanan kampaniya Read-Only arxivə çevrilir.
                </Alert>
                <TextField fullWidth autoFocus label="Kampaniyanın adı (məs. 2026-Q4)" value={form.name} sx={{mb: 2, mt: 0.5}}
                           onChange={(e) => setForm({...form, name: e.target.value})} disabled={busy}/>
                <TextField select fullWidth label="Növ" value={form.campaign_type} sx={{mb: 2}} disabled={busy}
                           onChange={(e) => setForm({...form, campaign_type: e.target.value})}>
                    {CAMPAIGN_TYPES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                </TextField>
                {form.campaign_type === 'adhoc' && (
                    <TextField fullWidth label="Növbədənkənar səbəb (kritik insident, yeni sistem, CERT bülleteni ...)" value={form.adhoc_reason}
                               sx={{mb: 2}} onChange={(e) => setForm({...form, adhoc_reason: e.target.value})} disabled={busy}/>
                )}
                <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2}}>
                    <TextField type="date" label="Başlama tarixi" value={form.start_date} InputLabelProps={{shrink: true}} disabled={busy}
                               onChange={(e) => setForm({...form, start_date: e.target.value})}/>
                    <TextField type="date" label="Son tarix" value={form.end_date} InputLabelProps={{shrink: true}} disabled={busy}
                               onChange={(e) => setForm({...form, end_date: e.target.value})}/>
                </Box>
                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2}}>
                <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                <Button onClick={submit} disabled={busy || !form.name.trim()} variant="contained" sx={{textTransform: 'none', fontWeight: 600}}>Kampaniyanı başlat</Button>
            </DialogActions>
        </Dialog>
    );
}

/* ------------------------------ Ekspert qalıq risk ------------------------------ */

function ExpertDialog({snapshot, onClose, onSaved}) {
    const {enqueueSnackbar} = useSnackbar();
    const [form, setForm] = useState({probability: 1, impact: 1, justification: ''});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (snapshot) {
            setForm({
                probability: snapshot.expert_probability || snapshot.residual_probability || 1,
                impact: snapshot.expert_impact || snapshot.residual_impact || 1,
                justification: snapshot.expert_justification || '',
            });
            setError('');
        }
    }, [snapshot]);

    const call = async (fn, msg) => {
        setBusy(true); setError('');
        try { await fn(); enqueueSnackbar(msg, {variant: 'success'}); onSaved(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
    };
    if (!snapshot) return null;
    const score = snapshot.asset_value * form.probability * form.impact;

    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>Ekspert qalıq risk</DialogTitle>
            <DialogContent>
                <Typography sx={{fontSize: 13, color: C.inkMuted, mb: 2}}>{snapshot.designation}</Typography>
                <Box sx={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2}}>
                    {[['probability', 'Qalıq ehtimal (1-5)'], ['impact', 'Qalıq təsir (1-5)']].map(([k, label]) => (
                        <TextField key={k} select label={label} value={form[k]} onChange={(e) => setForm({...form, [k]: Number(e.target.value)})} disabled={busy}>
                            {[1, 2, 3, 4, 5].map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                        </TextField>
                    ))}
                </Box>
                <Typography sx={{fontSize: 13, mb: 1.5}}>Qalıq risk = {snapshot.asset_value} × {form.probability} × {form.impact} = <b>{score}</b></Typography>
                <TextField fullWidth multiline minRows={3} label="Əsaslandırma qeydi (məcburi)" value={form.justification} disabled={busy}
                           onChange={(e) => setForm({...form, justification: e.target.value})}/>
                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2, justifyContent: 'space-between'}}>
                <Button color="warning" disabled={busy || snapshot.residual_mode !== 'expert'} sx={{textTransform: 'none'}}
                        onClick={() => call(() => service_api.delete(NEXT_API_ENDPOINTS.RCSA.SNAPSHOT_EXPERT(snapshot.id)), 'Ekspert qiymətləndirmə götürüldü')}>
                    Ekspert qiymətini götür
                </Button>
                <Box>
                    <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                    <Button variant="contained" disabled={busy || !form.justification.trim()} sx={{textTransform: 'none', fontWeight: 600}}
                            onClick={() => call(() => service_api.post(NEXT_API_ENDPOINTS.RCSA.SNAPSHOT_EXPERT(snapshot.id), form), 'Ekspert qalıq risk yadda saxlandı')}>
                        Yadda saxla
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}

/* ------------------------------ Kampaniya detalı ------------------------------ */

function AssessmentsTable({campaignId, me, refreshKey, onOpen}) {
    const {enqueueSnackbar} = useSnackbar();
    const [rows, setRows] = useState(null);
    const [status, setStatus] = useState('');
    const [mine, setMine] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const params = {...(status ? {status} : {}), ...(mine ? {mine: 1} : {}), ...(search.trim() ? {search: search.trim()} : {})};
                const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.CAMPAIGN_ASSESSMENTS(campaignId), {params});
                if (alive) setRows(res.data);
            } catch (e) {
                if (alive) { setRows([]); enqueueSnackbar(errorText(e), {variant: 'error'}); }
            }
        })();
        return () => { alive = false; };
    }, [campaignId, status, mine, search, refreshKey, enqueueSnackbar]);

    return (
        <Box>
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2}}>
                <TextField size="small" placeholder="Control ID və ya ad…" value={search} onChange={(e) => setSearch(e.target.value)} sx={{minWidth: 240}}/>
                <TextField select size="small" label="Status" value={status} onChange={(e) => setStatus(e.target.value)} sx={{minWidth: 230}}>
                    <MenuItem value="">Hamısı</MenuItem>
                    {Object.entries(STATUS_META).map(([k, m]) => <MenuItem key={k} value={k}>{m.label}</MenuItem>)}
                </TextField>
                {me.can_view_all && (
                    <Chip clickable label="Yalnız mənim tapşırıqlarım" color={mine ? 'primary' : 'default'} variant={mine ? 'filled' : 'outlined'}
                          onClick={() => setMine(!mine)} sx={{height: 40}}/>
                )}
            </Box>
            {rows === null ? <Skeleton variant="rounded" height={180}/> : rows.length === 0 ? (
                <EmptyState title="Qiymətləndirmə tapılmadı" hint={me.can_view_all ? 'Filtrləri dəyişin və ya risklərə nəzarət bağlayın.' : 'Sizə təhkim olunmuş nəzarət yoxdur.'}/>
            ) : (
                <TableContainer>
                    <Table size="small" aria-label="Nəzarət qiymətləndirmələri">
                        <TableHead>
                            <TableRow>
                                {['Control ID', 'Nəzarət', 'Növ', 'Sahib', 'Effektivlik', 'Sübut', 'Status', ''].map((h) => (
                                    <TableCell key={h} sx={{fontWeight: 700, fontSize: 12, color: C.inkFaint, whiteSpace: 'nowrap'}}>{h}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((a) => (
                                <TableRow key={a.id} hover sx={{cursor: 'pointer'}} onClick={() => onOpen(a.id)}>
                                    <TableCell sx={{fontWeight: 700, color: ACCENT, whiteSpace: 'nowrap'}}>{a.control_code}</TableCell>
                                    <TableCell sx={{minWidth: 220}}>{a.control_title}</TableCell>
                                    <TableCell sx={{whiteSpace: 'nowrap'}}>{a.control_type_display}</TableCell>
                                    <TableCell sx={{whiteSpace: 'nowrap'}}>{a.owner?.full_name || a.owner_name || <span style={{color: C.inkFaint}}>təyin edilməyib</span>}</TableCell>
                                    <TableCell><EffectivenessPill value={a.effectiveness}/></TableCell>
                                    <TableCell>{a.evidence_count}</TableCell>
                                    <TableCell><StatusPill status={a.status}/></TableCell>
                                    <TableCell align="right">
                                        {a.can_validate ? <Chip size="small" color="primary" label="Yoxla"/> : a.can_edit ? <Chip size="small" variant="outlined" color="primary" label="Qiymətləndir"/> : null}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}

function RisksTable({campaign, me, refreshKey, reload}) {
    const [rows, setRows] = useState(null);
    const [expert, setExpert] = useState(null);

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.CAMPAIGN_RISKS(campaign.id));
            setRows(res.data);
        } catch { setRows([]); }
    }, [campaign.id]);
    useEffect(() => { load(); }, [load, refreshKey]);

    if (rows === null) return <Skeleton variant="rounded" height={180}/>;
    if (rows.length === 0) return <EmptyState title="Bu kampaniyada risk yoxdur"/>;

    return (
        <>
            <Typography sx={{fontSize: 12.5, color: C.inkMuted, mb: 1.5}}>
                Faktiki qalıq risk yalnız sübutlu və 2-ci xətt tərəfindən təsdiqlənmiş nəzarətlər hesabına azalır. Bir neçə nəzarət olduqda «ən zəif həlqə» qaydası tətbiq edilir.
            </Typography>
            <TableContainer>
                <Table size="small" aria-label="Risklər: təbii və qalıq risk">
                    <TableHead>
                        <TableRow>
                            {['Risk', 'A × E × T', 'Təbii risk', 'Faktiki qalıq risk', 'Prioritet / SLA', 'Nəzarət', ''].map((h) => (
                                <TableCell key={h} sx={{fontWeight: 700, fontSize: 12, color: C.inkFaint, whiteSpace: 'nowrap'}}>{h}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((r) => (
                            <TableRow key={r.id}>
                                <TableCell sx={{minWidth: 240}}>{r.designation}</TableCell>
                                <TableCell sx={{whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', fontSize: 12.5}}>{r.asset_value} × {r.probability} × {r.impact}</TableCell>
                                <TableCell><LevelPill level={r.natural_level} score={r.natural_score}/></TableCell>
                                <TableCell sx={{whiteSpace: 'nowrap'}}>
                                    <LevelPill level={r.residual_level} score={r.residual_score}/>
                                    {r.residual_mode === 'expert' && <Chip size="small" label="ekspert" sx={{ml: 0.75, height: 20}}/>}
                                </TableCell>
                                <TableCell sx={{minWidth: 170}}>
                                    <Tooltip title={r.acceptance_authority || ''} arrow>
                                        <Box>
                                            <Typography sx={{fontSize: 12.5, fontWeight: 600}}>{r.priority || '—'}</Typography>
                                            {r.sla_days ? <Typography sx={{fontSize: 11.5, color: C.inkFaint}}>Emal SLA: ≤ {r.sla_days} gün</Typography> : null}
                                        </Box>
                                    </Tooltip>
                                </TableCell>
                                <TableCell>
                                    {r.no_controls
                                        ? <Pill color="#C42F3D"><WarningAmberOutlinedIcon sx={{fontSize: 14}}/> Nəzarətsiz risk</Pill>
                                        : <Typography sx={{fontSize: 13}}>{r.control_count} nəzarət</Typography>}
                                </TableCell>
                                <TableCell align="right">
                                    {me.is_validator && campaign.is_open && (
                                        <Button size="small" onClick={() => setExpert(r)} sx={{textTransform: 'none'}}>Ekspert</Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <ExpertDialog snapshot={expert} onClose={() => setExpert(null)} onSaved={() => { setExpert(null); load(); reload(); }}/>
        </>
    );
}

function CampaignDetail({id, me, onBack, onChanged}) {
    const {enqueueSnackbar} = useSnackbar();
    const [campaign, setCampaign] = useState(null);
    const [tab, setTab] = useState('assessments');
    const [openId, setOpenId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [confirmClose, setConfirmClose] = useState(false);
    const [closing, setClosing] = useState(false);

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.CAMPAIGN(id));
            setCampaign(res.data);
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); onBack(); }
    }, [id, enqueueSnackbar, onBack]);
    useEffect(() => { load(); }, [load]);

    const changed = () => { setRefreshKey((k) => k + 1); load(); onChanged?.(); };

    const close = async () => {
        setClosing(true);
        try {
            await service_api.post(NEXT_API_ENDPOINTS.RCSA.CAMPAIGN_CLOSE(id));
            enqueueSnackbar('Kampaniya bağlandı və Read-Only arxivə keçdi', {variant: 'success'});
            setConfirmClose(false);
            changed();
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); } finally { setClosing(false); }
    };

    if (!campaign) return <Skeleton variant="rounded" height={220}/>;
    const m = campaign.metrics;

    return (
        <Box>
            <Button startIcon={<ArrowBackIcon/>} onClick={onBack} sx={{textTransform: 'none', color: C.inkMuted, mb: 1}}>Bütün kampaniyalar</Button>
            <Box sx={{...panelSx, p: 2.5, mb: 3}}>
                <Box sx={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, mb: 2}}>
                    <Box sx={{flex: 1, minWidth: 220}}>
                        <Typography sx={{fontFamily: SERIF_STACK, fontSize: 22, fontWeight: 600}}>{campaign.name}</Typography>
                        <Typography sx={{fontSize: 13, color: C.inkMuted}}>
                            {labelOf(CAMPAIGN_TYPES, campaign.campaign_type)} · {fmtDate(campaign.start_date)}{campaign.end_date ? ` - ${fmtDate(campaign.end_date)}` : ''}
                            {campaign.adhoc_reason ? ` · ${campaign.adhoc_reason}` : ''}
                        </Typography>
                    </Box>
                    {campaign.is_open
                        ? <Pill color="#1F8A52">Açıq</Pill>
                        : <Pill color="#6B7280"><LockOutlinedIcon sx={{fontSize: 13}}/> Arxiv (Read-Only){campaign.closed_at ? ` · ${fmtDate(campaign.closed_at)}` : ''}</Pill>}
                    {campaign.is_open && me.is_validator && (
                        <Button variant="outlined" color="warning" onClick={() => setConfirmClose(true)} sx={{textTransform: 'none', fontWeight: 600}}>Kampaniyanı bağla</Button>
                    )}
                </Box>
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: 'repeat(3, 1fr)'}, gap: 2.5}}>
                    <MetricBar label="Qiymətləndirilmiş nəzarətlər" value={m.assessed_pct}/>
                    <MetricBar label="Test edilmiş nəzarətlər (sübutlu)" value={m.tested_pct} color="#B98900"/>
                    <MetricBar label="Sübutla + 2-ci xətt təsdiqli nəzarətlər" value={m.validated_pct} color="#1F8A52"/>
                </Box>
                {m.unmitigated_risks > 0 && (
                    <Alert severity="warning" sx={{mt: 2}}>{m.unmitigated_risks} risk nəzarətsizdir: qalıq risk təbii risklə eynidir. Nəzarət Kataloqundan nəzarət bağlayın.</Alert>
                )}
            </Box>

            <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{mb: 2, borderBottom: `1px solid ${C.line}`}}>
                <Tab value="assessments" label={`Nəzarət qiymətləndirmələri (${m.total_controls})`} sx={{textTransform: 'none', fontWeight: 600}}/>
                {me.can_view_all && <Tab value="risks" label={`Risklər (${m.risk_count})`} sx={{textTransform: 'none', fontWeight: 600}}/>}
            </Tabs>
            {tab === 'assessments'
                ? <AssessmentsTable campaignId={id} me={me} refreshKey={refreshKey} onOpen={setOpenId}/>
                : <RisksTable campaign={campaign} me={me} refreshKey={refreshKey} reload={changed}/>}

            {openId && <AssessmentDialog id={openId} open onClose={() => setOpenId(null)} onChanged={changed}/>}

            <Dialog open={confirmClose} onClose={closing ? undefined : () => setConfirmClose(false)} PaperProps={{sx: dialogPaperSx}}>
                <DialogTitle sx={{fontFamily: SERIF_STACK, fontWeight: 600}}>Kampaniyanı bağlamaq?</DialogTitle>
                <DialogContent>
                    <Typography sx={{fontSize: 14}}>
                        Bağlandıqdan sonra bu kampaniyadakı qiymətləndirmələr, sübutlar və qalıq risklər <b>heç kim tərəfindən (admin daxil) dəyişdirilə bilməz</b>.
                        Bu əməliyyat geri qaytarılmır.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{px: 3, pb: 2}}>
                    <Button onClick={() => setConfirmClose(false)} disabled={closing} sx={{color: C.inkMuted, textTransform: 'none'}}>Ləğv et</Button>
                    <Button onClick={close} disabled={closing} variant="contained" color="warning" sx={{textTransform: 'none', fontWeight: 600}}>Bağla</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

/* ------------------------------ Siyahı ------------------------------ */

export default function CampaignsTab({me}) {
    const {enqueueSnackbar} = useSnackbar();
    const [list, setList] = useState(null);
    const [creating, setCreating] = useState(false);
    const [selected, setSelected] = useState(null);

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.CAMPAIGNS);
            setList(res.data);
        } catch (e) { setList([]); enqueueSnackbar(errorText(e), {variant: 'error'}); }
    }, [enqueueSnackbar]);
    useEffect(() => { load(); }, [load]);

    const back = useCallback(() => setSelected(null), []);
    if (selected) return <CampaignDetail id={selected} me={me} onBack={back} onChanged={load}/>;

    return (
        <Box>
            <Box sx={{display: 'flex', alignItems: 'center', mb: 2.5}}>
                <Typography sx={{flex: 1, fontSize: 13.5, color: C.inkMuted}}>
                    Rüblük (ildə 4 dəfə), illik və növbədənkənar RCSA dövrləri. Bağlanmış kampaniyalar Read-Only arxiv kimi saxlanılır.
                </Typography>
                {me.is_validator && (
                    <Button variant="contained" startIcon={<AddIcon/>} onClick={() => setCreating(true)} sx={{textTransform: 'none', fontWeight: 600}}>Yeni kampaniya</Button>
                )}
            </Box>
            {list === null ? <Skeleton variant="rounded" height={160}/> : list.length === 0 ? (
                <Box sx={panelSx}><EmptyState title="Hələ kampaniya yoxdur" icon={<EventRepeatOutlinedIcon sx={{fontSize: 40}}/>}
                                              hint={me.is_validator ? 'İlk RCSA kampaniyasını başladın.' : 'İnfotəh validatoru kampaniya başlatdıqda burada görünəcək.'}/></Box>
            ) : (
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)'}, gap: 2.5}}>
                    {list.map((c) => (
                        <Box key={c.id} role="button" tabIndex={0} onClick={() => setSelected(c.id)}
                             onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(c.id); } }}
                             sx={{...panelSx, p: 2.25, cursor: 'pointer', transition: 'box-shadow .2s, transform .2s', '&:hover, &:focus-visible': {boxShadow: '0 10px 28px rgba(15,38,71,0.12)', transform: 'translateY(-2px)', outline: 'none'}}}>
                            <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 1, mb: 0.5}}>
                                <Typography sx={{flex: 1, fontFamily: SERIF_STACK, fontSize: 18, fontWeight: 600}}>{c.name}</Typography>
                                {c.is_open ? <Pill color="#1F8A52">Açıq</Pill> : <Pill color="#6B7280"><LockOutlinedIcon sx={{fontSize: 13}}/> Arxiv</Pill>}
                            </Box>
                            <Typography sx={{fontSize: 12.5, color: C.inkMuted, mb: 2}}>{labelOf(CAMPAIGN_TYPES, c.campaign_type)} · {fmtDate(c.start_date)}{c.end_date ? ` - ${fmtDate(c.end_date)}` : ''}</Typography>
                            <Box sx={{display: 'grid', gap: 1.25}}>
                                <MetricBar label="Qiymətləndirilmiş" value={c.metrics.assessed_pct}/>
                                <MetricBar label="Test edilmiş" value={c.metrics.tested_pct} color="#B98900"/>
                                <MetricBar label="Sübutla təsdiqlənmiş" value={c.metrics.validated_pct} color="#1F8A52"/>
                            </Box>
                            <Typography sx={{fontSize: 12, color: C.inkFaint, mt: 1.5}}>
                                {c.metrics.total_controls} nəzarət · {c.metrics.risk_count} risk{c.metrics.unmitigated_risks ? ` · ${c.metrics.unmitigated_risks} nəzarətsiz` : ''}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}
            <CreateCampaignDialog open={creating} onClose={() => setCreating(false)} onCreated={(c) => { setCreating(false); load(); setSelected(c.id); }}/>
        </Box>
    );
}
