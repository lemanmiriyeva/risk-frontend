"use client"

import React from 'react';
import Box from '@mui/material/Box';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import ModuleHero from "@/components/ModuleHero";
import RcsaPage from "@/components/atoms/rcsa/RcsaPage";
import {GOV} from "@/components/theme/govColors";

export default function Page() {
    return (
        <Box sx={{backgroundColor: GOV.pageBg, minHeight: '100vh'}}>
            <ModuleHero
                eyebrow="Risk Reyestri"
                title="RCSA - risk və nəzarətlərin özünüqiymətləndirilməsi"
                subtitle="Nəzarət kataloqu, rüblük / illik kampaniyalar, sübutlu qiymətləndirmə, müstəqil validasiya və qalıq risk."
                breadcrumb={["Risk Reyestri", "RCSA"]}
                icon={<FactCheckOutlinedIcon sx={{fontSize: 26}}/>}
            />
            <RcsaPage/>
        </Box>
    );
}
