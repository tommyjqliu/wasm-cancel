// Worker that runs the WASM task
// This worker can be terminated at any time from the main thread

let wasmModule = null;
let moduleReady = false;

// Load the WASM module immediately when worker starts
importScripts('terminate-task.js');

// Wait for module to be ready
if (typeof Module !== 'undefined') {
    if (Module.calledRun) {
        // Already initialized
        wasmModule = Module;
        moduleReady = true;
    } else {
        // Wait for initialization
        Module.onRuntimeInitialized = () => {
            wasmModule = Module;
            moduleReady = true;
        };
    }
}

// Listen for messages from main thread
self.addEventListener('message', async (e) => {
    const { cmd } = e.data;
    
    if (cmd === 'start') {
        const iterations = e.data.iterations || 1000000;
        
        try {
            // Wait for module to be ready if not already
            if (!moduleReady) {
                self.postMessage({ type: 'status', msg: 'Waiting for WASM module...' });
                await new Promise((resolve) => {
                    const checkReady = () => {
                        if (moduleReady) {
                            resolve();
                        } else {
                            setTimeout(checkReady, 10);
                        }
                    };
                    checkReady();
                });
            }
            
            self.postMessage({ type: 'status', msg: 'WASM module ready' });
            self.postMessage({ type: 'status', msg: `Starting task with ${iterations} iterations...` });
            
            // Call the WASM function
            // Note: No cancel mechanism needed - worker will be terminated if needed
            const result = wasmModule.ccall(
                'long_running_task',  // C function name
                'number',             // return type
                ['number'],           // argument types
                [iterations]          // arguments
            );
            
            // If we reach here, task completed successfully
            self.postMessage({ 
                type: 'complete', 
                result: result,
                msg: 'Task completed successfully!'
            });
            
        } catch (error) {
            self.postMessage({ 
                type: 'error', 
                msg: `Error: ${error.message}` 
            });
        }
    }
});

// Note: When the main thread calls worker.terminate(), this entire worker
// context is destroyed immediately, regardless of what code is executing.
// No cleanup code will run - the worker just stops.
