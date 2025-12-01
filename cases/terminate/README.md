# Cancel via Worker Terminate

This example demonstrates the simplest but most destructive way to cancel a WebAssembly task: calling `worker.terminate()`.

## How It Works

When you call `worker.terminate()` on a Web Worker:
1. The worker thread is **immediately destroyed**
2. All executing code stops instantly - including WASM
3. No cleanup code runs
4. The worker cannot be reused and must be recreated

```javascript
// Main thread
const worker = new Worker('terminate-worker.js');

// Start task
worker.postMessage({ cmd: 'start', iterations: 5000000 });

// Cancel by terminating the entire worker
worker.terminate(); // 💥 Worker destroyed instantly!
```

## Key Characteristics

### Advantages ✅
- **Simplest implementation** - just one line: `worker.terminate()`
- **No WASM modifications needed** - works with any WASM code
- **Instant cancellation** - stops immediately, no polling delays
- **No shared memory required** - no SharedArrayBuffer or security headers needed
- **No EM_JS callbacks** - pure standard Web Worker API

### Disadvantages ❌
- **Destructive** - destroys the entire worker context
- **No cleanup** - cannot save state or clean up resources
- **Must recreate worker** - cannot reuse the terminated worker
- **Loses all data** - any results not yet sent to main thread are lost
- **No graceful shutdown** - code doesn't get a chance to finish cleanly

## When to Use

Use `worker.terminate()` when:
- You need simple cancellation with minimal code
- You don't care about cleanup or saving state
- Recreating the worker is acceptable overhead
- You're okay with brute-force cancellation

**Don't use** when:
- You need to save partial results or state
- Cleanup is important (closing files, releasing resources)
- The worker takes a long time to initialize
- You want graceful, cooperative cancellation

## Files

- **terminate-task.c** - Simple C code with no cancel checks
- **terminate-task.html** - UI with Start/Cancel buttons
- **terminate-worker.js** - Worker that loads WASM
- **build-terminate-task.sh** - Build script

## Building

```bash
./build-terminate-task.sh
```

This compiles `terminate-task.c` to `terminate-task.js` and `terminate-task.wasm`.

## Running

Start a simple HTTP server:
```bash
python3 -m http.server 8000
```

Then open: `http://localhost:8000/terminate-task.html`

**Note:** Unlike the SharedArrayBuffer example, this doesn't require special security headers.

## Comparison with Other Approaches

| Approach | Code Complexity | Cleanup | Worker Reuse | Headers Required |
|----------|----------------|---------|--------------|------------------|
| **worker.terminate()** | ⭐ Very Simple | ❌ None | ❌ No | ✅ None |
| SharedArrayBuffer + Atomics | ⭐⭐⭐ Complex | ✅ Full | ✅ Yes | ❌ COOP/COEP |
| emscripten_set_main_loop | ⭐⭐ Moderate | ✅ Full | ✅ Yes | ✅ None |

## Code Walkthrough

### 1. C Code (No Cancel Checks)
```c
EMSCRIPTEN_KEEPALIVE
int long_running_task(unsigned int iterations) {
    // No cancel checking needed!
    for (unsigned int i = 0; i < iterations; i++) {
        heavy_computation(i);
    }
    return 42;
}
```

### 2. Worker (Can Be Terminated Anytime)
```javascript
// Worker loads WASM and runs task
self.addEventListener('message', async (e) => {
    if (e.data.cmd === 'start') {
        // This call will be forcefully stopped if worker is terminated
        const result = wasmModule.ccall('long_running_task', 'number', 
                                        ['number'], [iterations]);
        self.postMessage({ type: 'complete', result });
    }
});
```

### 3. Main Thread (Terminates Worker)
```javascript
// Start task
worker.postMessage({ cmd: 'start', iterations: 5000000 });

// Cancel by destroying worker
cancelBtn.addEventListener('click', () => {
    worker.terminate(); // 🛑 Immediate stop
    worker = null;      // Worker is gone
    
    // Must create new worker for next task
    worker = new Worker('terminate-worker.js');
});
```

## Performance Notes

- Zero overhead during execution - no cancel checks
- Worker destruction is instant
- Creating a new worker has some overhead:
  - Loading worker script
  - Loading and compiling WASM module
  - Initializing WASM runtime
- For large WASM modules, initialization cost can be significant

## Best Practices

1. **Always create a fresh worker after termination**
   ```javascript
   worker.terminate();
   worker = new Worker('terminate-worker.js');
   ```

2. **Don't expect any response after termination**
   ```javascript
   worker.terminate();
   // Don't wait for messages - worker is dead
   ```

3. **Consider worker initialization time**
   - If recreation is slow, consider other cancellation approaches
   - Could keep a pool of pre-initialized workers

4. **Document the destructive nature**
   - Make sure users understand data will be lost
   - Use in UI/UX where this trade-off is acceptable

## Browser Compatibility

Works in all modern browsers that support:
- Web Workers (Chrome 4+, Firefox 3.5+, Safari 4+)
- WebAssembly (Chrome 57+, Firefox 52+, Safari 11+)

No special headers or SharedArrayBuffer required!

## Learn More

- [Web Workers API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [Worker.terminate() - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate)
- [Emscripten Documentation](https://emscripten.org/docs/api_reference/index.html)
