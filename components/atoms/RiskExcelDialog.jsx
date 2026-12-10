"use client"
import React, {useState} from 'react';
import {
    Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C} from "@/components/theme/tokens";
import {errorText, fmtSize, saveBlob} from "@/components/atoms/rcsa/rcsaShared";

/*
 * Risk səhifəsində Excel şablonu yükləmə + doldurulmuş faylı yükləmə.
 * Yalnız «Risklər» (və ya «Risklər reyestri») vərəqi emal olunur; nəzarətlər və
 * əlaqələr RCSA səhifəsindəki yükləmə ilə daxil edilir. Fayl əvvəlcə yoxlanılır (heç nə yazılmır).
 */
export default function RiskExcelDialog({open, onClose, onImported}) {
    const {enqueueSnackbar} = useSnackbar();
    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [checked, setChecked] = useState(null);
    const [errors, setErrors] = useState([]);
    const [done, setDone] = useState(null);

    const reset = () => { setFile(null); setChecked(null); setErrors([]); setDone(null); };
    const close = () => { if (busy) return; reset(); onClose(); };

    const download = async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RISK.TEMPLATE, {responseType: 'blob', timeout: 0});
            saveBlob(res.data, 'Risk-sablon.xlsx');
        } catch (e) { enqueueSnackbar('Şablon yüklənmədi', {variant: 'error'}); }
    };

    const send = async (dryRun) => {
        setBusy(true); setErrors([]);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('dry_run', dryRun ? '1' : '0');
            const res = await service_api.post(NEXT_API_ENDPOINTS.RISK.IMPORT, fd, {headers: {'Content-Type': 'multipart/form-data'}, timeout: 0});
            if (dryRun) { setChecked(res.data); } else {
                setDone(res.data.summary); setChecked(null);
                enqueueSnackbar('Risklər daxil edildi', {variant: 'success'});
                onImported && onImported();
            }
        } catch (e) {
            const list = e?.response?.data?.errors;
            setChecked(null);
            if (Array.isArray(list)) setErrors(list); else setErrors([{sheet: '', row: 0, message: errorText(e)}]);
        } finally { setBusy(false); }
    };

    const s = checked?.summary || done;
    return (
        <Dialog open={open} onClose={close} maxWidth="md" fullWidth>
            <DialogTitle sx={{fontWeight: 600}}>Excel ilə risk yükləmə</DialogTitle>
            <DialogContent>
                <Typography sx={{fontSize: 13.5, color: C.inkMuted, mb: 2}}>
                    «Risklər» / «Risklər reyestri» vərəqi risk cədvəlinə düşür. Faylda «RCSA» (və ya «Nəzarətlər», «Risk-Nəzarət») vərəqi də
                    varsa, nəzarətlər və risk-nəzarət əlaqələri RCSA-ya da əlavə olunur (RCSA kataloqunu idarə etmək icazəsi olanlar üçün). Fayl əvvəlcə <b>yoxlanılır</b>, xəta yoxdursa təsdiqləyib daxil edirsiniz.
                </Typography>
                <Box sx={{display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap'}}>
                    <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon/>} onClick={download} sx={{textTransform: 'none', fontWeight: 600}}>Şablonu yüklə</Button>
                    <Button component="label" variant="outlined" startIcon={<UploadFileOutlinedIcon/>} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                        Excel faylı seçin (.xlsx)
                        <input hidden type="file" accept=".xlsx" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { reset(); setFile(f); } }}/>
                    </Button>
                    {file && <Chip label={`${file.name} · ${fmtSize(file.size)}`} onDelete={busy ? undefined : reset}/>}
                    {file && !checked && !done && (
                        <Button variant="contained" onClick={() => send(true)} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                            {busy ? <CircularProgress size={20}/> : 'Yoxla'}
                        </Button>
                    )}
                </Box>

                {errors.length > 0 && (
                    <Box sx={{mt: 2.5}}>
                        <Alert severity="error" sx={{mb: 1.5}}>Faylda {errors.length} xəta var. Düzəldib yenidən yükləyin, heç nə daxil edilmədi.</Alert>
                        <TableContainer sx={{maxHeight: 300, border: `1px solid ${C.line}`, borderRadius: '10px'}}>
                            <Table size="small" stickyHeader aria-label="Excel xətaları">
                                <TableHead><TableRow>{['Vərəq', 'Sətir', 'Xəta'].map((h) => <TableCell key={h} sx={{fontWeight: 700}}>{h}</TableCell>)}</TableRow></TableHead>
                                <TableBody>
                                    {errors.map((er, i) => (
                                        <TableRow key={i}>
                                            <TableCell sx={{whiteSpace: 'nowrap'}}>{er.sheet || '—'}</TableCell>
                                            <TableCell>{er.row || '—'}</TableCell>
                                            <TableCell>{er.message}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                )}

                {s && (
                    <Box sx={{mt: 2.5}}>
                        <Alert icon={<CheckCircleOutlineIcon/>} severity="success">
                            {done ? 'Risklər uğurla daxil edildi' : 'Fayl düzgündür. Tətbiq olunacaq'}: {s.risks.created} yeni · {s.risks.updated} yenilənən risk
                            {s.controls && (s.controls.created + s.controls.updated + s.links.created + s.links.existing > 0)
                                ? `; ${s.controls.created} yeni · ${s.controls.updated} yenilənən nəzarət; ${s.links.created} yeni risk-nəzarət əlaqəsi (RCSA).` : '.'}
                        </Alert>
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{px: 3, pb: 2}}>
                {checked && (
                    <Button variant="contained" color="success" onClick={() => send(false)} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                        {busy ? <CircularProgress size={20}/> : 'Təsdiqlə və daxil et'}
                    </Button>
                )}
                <Button onClick={close} disabled={busy} sx={{textTransform: 'none', color: C.inkMuted}}>{done ? 'Bağla' : 'Ləğv et'}</Button>
            </DialogActions>
        </Dialog>
    );
}
