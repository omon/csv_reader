import 'react-data-grid/lib/styles.css';
import { DataGrid, type RenderCellProps } from 'react-data-grid';
import { useStore } from '../../store/useStore';
import { useMemo } from 'react';

export const GridComponent = () => {
    const { rows, columns, updateCell } = useStore();

    // Memoize columns to prevent unnecessary re-renders
    const gridColumns = useMemo(() => {
        const cols = columns.map(col => ({
            ...col,
            renderCell: (props: RenderCellProps<any>) => {
                return <div className="grid-cell-content">{props.row[col.key]}</div>
            }
        }));

        // Add Row Header column
        return [
            {
                key: '__index',
                name: '#',
                width: 50,
                frozen: true,
                renderCell: (props: RenderCellProps<any>) => (
                    <div className="row-header-cell">{props.rowIdx + 1}</div>
                )
            },
            ...cols
        ];
    }, [columns]);

    // Create a handler for cell updates
    const onRowsChange = (newRows: any[], data: any) => {
        // 'data' contains { indexes: number[], column: Column<R> }
        // We can optimize big updates by only updating changed cells in the store
        // But for now, let's assume we can simply replace the rows or try to find the diff.
        // To strictly follow the "updateCell" pattern in store:
        if (data.indexes.length === 1) {
            const idx = data.indexes[0];
            const row = newRows[idx];
            const colKey = data.column.key;
            updateCell(idx, colKey, row[colKey]);
        } else {
            // Paste or multi-edit
            // For now, let's just cheat and update all affected?
            // Or just log it. DataGrid v7 is controlled. We must update state.
            // Let's implement a bulk update in store later if needed.
            // For now fallback to single update loop or bulk set?
            // Let's rely on the store's setData if we change everything?
            // No, that resets layout.

            // Let's just iterate for now (simplest working solution)
            data.indexes.forEach((idx: number) => {
                const row = newRows[idx];
                const colKey = data.column.key;
                updateCell(idx, colKey, row[colKey]);
            });
        }
    };

    if (rows.length === 0) {
        return <div className="empty-state">No data loaded. Import a CSV file.</div>;
    }

    return (
        <div style={{ height: '100%', width: '100%' }}>
            <DataGrid
                columns={gridColumns}
                rows={rows}
                onRowsChange={onRowsChange}
                className="fill-grid"
                style={{ height: '100%' }}
            />
        </div>
    );
};
