"use client"
import React, {useState} from 'react';
import {Box, Button, Collapse, Typography} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import GrassOutlinedIcon from '@mui/icons-material/GrassOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {panelSx} from "@/components/atoms/bulletin/bulletinShared";
import CommentsBox from "./CommentsBox";
import {ACCENT, CATEGORIES, CountsBar, OK_COLOR, Pill, SKIP_COLOR, dayMonth, errorText, remaining, weekdayName} from "./mealsShared";

function MyAnswer({value}) {
    if (value === true) return <Pill color={OK_COLOR}><CheckRoundedIcon sx={{fontSize: 14}}/> Yeyəcəyəm</Pill>;
    if (value === false) return <Pill color={SKIP_COLOR}><CloseRoundedIcon sx={{fontSize: 14}}/> Yeməyəcəyəm</Pill>;
    return <Pill color="#B98900">Cavab verilməyib</Pill>;
}

export function ChoiceButtons({day, busy, onChoose, size = 'large'}) {
    const sx = (selected, color) => ({
        flex: 1, textTransform: 'none', fontWeight: 700, borderRadius: '12px', py: size === 'large' ? 1.1 : 0.7,
        borderWidth: 2, borderStyle: 'solid', borderColor: selected ? color : '#D5DBE6',
        color: selected ? '#fff' : '#3A4558', backgroundColor: selected ? color : '#fff',
        '&:hover': {backgroundColor: selected ? color : `${color}14`, borderColor: color},
        '&.Mui-disabled': {opacity: 0.6},
    });
    return (
        <Box role="group" aria-label="Cavabınız" sx={{display: 'flex', gap: 1}}>
            <Button disabled={busy} aria-pressed={day.my_response === true} onClick={() => onChoose(true)} sx={sx(day.my_response === true, OK_COLOR)}
                    startIcon={<CheckRoundedIcon/>}>Yeyəcəyəm</Button>
            <Button disabled={busy} aria-pressed={day.my_response === false} onClick={() => onChoose(false)} sx={sx(day.my_response === false, SKIP_COLOR)}
                    startIcon={<CloseRoundedIcon/>}>Yeməyəcəyəm</Button>
        </Box>
    );
}

