import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DataRow {
    [key: string]: any;
}

export interface ColumnConfig {
    key: string;
    axis: 'x' | 'y' | 'y2' | null; // x, left y, right y, or hidden
    color?: string; // Hex color
    points?: boolean;
}

export interface AxisSettings {
    min: number | null; // null = auto
    max: number | null;
}

export interface ChartSettings {
    axes: {
        x: AxisSettings;
        y: AxisSettings;
        y2: AxisSettings;
    };
}

export interface Column {
    key: string;
    name: string;
    resizable: boolean;
    sortable: boolean;
    width?: number;
}

interface AppState {
    rows: DataRow[];
    columns: Column[];
    columnConfigs: Record<string, ColumnConfig>;
    chartSettings: ChartSettings;

    isParsing: boolean;
    fileName: string | null;

    // Actions
    setParsing: (isParsing: boolean) => void;
    setData: (rows: DataRow[], fileName: string) => void;
    updateCell: (rowIdx: number, columnKey: string, value: any) => void;

    // New Actions
    updateColumnConfig: (key: string, config: Partial<ColumnConfig>) => void;
    updateChartSettings: (settings: Partial<ChartSettings> | ((prev: ChartSettings) => Partial<ChartSettings>)) => void;
}

const DEFAULT_CHART_SETTINGS: ChartSettings = {
    axes: {
        x: { min: null, max: null },
        y: { min: null, max: null },
        y2: { min: null, max: null },
    }
};

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            rows: [],
            columns: [],
            columnConfigs: {},
            chartSettings: DEFAULT_CHART_SETTINGS,
            isParsing: false,
            fileName: null,

            setParsing: (isParsing) => set({ isParsing }),

            setData: (rows, fileName) => {
                let columns: Column[] = [];
                const columnConfigs: Record<string, ColumnConfig> = {};

                if (rows.length > 0) {
                    const keys = Object.keys(rows[0]);
                    columns = keys.map((key) => ({
                        key,
                        name: key,
                        resizable: true,
                        sortable: true,
                    }));

                    // Auto-assign configs but respect existing persistence if filename matches?
                    // For simplicity, we overwrite configs on new file load.
                    // Ideally we might want to "merge" if the keys are the same, but new file usually means new data.
                    // Let's reset configs for a new file load to be safe.

                    let foundX = false;
                    keys.forEach((key) => {
                        const val = rows[0][key];
                        const isNum = typeof val === 'number' || !isNaN(Number(val));

                        if (isNum) {
                            if (!foundX) {
                                columnConfigs[key] = { key, axis: 'x' };
                                foundX = true;
                            } else {
                                columnConfigs[key] = { key, axis: 'y' }; // Default to Left Y
                            }
                        } else {
                            columnConfigs[key] = { key, axis: null };
                        }
                    });
                }
                set({ rows, columns, columnConfigs, fileName });
            },

            updateCell: (rowIdx, columnKey, value) => set((state) => {
                const newRows = [...state.rows];
                newRows[rowIdx] = { ...newRows[rowIdx], [columnKey]: value };
                return { rows: newRows };
            }),

            updateColumnConfig: (key, config) => set((state) => ({
                columnConfigs: {
                    ...state.columnConfigs,
                    [key]: { ...state.columnConfigs[key], ...config }
                }
            })),

            updateChartSettings: (update) => set((state) => {
                const newSettings = typeof update === 'function' ? update(state.chartSettings) : update;
                return {
                    chartSettings: { ...state.chartSettings, ...newSettings }
                };
            }),
        }),
        {
            name: 'speedsheet-storage',
            partialize: (state) => ({
                columnConfigs: state.columnConfigs,
                chartSettings: state.chartSettings,
                fileName: state.fileName
                // Do NOT persist rows (too big)
            }),
        }
    )
);
