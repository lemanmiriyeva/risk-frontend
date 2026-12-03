"use client"
import React, {useCallback, useEffect, useState} from 'react';
import {
    Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
    MenuItem, Radio, RadioGroup, TextField, Tooltip, Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {dialogPaperSx} from "@/components/atoms/bulletin/bulletinShared";
import {
    ACCENT, DESIGN_OPTIONS, EffectivenessPill, OPERATING_OPTIONS, StatusPill, TEST_METHODS, errorText, fmtDate, fmtSize, labelOf, saveBlob, todayIso,
} from "./rcsaShared";

const NEEDS_PROOF = ['effective', 'partially_effective'];
const ACCEPT = '.pdf,.png,.jpg,.jpeg,.xlsx,.docx,.txt,.csv,.log';

function Field({label, children}) {
    return (
        <Box sx={{mb: 1.75}}>
            <Typography sx={{fontSize: 11.5, fontWeight: 700, color: C.inkFaint, textTransform: 'uppercase', letterSpacing: '0.04em', mb: 0.4}}>{label}</Typography>
            <Box sx={{fontSize: 14, color: C.ink}}>{children}</Box>
        </Box>
    );
}

function Rule({ok, children}) {
    return (
        <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 13, color: ok ? '#1F8A52' : C.inkMuted}}>
            {ok ? <CheckCircleOutlineIcon sx={{fontSize: 17}}/> : <RadioButtonUncheckedIcon sx={{fontSize: 17}}/>}
            {children}
        </Box>
    );
}

