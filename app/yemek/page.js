"use client"

import React from 'react';
import Box from '@mui/material/Box';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import ModuleHero from "@/components/ModuleHero";
import MealsPage from "@/components/atoms/meals/MealsPage";
import {GOV} from "@/components/theme/govColors";

export default function Page() {
    return (
        <Box sx={{backgroundColor: GOV.pageBg, minHeight: '100vh'}}>
            <ModuleHero
                eyebrow="Modul"
                title="Yemək menyusu"
                subtitle="Həftəlik menyuya baxın, bir gün əvvəldən «yeyəcəyəm / yeməyəcəyəm» cavabınızı bildirin."
                breadcrumb={["Yemək menyusu"]}
                icon={<RestaurantMenuOutlinedIcon sx={{fontSize: 26}}/>}
            />
            <MealsPage/>
        </Box>
    );
}
