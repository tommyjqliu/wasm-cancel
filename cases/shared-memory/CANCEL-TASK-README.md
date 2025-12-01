# WASM Cancelable Task with SharedArrayBuffer

This example demonstrates how to implement a cancelable long-running WebAssembly task using SharedArrayBuffer and Atomics for cross-thread communication.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Main Thread                               │
│  - Creates SharedArrayBuffer (4 bytes for Int32 cancel flag)    │
│  - Sends SharedArrayBuffer to Worker                            │
│  - Sets cancel flag using Atomics.store() when user clicks      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ SharedArrayBuffer
                         │ (Cancel Flag)
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Worker Thread                               │
│  - Receives SharedArrayBuffer from main thread                  │
│  - Defines checkCancelFlag() JS function                        │
│  - Runs WASM long_running_task()                                │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Calls checkCancelFlag() via EM_JS
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                     WASM C Code                                  │
│  - Runs heavy computation in loop                               │
│  - Every 10,000 iterations calls js_check_cancel_flag()         │
│  - js_check_cancel_flag() is EM_JS that calls checkCancelFlag() │
│  - Returns -1 if canceled, 42 if completed                      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Calls checkCancelFlag()
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              checkCancelFlag() in Worker                         │
│  - Reads SharedArrayBuffer using Atomics.load()                 │
│  - Returns true if flag != 0, false otherwise                   │
└─────────────────────────────────────────────────────────────────┘
```

## Key Features

1. **WASM runs a long task**: `long_running_task()` in C performs heavy computation
2. **WASM calls worker JS function**: Uses `EM_JS` to define `js_check_cancel_flag()` which calls `checkCancelFlag()`
3. **Worker JS checks SharedArrayBuffer**: `checkCancelFlag()` uses `Atomics.load()` to read the cancel flag
4. **Main thread sets cancel flag**: Uses `Atomics.store()` to set the flag to 1
5. **Task cancels instantly**: WASM detects the flag and returns early

## Files

- **cancel-task.c**: C code compiled to WASM with EM_JS callback
- **cancel-worker.js**: Web Worker that loads WASM and implements checkCancelFlag()
- **cancel-task.html**: Main thread UI that creates SharedArrayBuffer and controls cancellation
- **build-cancel-task.sh**: Build script to compile C to WASM

## How It Works

### 1. Main Thread Setup
```javascript
// Create SharedArrayBuffer for cancel flag (4 bytes for Int32)
sharedBuffer = new SharedArrayBuffer(4);
cancelFlagArray = new Int32Array(sharedBuffer);

// Initialize to 0 (not canceled)
Atomics.store(cancelFlagArray, 0, 0);

// Send to worker
worker.postMessage({ cmd: 'init', sharedBuffer: sharedBuffer });
```

### 2. Worker Receives SharedArrayBuffer
```javascript
// Worker receives the buffer
cancelFlagBuffer = e.data.sharedBuffer;
cancelFlagArray = new Int32Array(cancelFlagBuffer);

// Define function that WASM will call
function checkCancelFlag() {
    if (!cancelFlagArray) return false;
    // Use Atomics.load to read from SharedArrayBuffer
    const flag = Atomics.load(cancelFlagArray, 0);
    return flag !== 0;
}
self.checkCancelFlag = checkCancelFlag;
```

### 3. WASM Calls JS Function
```c
// EM_JS defines JavaScript function callable from C
EM_JS(bool, js_check_cancel_flag, (), {
    if (typeof checkCancelFlag === 'function') {
        return checkCancelFlag();
    }
    return false;
});

// Long running task checks periodically
EMSCRIPTEN_KEEPALIVE
int long_running_task(unsigned int iterations) {
    for (unsigned int i = 0; i < iterations; i++) {
        if (i % 10000 == 0) {
            // Call the JS function which checks SharedArrayBuffer
            if (js_check_cancel_flag()) {
                return -1; // Canceled
            }
        }
        heavy_computation(i);
    }
    return 42; // Success
}
```

### 4. Main Thread Cancels
```javascript
// User clicks cancel button
cancelBtn.addEventListener('click', () => {
    // Set flag in SharedArrayBuffer - instantly visible to worker!
    Atomics.store(cancelFlagArray, 0, 1);
});
```

## Building

```bash
./build-cancel-task.sh
```

This compiles `cancel-task.c` to `cancel-task.js` and `cancel-task.wasm`.

## Running

1. Start the provided web server with security headers:
   ```bash
   python3 server.py
   ```
   
   **Important:** You must use `server.py` (not the standard Python HTTP server) because SharedArrayBuffer requires `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers.

2. Open http://localhost:8000/cancel-task.html in your browser

3. Click "Start Task" to begin the long-running computation

4. Click "Cancel Task" to immediately stop it

## Why This Approach?

### SharedArrayBuffer + Atomics Benefits:
- **Instant cancellation**: No polling or message passing delays
- **Lock-free**: Atomic operations are non-blocking
- **Shared memory**: Both threads see the same memory location
- **Simple**: Just one integer flag

### EM_JS Benefits:
- **Direct C to JS calls**: WASM can call JavaScript functions
- **No string marshaling overhead**: Just returns a boolean
- **Clean separation**: C logic calls JS to check shared state

## Performance Notes

- Cancel check every 10,000 iterations balances responsiveness vs overhead
- `Atomics.load()` and `Atomics.store()` are very fast (single CPU instruction)
- No message passing latency - cancellation is immediate when flag is checked
- Worker runs WASM in separate thread - main UI stays responsive

## Browser Compatibility

Requires browsers with:
- SharedArrayBuffer support (Chrome 68+, Firefox 79+, Safari 15.2+)
- Web Workers
- WebAssembly
- Atomics API

Note: Some browsers require Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy headers to use SharedArrayBuffer. For local testing, most browsers allow it on localhost.

## Learn More

- [SharedArrayBuffer MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)
- [Atomics MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics)
- [Emscripten EM_JS](https://emscripten.org/docs/porting/connecting_cpp_and_javascript/Interacting-with-code.html#calling-javascript-from-c-c)
