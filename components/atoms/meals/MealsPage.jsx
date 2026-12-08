"use client"
import React, {useCallback, useEffect, useState} from 'react';
import {Alert, Box, Button, IconButton, Skeleton, Tab, Tabs, Tooltip, Typography} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import EnergySavingsLeafOutlinedIcon from '@mui/icons-material/EnergySavingsLeafOutlined';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import {useSnackbar} from "notistack";
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C, SERIF_STACK} from "@/components/theme/tokens";
import {panelSx} from "@/components/atoms/bulletin/bulletinShared";
import AdminPanel from "./AdminPanel";
import DayCard, {ChoiceButtons} from "./DayCard";
import {ACCENT, OK_COLOR, addDays, dayMonth, errorText, fullDate, remaining, weekdayName} from "./mealsShared";

function Banner({pending, now, onChoose, busy}) {
    if (!pending) {
        return (
            <Box sx={{...panelSx, p: 2, display: 'flex', alignItems: 'center', gap: 1.5, borderColor: `${OK_COLOR}55`, backgroundColor: `${OK_COLOR}0D`}}>
                <TaskAltIcon sx={{color: OK_COLOR}}/>
                <Typography sx={{fontSize: 14.5, fontWeight: 600}}>Növbəti menyular üçün bütün cavablarınız verilib. Təşəkkür edirik!</Typography>
            </Box>
        );
    }
    const left = remaining(pending.deadline, now);
    return (
        <Box sx={{
            ...panelSx, p: 2.25, borderColor: `${ACCENT}66`, background: `linear-gradient(135deg, ${ACCENT}14, #fff 60%)`,
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2,
        }}>
            <Box sx={{flex: '1 1 280px', minWidth: 0}}>
                <Typography sx={{fontFamily: SERIF_STACK, fontSize: 19, fontWeight: 600, lineHeight: 1.3}}>
                    {weekdayName(pending.date)}, {dayMonth(pending.date)} menyusu üçün hələ cavab verməmisiniz
                </Typography>
                <Typography sx={{fontSize: 13, color: C.inkMuted, mt: 0.5, display: 'flex', alignItems: 'center', gap: 0.5}}>
                    <AccessTimeIcon sx={{fontSize: 16}}/> Qalan vaxt: <b>{left || 'bir neçə saniyə'}</b>
                </Typography>
            </Box>
            <Box sx={{flex: '0 1 340px', width: '100%'}}>
                <ChoiceButtons day={{my_response: null}} busy={busy} onChoose={onChoose} size="small"/>
            </Box>
        </Box>
    );
}

