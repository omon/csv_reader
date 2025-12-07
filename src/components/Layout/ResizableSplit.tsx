import { useState, useRef, useEffect } from 'react';

export const ResizableSplit = ({
    top,
    bottom,
    initialSplit = 0.5
}: {
    top: React.ReactNode;
    bottom: React.ReactNode;
    initialSplit?: number;
}) => {
    const [split, setSplit] = useState(initialSplit);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);

    // To prevent text selection while dragging
    useEffect(() => {
        const handleUp = () => {
            isDragging.current = false;
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };

        const handleMove = (e: MouseEvent) => {
            if (!isDragging.current || !containerRef.current) return;

            const rect = containerRef.current.getBoundingClientRect();
            const y = e.clientY - rect.top;
            const newSplit = Math.max(0.1, Math.min(0.9, y / rect.height));
            setSplit(newSplit);
        };

        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleUp);

        return () => {
            document.removeEventListener('mousemove', handleMove);
            document.removeEventListener('mouseup', handleUp);
        };
    }, []);

    const handleMouseDown = () => {
        isDragging.current = true;
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
    };

    return (
        <div ref={containerRef} className="resizable-split">
            <div className="split-top" style={{ flex: split }}>
                {top}
            </div>
            <div className="split-divider" onMouseDown={handleMouseDown}>
                <div className="drag-handle" />
            </div>
            <div className="split-bottom" style={{ flex: 1 - split }}>
                {bottom}
            </div>
        </div>
    );
};
