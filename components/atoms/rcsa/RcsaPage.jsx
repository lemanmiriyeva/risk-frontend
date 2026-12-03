"use client"
import React, {useEffect, useState} from 'react';
import {Alert, Box, Skeleton, Tab, Tabs} from '@mui/material';
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {C} from "@/components/theme/tokens";
import CampaignsTab from "./CampaignsTab";
import ControlsTab from "./ControlsTab";
import ExcelTab from "./ExcelTab";
import {Pill, errorText} from "./rcsaShared";

/* RCSA - Risk və Nəzarətlərin Özünüqiymətləndirilməsi (Risk modulunun alt-bölməsi). */
export default function RcsaPage() {
    const [me, setMe] = useState(null);
    const [error, setError] = useState('');
    const [tab, setTab] = useState('campaigns');

    useEffect(() => {
        (async () => {
            try { setMe((await service_api.get(NEXT_API_ENDPOINTS.RCSA.ME)).data); } catch (e) { setError(errorText(e)); }
        })();
    }, []);

    return (
        <Box sx={{maxWidth: 1480, mx: 'auto', px: {xs: 2, sm: 3, md: 5}, py: {xs: 3, md: 4}}}>
            {error && <Alert severity="error">{error}</Alert>}
            {!me && !error && <Skeleton variant="rounded" height={260}/>}
            {me && (
                <>
                    <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mb: 2}}>
                        {me.is_validator && <Pill color="#1F6FEB">2-ci xətt · İnfotəh validatoru</Pill>}
                        {me.owns_controls && <Pill color="#1F8A52">1-ci xətt · nəzarət sahibi</Pill>}
                        {!me.is_validator && me.can_view_all && <Pill color="#6B7280">Yalnız oxumaq (nəzarət)</Pill>}
                        {me.can_manage_catalog && !me.is_validator && <Pill color="#6B7280">Kataloq inzibatçısı</Pill>}
                    </Box>
                    <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{mb: 3, borderBottom: `1px solid ${C.line}`}} variant="scrollable" scrollButtons="auto">
                        <Tab value="campaigns" label="Kampaniyalar" sx={{textTransform: 'none', fontWeight: 600}}/>
                        {(me.can_view_all || me.owns_controls) && <Tab value="controls" label="Nəzarət kataloqu" sx={{textTransform: 'none', fontWeight: 600}}/>}
                        {me.can_manage_catalog && <Tab value="excel" label="Excel şablon / yükləmə" sx={{textTransform: 'none', fontWeight: 600}}/>}
                    </Tabs>
                    {tab === 'campaigns' && <CampaignsTab me={me}/>}
                    {tab === 'controls' && <ControlsTab me={me}/>}
                    {tab === 'excel' && me.can_manage_catalog && <ExcelTab/>}
                </>
            )}
        </Box>
    );
}
