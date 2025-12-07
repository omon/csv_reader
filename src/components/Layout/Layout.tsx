import './Layout.css';
import '../components.css';
import { GridComponent } from '../Grid/GridComponent';
import { ChartComponent } from '../Chart/ChartComponent';
import { ChartControls } from '../Chart/ChartControls';
import { ResizableSplit } from './ResizableSplit';
// import { useFileParser } from '../../hooks/useFileParser';
import { useFileParser } from '../../hooks/useFileParser';
import { useStore } from '../../store/useStore';
import './ResizableSplit.css';
import '../Chart/ChartControls.css';

export const Layout = () => {
    const { parseFile } = useFileParser();
    const { fileName, isParsing } = useStore();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            parseFile(e.target.files[0]);
        }
    };

    return (
        <div className="layout">
            <header className="toolbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h1>SpeedSheet</h1>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                        {fileName || 'Untitled'}
                    </span>
                </div>
                <div className="toolbar-actions">
                    {isParsing ? (
                        <span style={{ marginRight: '1rem' }}>Parsing...</span>
                    ) : (
                        <label className="upload-btn">
                            Open CSV
                            <input type="file" accept=".csv" onChange={handleFileChange} hidden />
                        </label>
                    )}
                </div>
            </header>
            <main className="main-content">
                <ResizableSplit
                    initialSplit={0.6}
                    top={
                        <div className="grid-area">
                            <GridComponent />
                        </div>
                    }
                    bottom={
                        <div className="chart-area-wrapper">
                            <ChartControls />
                            <div className="chart-wrapper">
                                <ChartComponent />
                            </div>
                        </div>
                    }
                />
            </main>
        </div>
    );
};
