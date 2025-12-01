# WebAssembly Task Cancellation Examples

This repository demonstrates different approaches to cancel long-running WebAssembly tasks running in Web Workers.

## Examples

### 1. Worker Terminate (Simplest)
Immediately terminates the entire worker thread using `worker.terminate()`.

**Location:** `cases/terminate/`

**Key Features:**
- Simplest implementation (one line)
- Instant cancellation
- No WASM modifications needed
- No special headers required
- **Destructive** - loses all state

[View Example →](cases/terminate/)

### 2. Shared Memory + Atomics (Cooperative)
Uses SharedArrayBuffer and Atomics for cooperative cancellation with polling.

**Location:** `cases/shared-memory/`

**Key Features:**
- Graceful cancellation with cleanup
- Uses `emscripten_set_main_loop`
- Browser event loop integration
- **Requires COOP/COEP headers**

[View Example →](cases/shared-memory/)

### 3. Periodic Callback (Event-Driven)
Worker yields after each iteration and waits for main thread permission to continue.

**Location:** `cases/periodic-callback/`

**Key Features:**
- Maximum responsiveness
- Full event-driven architecture
- Higher message-passing overhead
- Immediate cancellation response

[View Example →](cases/periodic-callback/)

## Quick Start

1. **Activate Emscripten SDK:**
   ```bash
   source emsdk/emsdk_env.sh
   ```

2. **Build an example:**
   ```bash
   # Terminate example (simplest)
   cd cases/terminate
   ./build-terminate-task.sh
   
   # Shared memory example (requires special headers)
   cd cases/shared-memory
   ./build-cancel-task.sh
   
   # Periodic callback example
   cd cases/periodic-callback
   ./build-periodic-callback.sh
   ```

3. **Run the examples:**
   ```bash
   # For terminate and periodic-callback examples
   python3 -m http.server 8000
   
   # For shared-memory example (requires COOP/COEP headers)
   cd cases/shared-memory
   python3 server.py
   ```

4. **Open in browser:**
   - Terminate: http://localhost:8000/cases/terminate/terminate-task.html
   - Shared Memory: http://localhost:8000/cancel-task.html
   - Periodic Callback: http://localhost:8000/cases/periodic-callback/periodic-callback.html

## Project Structure

```
wasm-cancel/
├── README.md                           # This file
├── cases/
│   ├── terminate/                      # Example 1: worker.terminate()
│   │   ├── terminate-task.c
│   │   ├── terminate-task.html
│   │   ├── terminate-task.js
│   │   ├── terminate-worker.js
│   │   ├── build-terminate-task.sh
│   │   └── README.md
│   ├── shared-memory/                  # Example 2: SharedArrayBuffer + Atomics
│   │   ├── cancel-task.c
│   │   ├── cancel-task.html
│   │   ├── cancel-task.js
│   │   ├── cancel-worker.js
│   │   ├── build-cancel-task.sh
│   │   ├── server.py                   # Required for COOP/COEP headers
│   │   └── README.md
│   └── periodic-callback/              # Example 3: Yield-and-wait pattern
│       ├── periodic-callback.c
│       ├── periodic-callback.html
│       ├── periodic-callback-main.js
│       ├── periodic-callback-worker.js
│       ├── build-periodic-callback.sh
│       └── README.md
└── emsdk/                              # Emscripten SDK
```

## Which Example Should I Use?

### Use Worker Terminate if:
- You want the simplest possible implementation
- Instant cancellation is more important than cleanup
- Recreating the worker is acceptable
- You don't need to save partial results
- No special server headers are available

### Use Shared Memory + Atomics if:
- You need graceful cancellation with cleanup
- You can set COOP/COEP headers on your server
- Worker initialization is expensive (want to reuse)
- You need to save partial results before stopping
- You want cooperative cancellation

### Use Periodic Callback if:
- You need immediate cancellation response
- You prefer a fully event-driven architecture
- You want main thread to control every step
- Overhead from message passing is acceptable
- No special server headers are available

## Requirements

- Emscripten SDK (included in `emsdk/`)
- Modern web browser with:
  - Web Workers support
  - WebAssembly support
  - ES6+ JavaScript

## Browser Compatibility

### Worker Terminate & Periodic Callback
Works in all modern browsers without special headers:
- Chrome 57+, Firefox 52+, Safari 11+, Edge 16+

### Shared Memory + Atomics
Requires browsers with SharedArrayBuffer support AND server headers:
- Chrome 68+, Firefox 79+, Safari 15.2+, Edge 79+
- **Requires** `Cross-Origin-Opener-Policy: same-origin`
- **Requires** `Cross-Origin-Embedder-Policy: require-corp`

## Learn More

- [Emscripten Documentation](https://emscripten.org/)
- [Web Workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [WebAssembly MDN](https://developer.mozilla.org/en-US/docs/WebAssembly)

## License

MIT
