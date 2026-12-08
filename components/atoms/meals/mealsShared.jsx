"use client"
import React from 'react';
import {Box} from '@mui/material';
import SoupKitchenOutlinedIcon from '@mui/icons-material/SoupKitchenOutlined';
import DinnerDiningOutlinedIcon from '@mui/icons-material/DinnerDiningOutlined';
import RiceBowlOutlinedIcon from '@mui/icons-material/RiceBowlOutlined';
import GrassOutlinedIcon from '@mui/icons-material/GrassOutlined';
import BakeryDiningOutlinedIcon from '@mui/icons-material/BakeryDiningOutlined';
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined';
import LocalCafeOutlinedIcon from '@mui/icons-material/LocalCafeOutlined';

export const ACCENT = '#D1481F';
export const OK_COLOR = '#1F8A52';
export const SKIP_COLOR = '#6B7280';

/* Menyudakı kateqoriyaların sırası, adı və ikonu (backend MenuItem.CATEGORY_CHOICES ilə eyni açarlar). */
export const CATEGORIES = [
    {value: 'soup', label: 'Şorba', Icon: SoupKitchenOutlinedIcon},
    {value: 'main', label: 'Əsas yemək', Icon: DinnerDiningOutlinedIcon},
    {value: 'side', label: 'Qarnir', Icon: RiceBowlOutlinedIcon},
    {value: 'salad', label: 'Salat', Icon: GrassOutlinedIcon},
    {value: 'bread', label: 'Çörək / unlu', Icon: BakeryDiningOutlinedIcon},
    {value: 'dessert', label: 'Desert', Icon: CakeOutlinedIcon},
    {value: 'drink', label: 'İçki', Icon: LocalCafeOutlinedIcon},
];
export const CATEGORY_BY_VALUE = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

const WEEKDAYS = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

/* 'YYYY-MM-DD' -> yerli tarix (UTC sürüşməsi olmadan). */
export const parseIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const toIso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const addDays = (iso, n) => { const d = parseIso(iso); d.setDate(d.getDate() + n); return toIso(d); };
export const weekdayName = (iso) => WEEKDAYS[parseIso(iso).getDay()];
export const dayMonth = (iso) => { const d = parseIso(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const fullDate = (iso) => { const d = parseIso(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

/* Son cavab vaxtına qalan müddət: "3 saat 12 dəq", "45 dəq", "bitib". */
export function remaining(deadlineIso, now = Date.now()) {
    const ms = new Date(deadlineIso).getTime() - now;
    if (ms <= 0) return null;
    const totalMin = Math.floor(ms / 60000);
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) return `${days} gün ${hours} saat`;
    if (hours > 0) return `${hours} saat ${mins} dəq`;
    return `${Math.max(1, mins)} dəq`;
}

export function errorText(err) {
    const d = err?.response?.data;
    if (!d) return err?.message || 'Xəta baş verdi';
    if (typeof d === 'string') return d;
    if (d.detail) return d.detail;
    return Object.values(d).flat(2).filter((x) => typeof x === 'string').join(' ') || 'Xəta baş verdi';
}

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

export function Pill({color = SKIP_COLOR, children, sx}) {
    return (
        <Box component="span" sx={{
            display: 'inline-flex', alignItems: 'center', gap: 0.6, px: 1, py: '2px', borderRadius: 999, fontSize: 11.5,
            fontWeight: 650, whiteSpace: 'nowrap', color, backgroundColor: `${color}1A`, ...sx,
        }}>
            {children}
        </Box>
    );
}

/* Yeyəcək / yeməyəcək / cavab verməyib - yığılmış nisbət zolağı. */
export function CountsBar({counts}) {
    const total = counts.total || 1;
    const seg = (n, color) => ({width: `${(n * 100) / total}%`, backgroundColor: color});
    return (
        <Box>
            <Box role="img" aria-label={`${counts.eat} nəfər yeyəcək, ${counts.skip} nəfər yeməyəcək, ${counts.no_answer} nəfər cavab verməyib`}
                 sx={{display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: '#E5E9F0'}}>
                <Box sx={{...seg(counts.eat, OK_COLOR), transition: 'width .4s ease'}}/>
                <Box sx={{...seg(counts.skip, '#9AA3B2'), transition: 'width .4s ease'}}/>
            </Box>
            <Box sx={{display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 0.75, fontSize: 12, color: '#5B6678'}}>
                <span><b style={{color: OK_COLOR}}>{counts.eat}</b> yeyəcək</span>
                <span><b>{counts.skip}</b> yeməyəcək</span>
                <span><b>{counts.no_answer}</b> cavab yoxdur</span>
            </Box>
        </Box>
    );
}