export default function MealsPage() {
    const {enqueueSnackbar} = useSnackbar();
    const [week, setWeek] = useState(null);
    const [start, setStart] = useState(null);
    const [error, setError] = useState('');
    const [tab, setTab] = useState('menu');
    const [now, setNow] = useState(() => Date.now());
    const [bannerBusy, setBannerBusy] = useState(false);

    const load = useCallback(async (s) => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.MEALS.WEEK, {params: s ? {start: s} : {}});
            setWeek(res.data);
            setStart(res.data.start);
            setError('');
        } catch (e) { setError(errorText(e)); }
    }, []);
    useEffect(() => { load(null); }, [load]);

    // Geri sayım hər 30 saniyədə yenilənir
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);

    const patchDay = (dayId, data) => setWeek((w) => w && ({
        ...w,
        days: w.days.map((d) => (d.id === dayId ? {...d, my_response: data.my_response, counts: {eat: data.eat, skip: data.skip, no_answer: data.no_answer, total: data.total}} : d)),
    }));

    const onResponded = (dayId, data) => { patchDay(dayId, data); load(start); };

    const answerBanner = async (value) => {
        if (!week?.next_pending) return;
        setBannerBusy(true);
        try {
            await service_api.put(NEXT_API_ENDPOINTS.MEALS.DAY_RESPONSE(week.next_pending.id), {will_eat: value});
            enqueueSnackbar(value ? 'Cavabınız qeyd olundu: yeyəcəksiniz' : 'Cavabınız qeyd olundu: yeməyəcəksiniz', {variant: 'success', autoHideDuration: 2200});
            await load(start);
        } catch (e) { enqueueSnackbar(errorText(e), {variant: 'error'}); await load(start); } finally { setBannerBusy(false); }
    };

    if (error) return <Box sx={{maxWidth: 1480, mx: 'auto', px: 5, py: 4}}><Alert severity="error">{error}</Alert></Box>;
    if (!week) return <Box sx={{maxWidth: 1480, mx: 'auto', px: {xs: 2, md: 5}, py: 4}}><Skeleton variant="rounded" height={300}/></Box>;

    const isThisWeek = week.days.some((d) => d.is_today);
    const sv = week.savings;
    return (
        <Box sx={{maxWidth: 1480, mx: 'auto', px: {xs: 2, sm: 3, md: 5}, py: {xs: 3, md: 4}}}>
            {week.is_admin && (
                <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{mb: 3, borderBottom: `1px solid ${C.line}`}}>
                    <Tab value="menu" label="Menyu" sx={{textTransform: 'none', fontWeight: 600}}/>
                    <Tab value="admin" label="İdarəetmə (menyu admini)" sx={{textTransform: 'none', fontWeight: 600}}/>
                </Tabs>
            )}

            {tab === 'admin' && week.is_admin ? (
                <AdminPanel week={week} reload={() => load(start)} onWeek={load}/>
            ) : (
                <>
                    <Banner pending={week.next_pending} now={now} onChoose={answerBanner} busy={bannerBusy}/>

                    <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: '1fr auto'}, gap: 2, my: 2.5, alignItems: 'center'}}>
                        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                            <Tooltip title="Əvvəlki həftə" arrow><IconButton aria-label="Əvvəlki həftə" onClick={() => load(addDays(start, -7))}><ChevronLeftIcon/></IconButton></Tooltip>
                            <Typography sx={{fontFamily: SERIF_STACK, fontSize: 20, fontWeight: 600, minWidth: 220, textAlign: 'center'}}>
                                {dayMonth(week.start)} – {fullDate(week.end)}
                            </Typography>
                            <Tooltip title="Növbəti həftə" arrow><IconButton aria-label="Növbəti həftə" onClick={() => load(addDays(start, 7))}><ChevronRightIcon/></IconButton></Tooltip>
                            {!isThisWeek && <Button startIcon={<TodayOutlinedIcon/>} onClick={() => load(null)} sx={{textTransform: 'none', fontWeight: 600}}>Bu həftə</Button>}
                        </Box>
                        <Box sx={{display: 'flex', alignItems: 'center', gap: 1, color: C.inkMuted, fontSize: 12.5}}>
                            <EnergySavingsLeafOutlinedIcon sx={{color: OK_COLOR}}/>
                            {sv.org_skipped > 0 || sv.my_skipped > 0
                                ? <span>Bu ay siz <b>{sv.my_skipped}</b> porsiyadan imtina etdiniz; birlikdə <b>{sv.org_skipped}</b> porsiya israfın qarşısı alındı.</span>
                                : <span>Yeməyəcəyiniz günü əvvəlcədən bildirin, israfın qarşısını alaq.</span>}
                        </Box>
                    </Box>

                    <Typography sx={{fontSize: 12.5, color: C.inkFaint, mb: 2}}>
                        Cavab hər menyudan <b>1 gün əvvəl saat {String(week.cutoff_hour).padStart(2, '0')}:00-a</b> qədər verilir və sonra dəyişdirilə bilmir.
                    </Typography>

                    <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)'}, gap: 2.5}}>
                        {week.days.map((d) => (
                            <DayCard key={d.date} day={d} now={now} onResponded={onResponded} onReload={() => load(start)}/>
                        ))}
                    </Box>
                </>
            )}
        </Box>
    );
}
