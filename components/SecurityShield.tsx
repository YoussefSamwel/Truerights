'use client';

import { useEffect } from 'react';

/**
 * SecurityShield — Production-grade browser protection layer.
 * Prevents casual access to dev tools, right-click inspection,
 * keyboard shortcuts, and clears console with a deterrent warning.
 * 
 * Mount this component once in the root layout.
 */
export function SecurityShield() {
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production') return;

        // 1. Disable right-click context menu
        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
        };

        // 2. Block dev tools keyboard shortcuts
        const handleKeyDown = (e: KeyboardEvent) => {
            // F12
            if (e.key === 'F12') {
                e.preventDefault();
                return;
            }
            // Ctrl+Shift+I (Inspect), Ctrl+Shift+J (Console), Ctrl+Shift+C (Select)
            if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
                e.preventDefault();
                return;
            }
            // Ctrl+U (View Source)
            if (e.ctrlKey && e.key.toUpperCase() === 'U') {
                e.preventDefault();
                return;
            }
        };

        // 3. Console deterrent — overwrite console methods with warning
        const warn = () => {
            console.clear();
            console.log(
                '%c⛔ STOP',
                'color: red; font-size: 48px; font-weight: bold; text-shadow: 2px 2px black;'
            );
            console.log(
                '%cThis is a secure legal system. Unauthorized access is monitored and logged.',
                'color: white; background: #1e293b; font-size: 14px; padding: 8px 16px; border-radius: 4px;'
            );
        };

        warn();

        // 4. Detect devtools open via debugger timing (lightweight)
        const detectDevTools = () => {
            const threshold = 160;
            const start = performance.now();
            // eslint-disable-next-line no-debugger
            debugger;
            const end = performance.now();
            if (end - start > threshold) {
                warn();
            }
        };

        // Run detection periodically (every 3 seconds)
        const detectionInterval = setInterval(detectDevTools, 3000);

        // 5. Prevent text selection on sensitive elements
        const style = document.createElement('style');
        style.textContent = `
            [data-sensitive], .sensitive-data {
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
                user-select: none;
            }
        `;
        document.head.appendChild(style);

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
            clearInterval(detectionInterval);
            if (style.parentNode) style.parentNode.removeChild(style);
        };
    }, []);

    return null;
}
