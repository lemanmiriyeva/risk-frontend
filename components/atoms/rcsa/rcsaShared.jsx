"use client"
import React from 'react';
import {Box, LinearProgress, Typography} from '@mui/material';
import {C} from "@/components/theme/tokens";

export const ACCENT = '#1F6FEB';

export const LEVEL_META = {
    critical: {label: 'Kritik', color: '#C42F3D'},
    high: {label: 'Yüksək', color: '#E0701A'},
    medium: {label: 'Orta', color: '#B98900'},
    low: {label: 'Aşağı', color: '#5E9B2D'},
    very_low: {label: 'Çox aşağı', color: '#1F8A52'},
};

export const STATUS_META = {
    pending: {label: 'Qiymətləndirmə gözləyir', color: '#6B7280'},
    submitted: {label: 'Validasiya gözləyir', color: '#1F6FEB'},
    approved: {label: 'Təsdiqləndi', color: '#1F8A52'},
    challenged: {label: 'Etiraz edildi (Challenge)', color: '#C42F3D'},
    reassess: {label: 'Yenidən qiymətləndirilməlidir', color: '#E0701A'},
};

export const EFFECTIVENESS_META = {
    not_assessed: {label: 'Qiymətləndirilməyib', color: '#6B7280'},
    ineffective: {label: 'Effektiv deyil', color: '#C42F3D'},
    not_tested: {label: 'Test edilməyib', color: '#B98900'},
    partial: {label: 'Qismən effektiv', color: '#5E9B2D'},
    effective: {label: 'Effektiv', color: '#1F8A52'},
};

export const DESIGN_OPTIONS = [
    {value: 'not_assessed', label: 'Qiymətləndirilməyib'},
    {value: 'adequate', label: 'Adekvat'},
    {value: 'partially_adequate', label: 'Qismən adekvat'},
    {value: 'inadequate', label: 'Adekvat deyil'},
];
export const OPERATING_OPTIONS = [
    {value: 'not_tested', label: 'Test edilməyib'},
    {value: 'effective', label: 'Effektiv'},
    {value: 'partially_effective', label: 'Qismən effektiv'},
    {value: 'ineffective', label: 'Effektiv deyil'},
    {value: 'not_assessed', label: 'Qiymətləndirilməyib'},
];
export const TEST_METHODS = [
    {value: 'none', label: 'Test edilməyib'},
    {value: 'inspection', label: 'Sənəd yoxlaması (Inspection)'},
    {value: 'inquiry', label: 'Müsahibə (Inquiry)'},
    {value: 'observation', label: 'Müşahidə (Observation)'},
    {value: 'reperformance', label: 'Təkrar icra / Sınaq (Re-performance)'},
];
export const CONTROL_TYPES = [
    {value: 'preventive', label: 'Preventiv'}, {value: 'detective', label: 'Detektiv'}, {value: 'corrective', label: 'Korrektiv'},
    {value: 'combined', label: 'Kombinə edilmiş (Prev+Det+Korr)'},
];
export const AUTOMATIONS = [
    {value: 'automated', label: 'Avtomatlaşdırılmış'}, {value: 'semi_automated', label: 'Yarı-avtomatlaşdırılmış'}, {value: 'manual', label: 'Manual'},
];
export const FREQUENCIES = [
    {value: 'monthly', label: 'Aylıq'}, {value: 'quarterly', label: 'Rüblük'}, {value: 'yearly', label: 'İllik'},
];
export const CAMPAIGN_TYPES = [
    {value: 'quarterly', label: 'Rüblük özünüqiymətləndirmə'},
    {value: 'annual', label: 'Tam illik RCSA dövrü'},
    {value: 'adhoc', label: 'Növbədənkənar / hadisə-əsaslı'},
];

export function Pill({color = '#6B7280', children, sx}) {
    return (
        <Box component="span" sx={{
            display: 'inline-flex', alignItems: 'center', gap: 0.6, px: 1, py: '2px', borderRadius: 999, fontSize: 11.5,
            fontWeight: 650, whiteSpace: 'nowrap', color, backgroundColor: `${color}1A`, ...sx,
        }}>
            <Box component="span" sx={{width: 6, height: 6, borderRadius: '50%', backgroundColor: color}}/>
            {children}
        </Box>
    );
}

export const LevelPill = ({level, score}) => {
    const m = LEVEL_META[level];
    if (!m) return <Typography component="span" sx={{color: C.inkFaint}}>—</Typography>;
    return <Pill color={m.color}>{score != null ? `${score} · ` : ''}{m.label}</Pill>;
};
export const StatusPill = ({status}) => <Pill color={(STATUS_META[status] || STATUS_META.pending).color}>{(STATUS_META[status] || STATUS_META.pending).label}</Pill>;
export const EffectivenessPill = ({value}) => <Pill color={(EFFECTIVENESS_META[value] || EFFECTIVENESS_META.not_assessed).color}>{(EFFECTIVENESS_META[value] || EFFECTIVENESS_META.not_assessed).label}</Pill>;

export function MetricBar({label, value, color = ACCENT}) {
    return (
        <Box>
            <Box sx={{display: 'flex', justifyContent: 'space-between', mb: 0.4}}>
                <Typography sx={{fontSize: 12, color: C.inkMuted}}>{label}</Typography>
                <Typography sx={{fontSize: 12, fontWeight: 700, color: C.ink}}>{value}%</Typography>
            </Box>
            <LinearProgress variant="determinate" value={Math.min(100, value || 0)} aria-label={label}
                            sx={{height: 7, borderRadius: 4, backgroundColor: `${color}22`, '& .MuiLinearProgress-bar': {backgroundColor: color, borderRadius: 4}}}/>
        </Box>
    );
}

export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('az-AZ') : '—');
export const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const labelOf = (options, value) => options.find((o) => o.value === value)?.label || value || '—';
export const todayIso = () => new Date().toISOString().slice(0, 10);

/* Binar cavabı (Excel, sübut faylı) brauzerdə yükləməyə verir. */
export function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

/* Xəta cavabından oxunaqlı mətn: DRF {sahə: [mesaj]} və ya {detail}. */
export function errorText(err) {
    const d = err?.response?.data;
    if (!d) return err?.message || 'Xəta baş verdi';
    if (typeof d === 'string') return d;
    if (d.detail) return d.detail;
    return Object.values(d).flat().filter((x) => typeof x === 'string').join(' ') || 'Xəta baş verdi';
}
