"use client"
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
    Autocomplete, Avatar, Box, Chip, Dialog, IconButton, Skeleton, TextField, Typography,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import SearchIcon from '@mui/icons-material/Search';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import {service_api} from "@/app/service";
import {NEXT_API_ENDPOINTS} from "@/app/urls";
import {handleError} from "@/app/utils";
import {useSnackbar} from "notistack";
import {BRAND, C, FLAG, TRICOLOR, starPattern} from "@/components/theme/tokens";
import {EmptyState, fieldSx, initials, pageWrapSx, panelSx} from "@/components/atoms/bulletin/bulletinShared";

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

function birthdayText(iso) {
    if (!iso) return null;
    const [, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]}`;   // yaş/il göstərilmir
}

/** Axtarış üçün normallaşdırma: kiçik hərf, azərbaycan hərfləri və diakritiklər sadələşdirilir. */
function norm(s) {
    return (s || '').toString().toLowerCase()
        .replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u')
        .replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/i̇/g, 'i');
}

function PersonAvatar({user, size}) {
    return (
        <Avatar src={user.image || undefined} alt={user.name}
                sx={{width: size, height: size, fontSize: size / 2.6, fontWeight: 700,
                    color: BRAND.navy900, backgroundColor: '#E6ECF6'}}>
            {initials(user.name)}
        </Avatar>
    );
}

function InfoRow({icon: Icon, label, children}) {
    return (
        <Box sx={{display: 'flex', gap: 1.5, alignItems: 'flex-start', py: 1}}>
            <Icon sx={{fontSize: 19, color: C.inkFaint, mt: '2px'}}/>
            <Box sx={{minWidth: 0}}>
                <Typography sx={{fontSize: 11.5, color: C.inkFaint, lineHeight: 1.2}}>{label}</Typography>
                <Typography sx={{fontSize: 14, color: C.ink, wordBreak: 'break-word'}}>{children}</Typography>
            </Box>
        </Box>
    );
}

function ProfileCard({user, department}) {
    if (!user) {
        return (
            <Box sx={{...panelSx, p: 3, textAlign: 'center'}}>
                <Typography sx={{fontSize: 14, color: C.inkMuted}}>Məlumatına baxmaq üçün əməkdaşın adına klikləyin.</Typography>
            </Box>
        );
    }
    const bday = birthdayText(user.birth_date);
    return (
        <Box sx={{...panelSx, overflow: 'hidden'}}>
            <Box sx={{height: 64, background: `linear-gradient(100deg, ${BRAND.navy950}, ${BRAND.navy700})`}}/>
            <Box sx={{px: 3, pb: 3, mt: '-40px'}}>
                <Box sx={{border: '4px solid #fff', borderRadius: '50%', width: 104, height: 104, backgroundColor: '#fff', overflow: 'hidden'}}>
                    <PersonAvatar user={user} size={96}/>
                </Box>
                <Typography sx={{fontSize: 19, fontWeight: 700, color: BRAND.navy900, mt: 1.5, lineHeight: 1.25}}>{user.name}</Typography>
                {user.position && <Typography sx={{fontSize: 14, color: C.inkMuted, mt: 0.25}}>{user.position}</Typography>}
                <Box sx={{mt: 1.5, borderTop: `1px solid ${C.line}`}}>
                    {department && <InfoRow icon={ApartmentOutlinedIcon} label="Şöbə">{department.title}</InfoRow>}
                    <InfoRow icon={MailOutlineIcon} label="Korporativ e-poçt">
                        <Box component="a" href={`mailto:${user.email}`} sx={{color: BRAND.navy600, textDecoration: 'none'}}>{user.email}</Box>
                    </InfoRow>
                    <InfoRow icon={LocalPhoneOutlinedIcon} label="İş nömrəsi (daxili)">{user.work_phone || '—'}</InfoRow>
                    <InfoRow icon={CakeOutlinedIcon} label="Doğum günü">{bday || '—'}</InfoRow>
                </Box>
            </Box>
        </Box>
    );
}

function pathTo(departments, depId) {
    const map = Object.fromEntries(departments.map((d) => [d.id, d]));
    const out = [];
    let cur = map[depId];
    while (cur) { out.unshift(cur); cur = cur.parent ? map[cur.parent] : null; }
    return out;
}

const LEVEL_COLORS = ['#0B2A5B', '#0A6CC2', '#1F7A4D', '#6B4FB5', '#C99A1E'];
const ROOT = 0;                       // «qurum» (kök) düyünü

/** Sol ağacdakı bir sətir: şöbə adı, say və açma oxu. */
function TreeRow({dept, level, tree, open, toggle, selected, select, mineId}) {
    const subs = tree.children[dept.id] || [];
    const isOpen = open.has(dept.id);
    const color = LEVEL_COLORS[level % LEVEL_COLORS.length];
    const active = selected === dept.id;
    return (
        <Box component="li" sx={{listStyle: 'none'}}>
            <Box role="treeitem" aria-selected={active} aria-expanded={subs.length ? isOpen : undefined} tabIndex={0}
                 onClick={() => { select(dept.id); if (subs.length && !isOpen) toggle(dept.id); }}
                 onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(dept.id); } }}
                 sx={{display: 'flex', alignItems: 'center', gap: 0.75, pl: `${6 + level * 16}px`, pr: 1, py: '7px', mb: '2px', borderRadius: '10px', cursor: 'pointer',
                     backgroundColor: active ? `${color}14` : 'transparent', boxShadow: active ? `inset 3px 0 0 ${color}` : 'none',
                     transition: 'background-color .15s', '&:hover': {backgroundColor: active ? `${color}1F` : '#F1F5FA'}}}>
                <IconButton size="small" aria-label={isOpen ? 'Bağla' : 'Aç'} disabled={!subs.length}
                            onClick={(e) => { e.stopPropagation(); toggle(dept.id); }}
                            sx={{p: '2px', visibility: subs.length ? 'visible' : 'hidden'}}>
                    <ChevronRightIcon sx={{fontSize: 18, color: C.inkMuted, transition: 'transform .2s', transform: isOpen ? 'rotate(90deg)' : 'none'}}/>
                </IconButton>
                <Box sx={{width: 8, height: 8, borderRadius: '50%', backgroundColor: color, flexShrink: 0}}/>
                <Typography sx={{flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: active ? 700 : 550, color: BRAND.navy900, lineHeight: 1.3}}>
                    {dept.title}
                    {dept.id === mineId && <Box component="span" sx={{ml: 0.75, fontSize: 9.5, fontWeight: 800, color: '#fff', backgroundColor: BRAND.crest, borderRadius: '6px', px: '5px', py: '1px', verticalAlign: 'middle'}}>SİZ</Box>}
                </Typography>
                <Typography sx={{fontSize: 11.5, fontWeight: 700, color: active ? color : C.inkFaint}}>{tree.counts[dept.id] ?? 0}</Typography>
            </Box>
            {isOpen && subs.length > 0 && (
                <Box component="ul" role="group" sx={{m: 0, p: 0}}>
                    {subs.map((c) => <TreeRow key={c.id} dept={c} level={level + 1} tree={tree} open={open} toggle={toggle} selected={selected} select={select} mineId={mineId}/>)}
                </Box>
            )}
        </Box>
    );
}

/** Əməkdaş kartı (sağ panel). */
function PersonCard({user, isMe, isManager, onOpen}) {
    return (
        <Box role="button" tabIndex={0} onClick={() => onOpen(user)} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(user); }}
             sx={{display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: '14px', cursor: 'pointer', backgroundColor: C.surface,
                 border: `1px solid ${isManager ? BRAND.crest : C.line}`, position: 'relative', minWidth: 0,
                 transition: 'transform .15s, box-shadow .15s, border-color .15s',
                 '&:hover': {transform: 'translateY(-2px)', boxShadow: '0 10px 22px rgba(6,18,38,0.10)', borderColor: BRAND.navy600}}}>
            <Box sx={{display: 'inline-flex', p: '2px', borderRadius: '50%', border: `2px solid ${isMe ? BRAND.crest : isManager ? BRAND.crest : 'transparent'}`, flexShrink: 0}}>
                <PersonAvatar user={user} size={48}/>
            </Box>
            <Box sx={{minWidth: 0}}>
                <Typography sx={{fontSize: 14, fontWeight: 700, color: BRAND.navy900, lineHeight: 1.25}}>{user.name}</Typography>
                <Typography sx={{fontSize: 12.5, color: C.inkMuted, lineHeight: 1.3}}>{user.position || '—'}</Typography>
                {user.work_phone && <Typography sx={{fontSize: 11.5, color: C.inkFaint, mt: '2px'}}>☎ {user.work_phone}</Typography>}
            </Box>
            {(isManager || isMe) && (
                <Box sx={{position: 'absolute', top: 8, right: 8, display: 'flex', gap: 0.5}}>
                    {isManager && <Box sx={{fontSize: 9.5, fontWeight: 800, color: BRAND.crest, backgroundColor: BRAND.crestSoft, borderRadius: '6px', px: '6px', py: '1px'}}>RƏHBƏR</Box>}
                    {isMe && <Box sx={{fontSize: 9.5, fontWeight: 800, color: '#fff', backgroundColor: BRAND.crest, borderRadius: '6px', px: '6px', py: '1px'}}>SİZ</Box>}
                </Box>
            )}
        </Box>
    );
}

export default function StructurePage() {
    const {enqueueSnackbar} = useSnackbar();
    const [data, setData] = useState(null);
    const [orgId, setOrgId] = useState('');
    const [open, setOpen] = useState(() => new Set([ROOT]));
    const [selected, setSelected] = useState(ROOT);
    const [profileId, setProfileId] = useState(null);
    const [inputValue, setInputValue] = useState('');

    const load = useCallback(async (organization) => {
        try {
            const res = await service_api.get(NEXT_API_ENDPOINTS.STRUCTURE.LIST + (organization ? `?organization=${organization}` : ''));
            const d = res.data;
            setData(d);
            setOrgId(d.organization?.id || '');
            // Standart: giriş edənin şöbəsi seçilir, ona gedən yol açılır
            const mine = d.users.find((u) => u.id === d.me.user_id);
            const depId = mine?.department ?? d.me.department_id;
            if (depId) {
                setOpen(new Set([ROOT, ...pathTo(d.departments, depId).map((x) => x.id)]));
                setSelected(depId);
            } else {
                setOpen(new Set([ROOT]));
                setSelected(ROOT);
            }
        } catch (e) {
            enqueueSnackbar(handleError(e), {variant: 'error'});
            setData({departments: [], users: [], organizations: [], me: {}});
        }
    }, [enqueueSnackbar]);

    useEffect(() => { load(); }, [load]);

    const deptById = useMemo(() => Object.fromEntries((data?.departments || []).map((d) => [d.id, d])), [data]);
    const userById = useMemo(() => Object.fromEntries((data?.users || []).map((u) => [u.id, u])), [data]);

    const tree = useMemo(() => {
        if (!data) return {roots: [], children: {}, users: {}, counts: {}};
        const ids = new Set(data.departments.map((d) => d.id));
        const children = {};
        const roots = [];
        data.departments.forEach((d) => {
            if (d.parent && ids.has(d.parent)) (children[d.parent] ||= []).push(d);
            else roots.push(d);
        });
        const users = {};
        data.users.forEach((u) => { (users[u.department ?? 0] ||= []).push(u); });   // vəzifə sırası ilə gəlir
        const counts = {};
        const count = (d) => {
            counts[d.id] = (users[d.id] || []).length + (children[d.id] || []).reduce((sum, c) => sum + count(c), 0);
            return counts[d.id];
        };
        roots.forEach(count);
        return {roots, children, users, counts};
    }, [data]);

    const toggle = (id) => setOpen((prev) => {
        const n = new Set(prev);
        if (n.has(id)) n.delete(id); else n.add(id);
        return n;
    });
    const expandAll = () => setOpen(new Set([ROOT, ...(data?.departments || []).map((d) => d.id)]));
    const collapseAll = () => setOpen(new Set([ROOT]));

    // Şöbəni seç: yolu açıq saxla
    const select = useCallback((id) => {
        setSelected(id);
        if (id && data) setOpen((prev) => new Set([...prev, ROOT, ...pathTo(data.departments, id).map((d) => d.id)]));
    }, [data]);

    const choose = (u) => {
        if (!u) return;
        select(u.department || ROOT);
        setProfileId(u.id);
    };

    const noDept = tree.users[0] || [];
    const noDeptItem = noDept.length ? {id: -1, title: 'Şöbəsiz əməkdaşlar'} : null;
    const current = selected > 0 ? deptById[selected] : null;
    const crumbs = current ? pathTo(data.departments, current.id) : [];
    const members = selected === ROOT ? [] : selected === -1 ? noDept : (tree.users[selected] || []);
    const subs = selected === ROOT ? tree.roots : selected === -1 ? [] : (tree.children[selected] || []);
    const managerId = current?.manager ?? null;
    const manager = managerId ? userById[managerId] : null;
    const rest = manager && members.some((m) => m.id === manager.id) ? members.filter((m) => m.id !== manager.id) : members;
    const level = crumbs.length ? crumbs.length - 1 : 0;
    const accent = LEVEL_COLORS[level % LEVEL_COLORS.length];
    const title = selected === ROOT ? (data?.organization?.title || 'Qurum') : selected === -1 ? 'Şöbəsiz əməkdaşlar' : current?.title;
    const total = selected === ROOT ? (data?.users || []).length : selected === -1 ? noDept.length : (tree.counts[selected] ?? 0);
    const profileUser = profileId ? userById[profileId] : null;
    const mineId = data?.me?.department_id;

    return (
        <Box sx={{...pageWrapSx, maxWidth: '100%', p: {xs: 2, sm: 3, md: 4}}}>
            <Box sx={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5}}>
                <Box>
                    <Typography component="h1" sx={{fontSize: 24, fontWeight: 700, color: BRAND.navy900}}>Təşkilati struktur</Typography>
                    <Typography sx={{fontSize: 14, color: C.inkMuted}}>Soldan şöbəni seçin, əməkdaşın kartına klikləyib məlumatına baxın.</Typography>
                </Box>
                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center'}}>
                    {data?.organizations?.length > 1 && (
                        <TextField select size="small" label="Qurum" value={orgId} sx={{...fieldSx, minWidth: 220}}
                                   SelectProps={{native: true}} onChange={(e) => { setData(null); load(e.target.value); }}>
                            {data.organizations.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
                        </TextField>
                    )}
                    <Autocomplete
                        options={data?.users || []}
                        value={null}
                        inputValue={inputValue}
                        onInputChange={(_, v, reason) => { if (reason !== 'reset') setInputValue(v); else setInputValue(''); }}
                        onChange={(_, u) => choose(u)}
                        getOptionLabel={(u) => u.name || ''}
                        filterOptions={(opts, {inputValue: q}) => {
                            const needle = norm(q.trim());
                            if (!needle) return [];
                            return opts.filter((u) => norm(u.name).includes(needle) || (u.work_phone || '').includes(needle.replace(/\s/g, ''))).slice(0, 12);
                        }}
                        noOptionsText="Nəticə tapılmadı"
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        renderOption={(props, u) => {
                            const {key, ...rest} = props;
                            return (
                                <Box component="li" key={u.id} {...rest} sx={{display: 'flex', gap: 1.5, alignItems: 'center'}}>
                                    <PersonAvatar user={u} size={32}/>
                                    <Box sx={{flex: 1, minWidth: 0}}>
                                        <Typography sx={{fontSize: 14, fontWeight: 600}}>{u.name}</Typography>
                                        <Typography sx={{fontSize: 12, color: C.inkMuted}}>
                                            {[u.position, deptById[u.department]?.title].filter(Boolean).join(' · ')}
                                        </Typography>
                                    </Box>
                                    {u.work_phone && <Typography sx={{fontSize: 12.5, color: C.inkMuted}}>☎ {u.work_phone}</Typography>}
                                </Box>
                            );
                        }}
                        renderInput={(params) => (
                            <TextField {...params} size="small" placeholder="Ad, soyad və ya daxili nömrə ilə axtarın" sx={{...fieldSx, width: {xs: '100%', sm: 380}}}
                                       InputProps={{...params.InputProps, startAdornment: <SearchIcon sx={{fontSize: 20, color: C.inkFaint, mr: 1}}/>}}/>
                        )}
                    />
                </Box>
            </Box>

            {!data ? <Skeleton variant="rounded" height={420}/> : (data.departments.length === 0 && data.users.length === 0) ? <EmptyState title="Struktur məlumatı yoxdur"/> : (
                <Box sx={{display: 'grid', gridTemplateColumns: {xs: '1fr', md: '330px minmax(0, 1fr)'}, gap: 2.5, alignItems: 'start'}}>
                    {/* Sol: şöbə ağacı */}
                    <Box sx={{...panelSx, p: 1.5, position: {md: 'sticky'}, top: {md: 16}, maxHeight: {xs: 340, md: 'calc(100vh - 170px)'}, overflowY: 'auto'}}>
                        <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, pb: 1}}>
                            <Typography sx={{fontSize: 11.5, fontWeight: 800, letterSpacing: '0.08em', color: C.inkFaint, textTransform: 'uppercase'}}>Şöbələr</Typography>
                            <Box sx={{display: 'flex', gap: 0.5}}>
                                <Box component="button" type="button" onClick={expandAll} sx={miniBtnSx}>Aç</Box>
                                <Box component="button" type="button" onClick={collapseAll} sx={miniBtnSx}>Bağla</Box>
                            </Box>
                        </Box>
                        <Box component="ul" role="tree" sx={{m: 0, p: 0}}>
                            <Box component="li" sx={{listStyle: 'none'}}>
                                <Box role="treeitem" aria-selected={selected === ROOT} tabIndex={0} onClick={() => select(ROOT)}
                                     onKeyDown={(e) => { if (e.key === 'Enter') select(ROOT); }}
                                     sx={{display: 'flex', alignItems: 'center', gap: 1, px: 1, py: '9px', mb: '4px', borderRadius: '10px', cursor: 'pointer',
                                         color: selected === ROOT ? '#fff' : BRAND.navy900,
                                         background: selected === ROOT ? `linear-gradient(135deg, ${BRAND.navy950}, ${BRAND.navy700})` : '#F1F5FA',
                                         '&:hover': {filter: 'brightness(1.05)'}}}>
                                    <AccountTreeOutlinedIcon sx={{fontSize: 18}}/>
                                    <Typography sx={{flex: 1, fontSize: 13.5, fontWeight: 700, lineHeight: 1.3}}>{data.organization?.title || 'Qurum'}</Typography>
                                    <Typography sx={{fontSize: 11.5, fontWeight: 700, opacity: 0.8}}>{data.users.length}</Typography>
                                </Box>
                                <Box component="ul" role="group" sx={{m: 0, p: 0}}>
                                    {tree.roots.map((d) => <TreeRow key={d.id} dept={d} level={0} tree={tree} open={open} toggle={toggle} selected={selected} select={select} mineId={mineId}/>)}
                                    {noDeptItem && (
                                        <Box component="li" sx={{listStyle: 'none'}}>
                                            <Box role="treeitem" tabIndex={0} onClick={() => select(-1)}
                                                 sx={{display: 'flex', alignItems: 'center', gap: 0.75, pl: '30px', pr: 1, py: '7px', borderRadius: '10px', cursor: 'pointer',
                                                     backgroundColor: selected === -1 ? '#EEF1F6' : 'transparent', '&:hover': {backgroundColor: '#F1F5FA'}}}>
                                                <Typography sx={{flex: 1, fontSize: 13.5, fontWeight: 550, color: C.inkMuted}}>{noDeptItem.title}</Typography>
                                                <Typography sx={{fontSize: 11.5, fontWeight: 700, color: C.inkFaint}}>{noDept.length}</Typography>
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    {/* Sağ: seçilmiş şöbə */}
                    <Box sx={{display: 'grid', gap: 2.5, minWidth: 0}}>
                        <Box sx={{...panelSx, overflow: 'hidden'}}>
                            <Box sx={{position: 'relative', color: '#fff', px: {xs: 2.5, md: 3.5}, py: 3,
                                background: `linear-gradient(120deg, ${BRAND.navy950}, ${BRAND.navy700})`,
                                backgroundImage: `${starPattern('#FFFFFF', 0.07, 110)}, linear-gradient(120deg, ${BRAND.navy950}, ${BRAND.navy700})`}}>
                                {crumbs.length > 0 && (
                                    <Box sx={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5, mb: 1, fontSize: 12.5, opacity: 0.85}}>
                                        <Box component="span" onClick={() => select(ROOT)} sx={{cursor: 'pointer', '&:hover': {textDecoration: 'underline'}}}>{data.organization?.title || 'Qurum'}</Box>
                                        {crumbs.slice(0, -1).map((c) => (
                                            <React.Fragment key={c.id}>
                                                <ChevronRightIcon sx={{fontSize: 15}}/>
                                                <Box component="span" onClick={() => select(c.id)} sx={{cursor: 'pointer', '&:hover': {textDecoration: 'underline'}}}>{c.title}</Box>
                                            </React.Fragment>
                                        ))}
                                    </Box>
                                )}
                                <Typography component="h2" sx={{fontSize: {xs: 20, md: 26}, fontWeight: 700, lineHeight: 1.25}}>{title}</Typography>
                                <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.75}}>
                                    <Box sx={heroChipSx}><GroupsOutlinedIcon sx={{fontSize: 17}}/>{total} əməkdaş</Box>
                                    {subs.length > 0 && <Box sx={heroChipSx}><AccountTreeOutlinedIcon sx={{fontSize: 17}}/>{subs.length} {selected === ROOT ? 'şöbə' : 'alt şöbə'}</Box>}
                                </Box>
                                <Box sx={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: TRICOLOR}}/>
                            </Box>
                        </Box>

                        {subs.length > 0 && (
                            <Box>
                                <SectionTitle icon={AccountTreeOutlinedIcon}>{selected === ROOT ? 'Şöbələr' : 'Alt şöbələr'}</SectionTitle>
                                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 1.5}}>
                                    {subs.map((d, i) => {
                                        const color = LEVEL_COLORS[(level + (selected === ROOT ? 0 : 1)) % LEVEL_COLORS.length];
                                        const m = d.manager ? userById[d.manager] : null;
                                        return (
                                            <Box key={d.id} role="button" tabIndex={0} onClick={() => select(d.id)} onKeyDown={(e) => { if (e.key === 'Enter') select(d.id); }}
                                                 sx={{borderRadius: '14px', backgroundColor: C.surface, border: `1px solid ${C.line}`, overflow: 'hidden', cursor: 'pointer',
                                                     transition: 'transform .15s, box-shadow .15s, border-color .15s',
                                                     '&:hover': {transform: 'translateY(-2px)', boxShadow: `0 10px 22px ${color}22`, borderColor: color}}}>
                                                <Box sx={{height: 4, backgroundColor: color}}/>
                                                <Box sx={{p: 1.75}}>
                                                    <Typography sx={{fontSize: 14.5, fontWeight: 700, color: BRAND.navy900, lineHeight: 1.3, minHeight: 38}}>{d.title}</Typography>
                                                    <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1}}>
                                                        <Box sx={{display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0}}>
                                                            {m ? <PersonAvatar user={m} size={24}/> : <GroupsOutlinedIcon sx={{fontSize: 20, color: C.inkFaint}}/>}
                                                            <Typography noWrap sx={{fontSize: 12, color: C.inkMuted}}>{m ? m.name : 'Rəhbər təyin edilməyib'}</Typography>
                                                        </Box>
                                                        <Chip size="small" label={tree.counts[d.id] ?? 0} sx={{fontWeight: 700, backgroundColor: `${color}14`, color}}/>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}

                        {(manager && members.some((m) => m.id === manager.id)) || rest.length > 0 ? (
                            <Box>
                                <SectionTitle icon={WorkspacePremiumOutlinedIcon}>Əməkdaşlar</SectionTitle>
                                <Box sx={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 1.5}}>
                                    {manager && members.some((m) => m.id === manager.id) && (
                                        <PersonCard user={manager} isManager isMe={manager.id === data.me.user_id} onOpen={(u) => setProfileId(u.id)}/>
                                    )}
                                    {rest.map((u) => <PersonCard key={u.id} user={u} isMe={u.id === data.me.user_id} onOpen={(x) => setProfileId(x.id)}/>)}
                                </Box>
                            </Box>
                        ) : subs.length === 0 ? <EmptyState title="Bu şöbədə əməkdaş yoxdur"/> : null}
                    </Box>
                </Box>
            )}

            <Dialog open={!!profileUser} onClose={() => setProfileId(null)} maxWidth="xs" fullWidth PaperProps={{sx: {borderRadius: '16px', overflow: 'hidden'}}}>
                {profileUser && (
                    <Box sx={{position: 'relative'}}>
                        <IconButton aria-label="Bağla" onClick={() => setProfileId(null)} sx={{position: 'absolute', top: 8, right: 8, zIndex: 1, color: '#fff'}}><CloseIcon/></IconButton>
                        <ProfileCard user={profileUser} department={deptById[profileUser.department]}/>
                    </Box>
                )}
            </Dialog>
        </Box>
    );
}

function SectionTitle({icon: Icon, children}) {
    return (
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1.5}}>
            <Icon sx={{fontSize: 20, color: BRAND.navy600}}/>
            <Typography component="h3" sx={{fontSize: 15, fontWeight: 700, color: BRAND.navy900}}>{children}</Typography>
        </Box>
    );
}

const heroChipSx = {
    display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.5, py: '5px', borderRadius: '999px', fontSize: 12.5, fontWeight: 600,
    backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)',
};

const miniBtnSx = {
    border: 'none', background: 'none', color: BRAND.navy600, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
    px: 0.75, py: '2px', borderRadius: '6px', '&:hover': {backgroundColor: '#EEF3FA'},
};
