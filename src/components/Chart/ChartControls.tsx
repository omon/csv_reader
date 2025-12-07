import { useStore } from '../../store/useStore';

export const ChartControls = () => {
    const { columnConfigs, updateColumnConfig } = useStore();

    const configs = Object.values(columnConfigs);

    const handleAxisChange = (key: string, axis: 'x' | 'y' | 'y2' | 'null') => {
        updateColumnConfig(key, { axis: axis === 'null' ? null : axis });
    };

    const handlePointsChange = (key: string, checked: boolean) => {
        updateColumnConfig(key, { points: checked });
    };

    return (
        <div className="chart-controls">
            <div className="control-section">
                <h3>Series Config</h3>
                <div className="series-list">
                    {configs.map(conf => (
                        <div key={conf.key} className="series-item">
                            <div className="series-info">
                                <span className="series-name" title={conf.key}>{conf.key}</span>
                                <select
                                    value={conf.axis || 'null'}
                                    onChange={(e) => handleAxisChange(conf.key, e.target.value as any)}
                                    className="axis-select"
                                >
                                    <option value="null">Hidden</option>
                                    <option value="x">X Axis</option>
                                    <option value="y">Left Y</option>
                                    <option value="y2">Right Y</option>
                                </select>
                            </div>
                            <div className="series-opts">
                                <input
                                    type="color"
                                    className="color-picker"
                                    value={conf.color || '#000000'}
                                    onChange={(e) => updateColumnConfig(conf.key, { color: e.target.value })}
                                    title="Change Color"
                                />
                                <label className="point-toggle">
                                    <input
                                        type="checkbox"
                                        checked={!!conf.points}
                                        onChange={(e) => handlePointsChange(conf.key, e.target.checked)}
                                    />
                                    <span className="tiny-label">Pts</span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
