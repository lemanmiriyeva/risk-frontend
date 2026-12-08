"use client"
import React, {useCallback, useEffect, useState} from 'react';
import {Alert, Box, Button, CircularProgress, IconButton, TextField, Tooltip, Typography} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SendIcon from '@mui/icons-material/Send';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C} from "@/components/theme/tokens";
import {errorText} from "./mealsShared";

const fmt = (iso) => new Date(iso).toLocaleString('az-AZ', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});

/* Günün menyusuna şərhlər: oxumaq hamıya açıqdır, yazmaq YALNIZ struktur bölmə rəhbərlərinə. */
export default function CommentsBox({dayId, onCountChange}) {
    const {enqueueSnackbar} = useSnackbar();
    const [state, setState] = useState(null);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.MEALS.DAY_COMMENTS(dayId));
            setState(res.data);
            onCountChange?.(res.data.comments.length);
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); setState({can_comment: false, comments: []}); }
    }, [dayId, enqueueSnackbar, onCountChange]);
    useEffect(() => { load(); }, [load]);

    const send = async () => {
        setBusy(true);
        try {
            await service_api.post(NEXT_API_ENDPOINTS.MEALS.DAY_COMMENTS(dayId), {body: text});
            setText('');
            await load();
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); } finally { setBusy(false); }
    };

    const remove = async (id) => {
        try { await service_api.delete(NEXT_API_ENDPOINTS.MEALS.COMMENT(id)); await load(); } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); }
    };

    if (!state) return <Box sx={{py: 2, textAlign: 'center'}}><CircularProgress size={22}/></Box>;
    return (
        <Box sx={{pt: 1.5}}>
            {state.comments.length === 0 && <Typography sx={{fontSize: 13, color: C.inkFaint, mb: 1}}>Hələ şərh yoxdur.</Typography>}
            {state.comments.map((c) => (
                <Box key={c.id} sx={{display: 'flex', gap: 1, py: 1, borderTop: `1px solid ${C.line}`}}>
                    <Box sx={{flex: 1, minWidth: 0}}>
                        <Typography sx={{fontSize: 12.5, fontWeight: 700}}>
                            {c.author?.full_name || 'Silinmiş istifadəçi'}
                            <Box component="span" sx={{fontWeight: 400, color: C.inkFaint, ml: 1}}>{fmt(c.created_at)}</Box>
                        </Typography>
                        <Typography sx={{fontSize: 13.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}>{c.body}</Typography>
                    </Box>
                    {c.can_delete && (
                        <Tooltip title="Sil" arrow><IconButton size="small" aria-label="Şərhi sil" onClick={() => remove(c.id)}><DeleteOutlineIcon fontSize="small"/></IconButton></Tooltip>
                    )}
                </Box>
            ))}
            {state.can_comment ? (
                <Box sx={{display: 'flex', gap: 1, alignItems: 'flex-end', mt: 1}}>
                    <TextField fullWidth multiline minRows={2} maxRows={5} size="small" label="Şərhiniz" value={text} disabled={busy}
                               inputProps={{maxLength: 1000}} onChange={(e) => setText(e.target.value)}/>
                    <Button variant="contained" onClick={send} disabled={busy || !text.trim()} aria-label="Şərhi göndər" sx={{minWidth: 44, height: 40}}><SendIcon fontSize="small"/></Button>
                </Box>
            ) : (
                <Alert severity="info" icon={false} sx={{mt: 1, py: 0, fontSize: 12.5}}>Menyuya şərhi yalnız struktur bölmə rəhbərləri yaza bilər.</Alert>
            )}
        </Box>
    );
}
