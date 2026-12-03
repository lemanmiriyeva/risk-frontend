"use client"
import {useEffect, useState} from 'react';
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";

/*
 * Risk modulunun funksiya bayraqları (backend settings.RISK_SHOW_INTERNATIONAL_FRAMEWORK).
 * Yüklənənə qədər və xəta olarsa sahə GİZLİ sayılır (təhlükəsiz defolt).
 */
const HIDDEN = {show_international_framework: false};
let cached = null;
let pending = null;

export function useRiskConfig() {
    const [config, setConfig] = useState(cached || HIDDEN);
    useEffect(() => {
        if (cached) return undefined;
        let alive = true;
        pending = pending || service_api.get(NEXT_API_ENDPOINTS.RISK.CONFIG).then((r) => (cached = r.data)).catch(() => HIDDEN).finally(() => { pending = null; });
        pending.then((cfg) => { if (alive) setConfig(cfg); });
        return () => { alive = false; };
    }, []);
    return config;
}
