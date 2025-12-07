import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import type { WorkerMessage, WorkerResponse } from '../workers/csvParser';
import CsvWorker from '../workers/csvParser?worker'; // Vite worker import syntax

export const useFileParser = () => {
    const workerRef = useRef<Worker | null>(null);
    const { setParsing, setData } = useStore();

    useEffect(() => {
        // Initialize worker
        workerRef.current = new CsvWorker();

        workerRef.current.onmessage = (e: MessageEvent<WorkerResponse>) => {
            const { type } = e.data;
            if (type === 'COMPLETE') {
                // @ts-ignore
                const { data, meta } = e.data;
                setData(data, 'Uploaded File'); // TODO: Pass real filename
                setParsing(false);
            } else if (type === 'ERROR') {
                const { error } = e.data as any;
                console.error('Worker error:', error);
                setParsing(false);
                alert('Failed to parse CSV');
            }
        };

        return () => {
            workerRef.current?.terminate();
        };
    }, [setData, setParsing]);

    const parseFile = useCallback((file: File) => {
        if (!workerRef.current) return;
        setParsing(true);
        workerRef.current.postMessage({ type: 'PARSE', file } as WorkerMessage);
    }, [setParsing]);

    return { parseFile };
};
