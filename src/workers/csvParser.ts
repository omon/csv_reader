import Papa from 'papaparse';

// Define the shape of messages sent to the worker
export type WorkerMessage = {
    type: 'PARSE';
    file: File;
};

// Define the shape of messages sent back to the main thread
export type WorkerResponse = {
    type: 'COMPLETE';
    data: any[];
    meta: Papa.ParseMeta;
} | {
    type: 'ERROR';
    error: Error;
};

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
    const { type, file } = e.data;

    if (type === 'PARSE') {
        Papa.parse(file, {
            header: true, // Auto-detect headers
            dynamicTyping: true, // Convert numbers
            skipEmptyLines: true,
            worker: true, // Use Papa's internal worker if suitable, but we are already in a worker.
            // Actually Papa's worker option spawns a NEW worker.
            // Since we are already IN a worker (spawned by Vite/Comlink or manual), we can run synchronously in THIS thread
            // to avoid double-worker overhead or just use Papa's async.
            // Let's use standard sync parse inside this worker thread to keep it simple and controlled.
            complete: (results) => {
                postMessage({
                    type: 'COMPLETE',
                    data: results.data,
                    meta: results.meta,
                } as WorkerResponse);
            },
            error: (error) => {
                postMessage({
                    type: 'ERROR',
                    error: new Error(error.message),
                } as WorkerResponse);
            }
        });
    }
};