export default function AssessmentDialog({id, open, onClose, onChanged}) {
    const {enqueueSnackbar} = useSnackbar();
    const [data, setData] = useState(null);
    const [form, setForm] = useState({design: 'not_assessed', operating: 'not_tested', test_method: 'none', test_date: '', methodology_confirmed: false, comment: '', evidence_note: ''});
    const [busy, setBusy] = useState(false);
    const [decision, setDecision] = useState({value: 'approve', comment: ''});
    const [error, setError] = useState('');

    const adopt = useCallback((d) => {
        setData(d);
        setForm({
            design: d.design, operating: d.operating, test_method: d.test_method || 'none', test_date: d.test_date || '',
            methodology_confirmed: !!d.methodology_confirmed, comment: d.comment || '', evidence_note: d.evidence_note || '',
        });
    }, []);

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT(id));
            adopt(res.data);
        } catch (e) {
            enqueueSnackbar(errorText(e), {variant: 'error'});
            onClose();
        }
    }, [id, adopt, enqueueSnackbar, onClose]);

    useEffect(() => {
        if (open && id) { setData(null); setError(''); setDecision({value: 'approve', comment: ''}); load(); }
    }, [open, id, load]);

    const run = async (fn, successMsg) => {
        setBusy(true); setError('');
        try {
            const res = await fn();
            if (res?.data?.id) adopt(res.data);
            if (successMsg) enqueueSnackbar(successMsg, {variant: 'success'});
            onChanged?.();
            return res;
        } catch (e) {
            setError(errorText(e));
            return null;
        } finally {
            setBusy(false);
        }
    };

    const payload = () => ({
        design: form.design, operating: form.operating, test_method: form.test_method, test_date: form.test_date || null,
        methodology_confirmed: form.methodology_confirmed, comment: form.comment, evidence_note: form.evidence_note,
    });

    const save = () => run(() => service_api.patch(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT(id), payload()), 'Qaralama yadda saxlandı');

    const submit = async () => {
        const saved = await run(() => service_api.patch(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT(id), payload()));
        if (!saved) return;
        const res = await run(() => service_api.post(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT_SUBMIT(id)), '2-ci xəttə göndərildi');
        if (res) onClose();
    };

    const upload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        await run(() => service_api.post(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT_EVIDENCE(id), fd, {headers: {'Content-Type': 'multipart/form-data'}}), 'Sübut yükləndi');
    };

    const removeEvidence = (ev) => run(() => service_api.delete(NEXT_API_ENDPOINTS.RCSA.EVIDENCE(ev.id)), 'Sübut silindi');

    const download = async (ev) => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.EVIDENCE_DOWNLOAD(ev.id), {responseType: 'blob', timeout: 0});
            saveBlob(res.data, ev.name);
        } catch (e) {
            enqueueSnackbar('Fayl yüklənmədi', {variant: 'error'});
        }
    };

    const decide = async () => {
        const res = await run(() => service_api.post(NEXT_API_ENDPOINTS.RCSA.ASSESSMENT_VALIDATE(id), {decision: decision.value, comment: decision.comment}),
            decision.value === 'approve' ? 'Təsdiqləndi' : 'Qərar göndərildi');
        if (res) onClose();
    };

    const needsProof = NEEDS_PROOF.includes(form.operating);
    const evCount = data?.evidences?.length || 0;
    const canEdit = !!data?.can_edit;
    const closedByWorkflow = data && !canEdit;

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="md" PaperProps={{sx: dialogPaperSx}}>
            <DialogTitle sx={{display: 'flex', alignItems: 'center', gap: 1.5, pr: 1}}>
                <Box sx={{flex: 1, minWidth: 0}}>
                    <Typography sx={{fontSize: 12, fontWeight: 700, color: ACCENT, letterSpacing: '0.05em'}}>{data?.control_code || '…'}</Typography>
                    <Typography sx={{fontFamily: SERIF_STACK, fontSize: 20, fontWeight: 600, lineHeight: 1.25}}>{data?.control_title || 'Yüklənir…'}</Typography>
                </Box>
                <IconButton onClick={onClose} aria-label="Bağla"><CloseIcon/></IconButton>
            </DialogTitle>

            <DialogContent dividers>
                {!data ? <Box sx={{py: 6, textAlign: 'center'}}><CircularProgress/></Box> : (
                    <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: '1fr 1.2fr'}, gap: 3}}>
                        {/* Sol: məlumat */}
                        <Box>
                            <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2}}>
                                <StatusPill status={data.status}/>
                                <EffectivenessPill value={data.effectiveness}/>
                            </Box>
                            <Field label="Nəzarət növü">{data.control_type_display}</Field>
                            <Field label="Nəzarət sahibi (1-ci xətt)">{data.owner?.full_name || data.owner_name || 'Təyin edilməyib'}</Field>
                            <Field label="Bağlı risklər">
                                {data.risks?.length ? data.risks.map((r) => <Box key={r.id} sx={{py: 0.25}}>• {r.designation}</Box>) : '—'}
                            </Field>
                            <Field label="Test metodologiyası">{data.test_methodology || '—'}</Field>
                            {data.validation_comment && (
                                <Alert severity={data.status === 'approved' ? 'success' : 'warning'} sx={{mt: 1}}>
                                    <b>Validator ({data.validator?.full_name || '—'}, {fmtDate(data.validated_at)}):</b> {data.validation_comment}
                                </Alert>
                            )}
                        </Box>

                        {/* Sağ: qiymətləndirmə */}
                        <Box>
                            {canEdit ? (
                                <>
                                    <TextField select fullWidth size="small" label="Dizayn qiyməti" value={form.design} sx={{mb: 2}}
                                               onChange={(e) => setForm({...form, design: e.target.value})} disabled={busy}>
                                        {DESIGN_OPTIONS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                    </TextField>
                                    <TextField select fullWidth size="small" label="İcra effektivliyi" value={form.operating} sx={{mb: 2}}
                                               onChange={(e) => setForm({...form, operating: e.target.value})} disabled={busy}>
                                        {OPERATING_OPTIONS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                    </TextField>

                                    {needsProof && (
                                        <Box sx={{mb: 2, p: 1.5, borderRadius: '10px', backgroundColor: `${ACCENT}0D`, border: `1px solid ${ACCENT}33`}}>
                                            <Typography sx={{fontSize: 12.5, fontWeight: 700, mb: 0.75}}>«Effektiv» / «Qismən effektiv» üçün məcburi:</Typography>
                                            <Rule ok={evCount > 0}>Təsdiqedici sübut faylı yüklənib</Rule>
                                            <Rule ok={form.test_method !== 'none'}>Test metodu (yoxlama üsulu) seçilib</Rule>
                                            <Rule ok={!!form.test_date}>Faktiki yoxlama tarixi daxil edilib</Rule>
                                            <Rule ok={form.methodology_confirmed}>Test metodologiyası təsdiqlənib</Rule>
                                        </Box>
                                    )}

                                    <TextField select fullWidth size="small" label="Test metodu (yoxlama üsulu)" value={form.test_method} sx={{mb: 2}}
                                               onChange={(e) => setForm({...form, test_method: e.target.value})} disabled={busy}>
                                        {TEST_METHODS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                    </TextField>
                                    <TextField fullWidth multiline minRows={2} size="small" label="Sübut istinadı / cari vəziyyət qeydi" value={form.evidence_note} sx={{mb: 2}}
                                               onChange={(e) => setForm({...form, evidence_note: e.target.value})} disabled={busy}/>
                                    <TextField fullWidth size="small" type="date" label="Faktiki yoxlama tarixi" value={form.test_date} sx={{mb: 1}}
                                               InputLabelProps={{shrink: true}} inputProps={{max: todayIso()}} disabled={busy}
                                               onChange={(e) => setForm({...form, test_date: e.target.value})}/>
                                    <FormControlLabel sx={{mb: 1}} disabled={busy}
                                                      control={<Checkbox checked={form.methodology_confirmed} onChange={(e) => setForm({...form, methodology_confirmed: e.target.checked})}/>}
                                                      label={<Typography sx={{fontSize: 13.5}}>Yuxarıdakı test metodologiyasını tətbiq etdiyimi təsdiq edirəm</Typography>}/>
                                    <TextField fullWidth multiline minRows={2} size="small" label="Şərh" value={form.comment} sx={{mb: 2}}
                                               onChange={(e) => setForm({...form, comment: e.target.value})} disabled={busy}/>
                                </>
                            ) : (
                                <>
                                    <Field label="Dizayn">{labelOf(DESIGN_OPTIONS, data.design)}</Field>
                                    <Field label="İcra effektivliyi">{labelOf(OPERATING_OPTIONS, data.operating)}</Field>
                                    <Field label="Test metodu">{labelOf(TEST_METHODS, data.test_method)}</Field>
                                    {data.evidence_note && <Field label="Sübut istinadı / cari vəziyyət qeydi">{data.evidence_note}</Field>}
                                    <Field label="Faktiki yoxlama tarixi">{fmtDate(data.test_date)}</Field>
                                    <Field label="Metodologiya təsdiqi">{data.methodology_confirmed ? 'Bəli' : 'Xeyr'}</Field>
                                    {data.comment && <Field label="Şərh">{data.comment}</Field>}
                                </>
                            )}

                            {/* Sübutlar */}
                            <Box sx={{mt: 1}}>
                                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75}}>
                                    <Typography sx={{fontSize: 11.5, fontWeight: 700, color: C.inkFaint, textTransform: 'uppercase', letterSpacing: '0.04em'}}>Sübut faylları ({evCount})</Typography>
                                    {canEdit && (
                                        <Button component="label" size="small" startIcon={<UploadFileOutlinedIcon/>} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                                            Fayl yüklə
                                            <input hidden type="file" accept={ACCEPT} onChange={upload}/>
                                        </Button>
                                    )}
                                </Box>
                                {evCount === 0 && <Typography sx={{fontSize: 13, color: C.inkFaint}}>Hələ sübut faylı yoxdur.</Typography>}
                                {data.evidences.map((ev) => (
                                    <Box key={ev.id} sx={{display: 'flex', alignItems: 'center', gap: 1, py: 0.75, borderTop: `1px solid ${C.line}`}}>
                                        <Box sx={{minWidth: 0, flex: 1}}>
                                            <Typography noWrap sx={{fontSize: 13.5, fontWeight: 600}}>{ev.name}</Typography>
                                            <Typography sx={{fontSize: 11.5, color: C.inkFaint}} title={ev.sha256}>
                                                {fmtSize(ev.size)} · {fmtDate(ev.uploaded_at)} · SHA-256 {ev.sha256.slice(0, 10)}…
                                            </Typography>
                                        </Box>
                                        <Tooltip title="Yüklə" arrow><IconButton size="small" aria-label="Sübutu yüklə" onClick={() => download(ev)}><DownloadOutlinedIcon fontSize="small"/></IconButton></Tooltip>
                                        {canEdit && (
                                            <Tooltip title="Sil" arrow><IconButton size="small" aria-label="Sübutu sil" disabled={busy} onClick={() => removeEvidence(ev)}><DeleteOutlineIcon fontSize="small"/></IconButton></Tooltip>
                                        )}
                                    </Box>
                                ))}
                                {canEdit && <Typography sx={{fontSize: 11.5, color: C.inkFaint, mt: 0.5}}>PDF, PNG, JPG, XLSX, DOCX, TXT, CSV, LOG · maks. 25 MB</Typography>}
                            </Box>

                            {/* 2-ci xətt validasiyası */}
                            {data.can_validate && (
                                <Box sx={{mt: 2.5, p: 1.75, borderRadius: '12px', border: `1px solid ${C.lineStrong}`, backgroundColor: C.surfaceRaised}}>
                                    <Typography sx={{fontSize: 13, fontWeight: 700, mb: 0.5}}>2-ci xətt validasiyası (Challenge)</Typography>
                                    <RadioGroup value={decision.value} onChange={(e) => setDecision({...decision, value: e.target.value})}>
                                        <FormControlLabel value="approve" control={<Radio size="small"/>} label="Təsdiqləndi (sübut yetərlidir)"/>
                                        <FormControlLabel value="challenge" control={<Radio size="small"/>} label="Etiraz edildi (sübut tələb olunur - Challenge)"/>
                                        <FormControlLabel value="reassess" control={<Radio size="small"/>} label="Yenidən qiymətləndirilməlidir"/>
                                    </RadioGroup>
                                    <TextField fullWidth multiline minRows={2} size="small" sx={{mt: 1}} disabled={busy}
                                               label={decision.value === 'approve' ? 'Şərh (könüllü)' : 'Şərh (məcburi)'}
                                               value={decision.comment} onChange={(e) => setDecision({...decision, comment: e.target.value})}/>
                                    <Button variant="contained" sx={{mt: 1.5, textTransform: 'none', fontWeight: 600}} onClick={decide}
                                            disabled={busy || (decision.value !== 'approve' && !decision.comment.trim())}>
                                        Qərarı göndər
                                    </Button>
                                </Box>
                            )}
                            {data.status === 'submitted' && !data.can_validate && closedByWorkflow && (
                                <Alert severity="info" sx={{mt: 2}}>Bu qiymətləndirmə 2-ci xəttin (validatorun) təsdiqini gözləyir. Öz qiymətləndirməsini heç kim təsdiqləyə bilməz.</Alert>
                            )}
                        </Box>
                    </Box>
                )}
                {error && <Alert severity="error" sx={{mt: 2}} onClose={() => setError('')}>{error}</Alert>}
            </DialogContent>

            {canEdit && (
                <DialogActions sx={{px: 3, py: 1.75}}>
                    <Button onClick={onClose} disabled={busy} sx={{color: C.inkMuted, textTransform: 'none'}}>Bağla</Button>
                    <Button onClick={save} disabled={busy} variant="outlined" sx={{textTransform: 'none', fontWeight: 600}}>Qaralamanı saxla</Button>
                    <Button onClick={submit} disabled={busy} variant="contained" sx={{textTransform: 'none', fontWeight: 600}}>2-ci xəttə göndər</Button>
                </DialogActions>
            )}
        </Dialog>
    );
}
