'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ApexOptions } from 'apexcharts';


const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

// ----------------- utils -----------------
const getFirstDayOfMonth = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
};
const getToday = () => new Date();

type GraphPoint = {
    date: string; // ISO date from backend
    totalCommission: number;
    totalEarningWithCommission: number;
    totalEarningWithoutCommission: number;
}

type ApexChartType =
    | 'line'
    | 'area'
    | 'bar'
    | 'pie'
    | 'donut'
    | 'radialBar'
    | 'scatter'
    | 'bubble'
    | 'heatmap'
    | 'candlestick'
    | 'boxPlot'
    | 'radar'
    | 'polarArea'
    | 'rangeBar'
    | 'rangeArea'
    | 'treemap';

type ApexChartProps = {
    Series: any;
    Options: any,
    Type: ApexChartType
};

const ApexChart = ({ Series, Options, Type }: ApexChartProps) => {

    return (
        <div>
            <ReactApexChart options={Options} series={Series} type={Type} height={350} />
        </div>
    );
};

export default ApexChart;