export default function DayCard({day, now, onResponded, onReload}) {
    const {enqueueSnackbar} = useSnackbar();
    const [busy, setBusy] = useState(false);
    const [open, setOpen] = useState(false);
    const [commentCount, setCommentCount] = useState(day.comment_count || 0);

    const choose = async (value) => {
        if (value === day.my_response) return;
        setBusy(true);
        try {
            const res = await service_api.put(NEXT_API_ENDPOINTS.MEALS.DAY_RESPONSE(day.id), {will_eat: value});
            onResponded(day.id, res.data);
            enqueueSnackbar(value ? 'Cavabınız qeyd olundu: yeyəcəksiniz' : 'Cavabınız qeyd olundu: yeməyəcəksiniz', {variant: 'success', autoHideDuration: 2200});
        } catch (e) {
            enqueueSnackbar(errorText(e), {variant: 'error'});
            onReload();
        } finally { setBusy(false); }
    };

    const border = day.is_today ? ACCENT : C.line;
    const header = (
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, px: 2, pt: 1.75, pb: 1.25}}>
            <Box sx={{
                width: 48, height: 52, borderRadius: '12px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                color: day.is_today ? '#fff' : '#26334A', backgroundColor: day.is_today ? ACCENT : '#EEF2F8',
            }}>
                <Typography sx={{fontSize: 18, fontWeight: 800, lineHeight: 1}}>{day.date.slice(8)}</Typography>
                <Typography sx={{fontSize: 10, fontWeight: 700, textTransform: 'uppercase', opacity: 0.85}}>{dayMonth(day.date).split(' ')[1].slice(0, 3)}</Typography>
            </Box>
            <Box sx={{flex: 1, minWidth: 0}}>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 17, fontWeight: 600, lineHeight: 1.2}}>{weekdayName(day.date)}</Typography>
                {day.is_today && <Typography sx={{fontSize: 11.5, fontWeight: 700, color: ACCENT}}>BU GÜN</Typography>}
            </Box>
            {day.has_menu && <MyAnswer value={day.my_response}/>}
        </Box>
    );

    if (!day.has_menu) {
        return (
            <Box sx={{...panelSx, borderColor: border, opacity: 0.8}}>
                {header}
                <Typography sx={{px: 2, pb: 2.25, fontSize: 13.5, color: C.inkFaint}}>Menyu hələ əlavə olunmayıb.</Typography>
            </Box>
        );
    }

    const kcal = day.items.reduce((s, i) => s + (i.calories || 0), 0);
    const left = day.can_respond ? remaining(day.deadline, now) : null;
    return (
        <Box sx={{...panelSx, borderColor: border, boxShadow: day.is_today ? '0 8px 26px rgba(209,72,31,0.14)' : undefined, display: 'flex', flexDirection: 'column'}}>
            {header}
            <Box sx={{px: 2, pb: 1.5, flex: 1}}>
                {day.note && <Typography sx={{fontSize: 12.5, fontStyle: 'italic', color: ACCENT, mb: 1}}>{day.note}</Typography>}
                {CATEGORIES.map(({value, label, Icon}) => {
                    const items = day.items.filter((i) => i.category === value);
                    if (!items.length) return null;
                    return (
                        <Box key={value} sx={{display: 'flex', gap: 1.25, py: 0.75}}>
                            <Icon sx={{fontSize: 20, color: ACCENT, mt: '1px', flexShrink: 0}} titleAccess={label}/>
                            <Box sx={{minWidth: 0}}>
                                {items.map((i) => (
                                    <Typography key={i.id} sx={{fontSize: 14, lineHeight: 1.4, fontWeight: 550}}>
                                        {i.name}
                                        {i.is_vegetarian && <GrassOutlinedIcon titleAccess="Vegetarian" sx={{fontSize: 15, color: OK_COLOR, ml: 0.5, verticalAlign: 'text-bottom'}}/>}
                                        {(i.calories || i.allergens) && (
                                            <Box component="span" sx={{fontSize: 11.5, fontWeight: 400, color: C.inkFaint, ml: 0.75}}>
                                                {[i.calories ? `${i.calories} kkal` : null, i.allergens ? `allergen: ${i.allergens}` : null].filter(Boolean).join(' · ')}
                                            </Box>
                                        )}
                                    </Typography>
                                ))}
                            </Box>
                        </Box>
                    );
                })}
                {kcal > 0 && <Typography sx={{fontSize: 12, color: C.inkFaint, mt: 0.5}}>Cəmi təxminən {kcal} kkal</Typography>}
            </Box>

            <Box sx={{px: 2, pb: 1.5}}>
                {day.can_respond ? (
                    <>
                        <ChoiceButtons day={day} busy={busy} onChoose={choose}/>
                        <Typography sx={{fontSize: 12, color: C.inkFaint, mt: 0.75}}>Cavab üçün qalan vaxt: <b>{left || 'bir neçə saniyə'}</b></Typography>
                    </>
                ) : (
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 12.5, color: C.inkMuted}}>
                        <LockOutlinedIcon sx={{fontSize: 16}}/> {day.is_past ? 'Bu gün keçib' : 'Cavab vaxtı bitib, cavab artıq dəyişdirilə bilməz'}
                    </Box>
                )}
                <Box sx={{mt: 1.5}}><CountsBar counts={day.counts}/></Box>
            </Box>

            <Box sx={{borderTop: `1px solid ${C.line}`}}>
                <Button fullWidth onClick={() => setOpen(!open)} aria-expanded={open} startIcon={<ChatBubbleOutlineIcon fontSize="small"/>}
                        endIcon={<ExpandMoreIcon sx={{transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s'}}/>}
                        sx={{justifyContent: 'flex-start', textTransform: 'none', color: C.inkMuted, px: 2, py: 1, borderRadius: 0}}>
                    Şərhlər ({commentCount})
                </Button>
                <Collapse in={open} unmountOnExit><Box sx={{px: 2, pb: 1.5}}><CommentsBox dayId={day.id} onCountChange={setCommentCount}/></Box></Collapse>
            </Box>
        </Box>
    );
}
