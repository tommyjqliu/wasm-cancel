// Web Worker for periodic callback example
importScripts('periodic-callback.js');

let Module = null;
let currentIteration = 0;
let totalIterations = 0;
let isRunning = false;

// Initialize the WebAssembly module
createModule().then((module) => {
  Module = module;
  console.log('WASM module loaded in worker');
  postMessage({ type: 'ready' });
});

// Listen for messages from main thread
onmessage = function(e) {
  const { type, iterations } = e.data;
  
  if (type === 'start') {
    console.log('Starting task with', iterations, 'iterations');
    currentIteration = 0;
    totalIterations = iterations;
    isRunning = true;
    postMessage({ type: 'started' });
    
    // Process first iteration and ask for permission to continue
    processNextIteration();
    
  } else if (type === 'continue') {
    console.log('Main thread says: continue');
    // Main thread gave permission to continue
    if (isRunning && currentIteration < totalIterations) {
      processNextIteration();
    }
    
  } else if (type === 'cancel') {
    console.log('Main thread says: cancel');
    // Main thread wants to cancel
    isRunning = false;
    postMessage({ type: 'canceled' });
  }
};

function processNextIteration() {
  if (!Module || !isRunning) {
    return;
  }
  
  if (currentIteration >= totalIterations) {
    // All iterations complete
    isRunning = false;
    postMessage({ type: 'completed', result: currentIteration });
    return;
  }
  
  try {
    // Process one iteration
    Module.ccall('process_one_iteration', 'number', ['number'], [currentIteration]);
    
    currentIteration++;
    
    // Send progress and ask main thread if we should continue
    postMessage({
      type: 'progress',
      current: currentIteration,
      total: totalIterations,
      percentage: Math.round((currentIteration / totalIterations) * 100)
    });
    
    // Now wait for main thread to respond with 'continue' or 'cancel'
    
  } catch (error) {
    isRunning = false;
    postMessage({ type: 'error', message: error.message });
  }
}
