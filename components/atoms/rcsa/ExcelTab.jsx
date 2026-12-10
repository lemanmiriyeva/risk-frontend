"use client"
import React, {useState} from 'react';
import {
    Alert, Box, Button, Chip, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {panelSx} from "@/components/atoms/bulletin/bulletinShared";
import {ACCENT, errorText, fmtSize, saveBlob} from "./rcsaShared";

function Step({n, title, children}) {
    return (
        <Box sx={{...panelSx, p: 2.5}}>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5}}>
                <Box sx={{width: 28, height: 28, borderRadius: '50%', backgroundColor: ACCENT, color: '#fff', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</Box>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 18, fontWeight: 600}}>{title}</Typography>
            </Box>
            {children}
        </Box>
    );
}

export default function ExcelTab() {
    const {enqueueSnackbar} = useSnackbar();
    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [checked, setChecked] = useState(null);     // {ok, summary} uğurlu yoxlama
    const [errors, setErrors] = useState([]);
    const [done, setDone] = useState(null);

    const download = async (prefill) => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.RCSA.TEMPLATE, {params: prefill ? {prefill: 1} : {}, responseType: 'blob', timeout: 0});
            saveBlob(res.data, prefill ? 'RCSA-sablon-dolu.xlsx' : 'RCSA-sablon.xlsx');
        } catch (e) { enqueueSnackbar('Şablon yüklənmədi', {variant: 'error'}); }
    };

    const reset = () => { setFile(null); setChecked(null); setErrors([]); setDone(null); };

    const send = async (dryRun) => {
        setBusy(true); setErrors([]);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('dry_run', dryRun ? '1' : '0');
            const res = await service_api.post(NEXT_API_ENDPOINTS.RCSA.IMPORT, fd, {headers: {'Content-Type': 'multipart/form-data'}, timeout: 0});
            if (dryRun) { setChecked(res.data); } else { setDone(res.data.summary); setChecked(null); enqueueSnackbar('Məlumatlar daxil edildi', {variant: 'success'}); }
        } catch (e) {
            const list = e?.response?.data?.errors;
            setChecked(null);
            if (Array.isArray(list)) setErrors(list); else setErrors([{sheet: '', row: 0, message: errorText(e)}]);
        } finally { setBusy(false); }
    };

    const s = checked?.summary || done;
    return (
        <Box sx={{display: 'grid', gap: 2.5, maxWidth: 980}}>
            <Step n={1} title="Şablonu yükləyin">
                <Typography sx={{fontSize: 13.5, color: C.inkMuted, mb: 2}}>
                    Şablonda «Risklər», «Nəzarətlər» və «Risk-Nəzarət» vərəqləri var. Reyestr faylı da (<b>«Risklər reyestri»</b> və <b>«RCSA»</b> vərəqləri) birbaşa yüklənə bilər: «Risklər reyestri» risk cədvəlinə, «RCSA» nəzarətlərə düşür və risk-nəzarət əlaqələri avtomatik qurulur.
                </Typography>
                <Box sx={{display: 'flex', gap: 1.5, flexWrap: 'wrap'}}>
                    <Button variant="contained" startIcon={<FileDownloadOutlinedIcon/>} onClick={() => download(false)} sx={{textTransform: 'none', fontWeight: 600}}>Boş şablonu yüklə</Button>
                    <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon/>} onClick={() => download(true)} sx={{textTransform: 'none', fontWeight: 600}}>Mövcud məlumatla yüklə (redaktə üçün)</Button>
                </Box>
            </Step>

            <Step n={2} title="Doldurulmuş faylı yükləyin">
                <Typography sx={{fontSize: 13.5, color: C.inkMuted, mb: 2}}>
                    Fayl əvvəlcə yalnız <b>yoxlanılır</b> (heç nə yazılmır). Xəta varsa sətir nömrəsi ilə göstərilir; xəta yoxdursa təsdiqləyib daxil edirsiniz.
                    Bir sətirdə belə xəta olsa heç nə daxil edilmir.
                </Typography>
                <Box sx={{display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap'}}>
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
                        <TableContainer sx={{maxHeight: 320, border: `1px solid ${C.line}`, borderRadius: '10px'}}>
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
                        <Alert icon={<CheckCircleOutlineIcon/>} severity="success" sx={{mb: 1.5}}>
                            {done ? 'Məlumatlar uğurla daxil edildi.' : 'Fayl düzgündür. Aşağıdakı dəyişikliklər tətbiq olunacaq:'}
                        </Alert>
                        <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', sm: 'repeat(3, 1fr)'}, gap: 1.5}}>
                            {[['Risklər', `${s.risks.created} yeni · ${s.risks.updated} yenilənən`],
                                ['Nəzarətlər', `${s.controls.created} yeni · ${s.controls.updated} yenilənən`],
                                ['Risk-nəzarət əlaqələri', `${s.links.created} yeni · ${s.links.existing} mövcud`]].map(([t, v]) => (
                                <Box key={t} sx={{p: 1.5, borderRadius: '10px', border: `1px solid ${C.line}`, backgroundColor: C.surfaceRaised}}>
                                    <Typography sx={{fontSize: 11.5, fontWeight: 700, color: C.inkFaint, textTransform: 'uppercase'}}>{t}</Typography>
                                    <Typography sx={{fontSize: 15, fontWeight: 650}}>{v}</Typography>
                                </Box>
                            ))}
                        </Box>
                        {checked && (
                            <Box sx={{mt: 2, display: 'flex', gap: 1.5}}>
                                <Button variant="contained" color="success" onClick={() => send(false)} disabled={busy} sx={{textTransform: 'none', fontWeight: 600}}>
                                    {busy ? <CircularProgress size={20}/> : 'Təsdiqlə və daxil et'}
                                </Button>
                                <Button onClick={reset} disabled={busy} sx={{textTransform: 'none', color: C.inkMuted}}>Ləğv et</Button>
                            </Box>
                        )}
                        {done && <Button onClick={reset} sx={{mt: 2, textTransform: 'none'}}>Yeni fayl yüklə</Button>}
                    </Box>
                )}
            </Step>
        </Box>
    );
}
