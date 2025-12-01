// Worker for long-running WASM task with cancellation support
// Uses SharedArrayBuffer + Atomics for cross-thread communication

// Load the WASM module when worker starts
importScripts('cancel-task.js');

// SharedArrayBuffer passed from main thread
let cancelFlagBuffer = null;
let cancelFlagArray = null;

// This function is called by the WASM C code via EM_JS
// It checks the SharedArrayBuffer + Atomics variable
function checkCancelFlag() {
    if (!cancelFlagArray) {
        return false;
    }
    // Use Atomics.load to read the cancel flag from SharedArrayBuffer
    const flag = Atomics.load(cancelFlagArray, 0);
    return flag !== 0;
}

// Make it available globally so EM_JS can call it
self.checkCancelFlag = checkCancelFlag;

Module.onRuntimeInitialized = () => {
    console.log('WASM module initialized in worker');
    self.postMessage({ type: 'ready' });
};

self.onmessage = async (e) => {
    console.log('Worker received message:', e.data);
    
    if (e.data.cmd === 'init') {
        // Receive SharedArrayBuffer from main thread
        cancelFlagBuffer = e.data.sharedBuffer;
        cancelFlagArray = new Int32Array(cancelFlagBuffer);
        console.log('Worker received SharedArrayBuffer');
        self.postMessage({ type: 'initialized' });
        return;
    }

    if (e.data.cmd === 'start') {
        if (!Module) {
            self.postMessage({ type: 'error', message: 'WASM module not ready' });
            return;
        }

        if (!cancelFlagArray) {
            self.postMessage({ type: 'error', message: 'SharedArrayBuffer not initialized' });
            return;
        }

        // Reset cancel flag to 0 (not canceled) using Atomics
        Atomics.store(cancelFlagArray, 0, 0);
        console.log('Cancel flag reset to 0 in SharedArrayBuffer');
        
        const iterations = e.data.iterations || 1_000_000_000;
        self.postMessage({ type: 'started', iterations });

        // Call the C function - it will call checkCancelFlag() via EM_JS
        // checkCancelFlag() reads from SharedArrayBuffer using Atomics
        const result = Module._long_running_task(iterations);

        if (result === -1) {
            self.postMessage({ type: 'canceled' });
        } else {
            self.postMessage({ type: 'completed', result });
        }
    }
};
