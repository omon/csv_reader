import { useEffect, useRef } from 'react';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';
import { useStore } from '../../store/useStore';

export const ChartComponent = () => {
    const { rows, columnConfigs, chartSettings } = useStore();
    const chartRef = useRef<HTMLDivElement>(null);
    const uplotInstance = useRef<uPlot | null>(null);

    const prepareData = () => {
        if (rows.length === 0) return null;

        const configs = Object.values(columnConfigs);
        const xConfig = configs.find(c => c.axis === 'x');
        const yConfigs = configs.filter(c => c.axis === 'y' || c.axis === 'y2');

        if (!xConfig || yConfigs.length === 0) return null;

        const data: (number | null | undefined)[][] = [];

        // X Data
        data.push(rows.map(r => Number(r[xConfig.key]) || 0));

        // Y Data
        yConfigs.forEach(c => {
            data.push(rows.map(r => {
                const val = r[c.key];
                return (val === null || val === undefined || isNaN(Number(val))) ? null : Number(val);
            }));
        });

        // Series Config
        const series = [
            { label: xConfig.key }, // X
            ...yConfigs.map(c => ({
                label: c.key,
                stroke: c.color || '#' + Math.floor(Math.random() * 16777215).toString(16),
                width: 1,
                scale: c.axis === 'y' ? 'y' : 'y2',
                points: {
                    show: (u: uPlot) => {
                        if (!c.points) return false;
                        const idxs = u.series[0].idxs;
                        if (!idxs) return false;
                        const count = idxs[1] - idxs[0];
                        // If we have more than 1 point every 10 pixels, hide them (too dense)
                        return (u.bbox.width / count) > 10;
                    },
                    size: 6,
                }
            }))
        ];

        return { data, series };
    };

    useEffect(() => {
        if (!chartRef.current || rows.length === 0) {
            if (uplotInstance.current) {
                uplotInstance.current.destroy();
                uplotInstance.current = null;
            }
            return;
        }

        const prepared = prepareData();
        if (!prepared) {
            if (uplotInstance.current) {
                uplotInstance.current.destroy();
                uplotInstance.current = null;
            }
            return;
        }

        const { data, series } = prepared;
        const { axes } = chartSettings;

        const axisColor = '#e2e8f0'; // High contrast text (slate-200)
        const gridColor = '#334155'; // Subtle grid (slate-700)

        const opts: uPlot.Options = {
            title: "Data Analysis",
            width: chartRef.current.clientWidth,
            height: chartRef.current.clientHeight,
            series: series as any,
            scales: {
                x: {
                    time: false,
                    // If range is set, use it. uPlot expects [min, max] or auto.
                    range: axes.x.min !== null && axes.x.max !== null
                        ? [axes.x.min, axes.x.max]
                        : undefined
                },
                y: {
                    auto: true,
                    range: axes.y.min !== null && axes.y.max !== null
                        ? [axes.y.min, axes.y.max]
                        : undefined
                },
                y2: {
                    auto: true,
                    range: axes.y2.min !== null && axes.y2.max !== null
                        ? [axes.y2.min, axes.y2.max]
                        : undefined
                }
            },
            axes: [
                {
                    // X axis
                    stroke: axisColor,
                    grid: { show: true, stroke: gridColor, width: 1 },
                    ticks: { show: true, stroke: axisColor },
                },
                {
                    // Y axis (Left)
                    scale: 'y',
                    stroke: axisColor,
                    grid: { show: true, stroke: gridColor, width: 1 },
                    ticks: { show: true, stroke: axisColor },
                },
                {
                    // Y2 axis (Right)
                    scale: 'y2',
                    side: 1, // Right side
                    stroke: axisColor,
                    grid: { show: false }, // Avoid clutter
                    ticks: { show: true, stroke: axisColor },
                    show: series.some(s => (s as any).scale === 'y2')
                }
            ],
            legend: {
                show: true,
            }
        };

        // Always recreate for now to handle complex config changes (axis assignment, etc)
        // Optimization: Checking diffs is complex. Recreating is safe and "fast enough" for config changes.
        if (uplotInstance.current) {
            uplotInstance.current.destroy();
        }
        uplotInstance.current = new uPlot(opts, data as uPlot.AlignedData, chartRef.current);

    }, [rows, columnConfigs, chartSettings]);

    // Handle Resize
    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            if (uplotInstance.current && entries[0]) {
                const { width, height } = entries[0].contentRect;
                uplotInstance.current.setSize({ width, height });
            }
        });
        if (chartRef.current) observer.observe(chartRef.current);
        return () => observer.disconnect();
    }, []);

    if (rows.length === 0) return <div className="empty-state">No data to chart</div>;

    return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
};
