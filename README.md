# WebAssembly Task Cancellation Examples

This repository demonstrates different approaches to cancel long-running WebAssembly tasks running in Web Workers.

## Examples

### 1. Cancel Task (Recommended)
Uses Emscripten's `emscripten_set_main_loop` to integrate with the browser's event loop.

**Location:** `examples/cancel-task/`

**Key Features:**
- Lower overhead
- Browser event loop integration  
- Periodic cancellation checks
- Good balance of performance and responsiveness

[View Example →](examples/cancel-task/)

### 2. Periodic Callback (Advanced)
Worker yields after each iteration and waits for main thread permission to continue.

**Location:** `examples/periodic-callback/`

**Key Features:**
- Maximum responsiveness
- Full event-driven architecture
- Higher message-passing overhead
- Immediate cancellation response

[View Example →](examples/periodic-callback/)

## Quick Start

1. **Build the examples:**
   ```bash
   cd examples/cancel-task
   ./build-cancel-task.sh
   
   cd ../periodic-callback
   ./build-periodic-callback.sh
   ```

2. **Start a web server:**
   ```bash
   # From project root
   python3 -m http.server 8000
   ```

3. **Open in browser:**
   - Main index: http://localhost:8000/
   - Cancel Task: http://localhost:8000/examples/cancel-task/cancel-task.html
   - Periodic Callback: http://localhost:8000/examples/periodic-callback/periodic-callback.html

## Project Structure

```
wasm-test/
├── index.html                          # Main landing page
├── README.md                           # This file
├── examples/
│   ├── cancel-task/                    # Example 1: Main loop approach
│   │   ├── cancel-task.c
│   │   ├── cancel-task.html
│   │   ├── cancel-task.js
│   │   ├── cancel-worker.js
│   │   ├── build-cancel-task.sh
│   │   └── README.md
│   └── periodic-callback/              # Example 2: Yield-and-wait approach
│       ├── periodic-callback.c
│       ├── periodic-callback.html
│       ├── periodic-callback-main.js
│       ├── periodic-callback-worker.js
│       ├── build-periodic-callback.sh
│       └── README.md
└── emsdk/                              # Emscripten SDK
```

## Which Example Should I Use?

### Use Cancel Task if:
- You want good performance with reasonable responsiveness
- You're comfortable with Emscripten's main loop API
- You want lower message-passing overhead
- You need periodic checks (e.g., every N iterations)

### Use Periodic Callback if:
- You need immediate cancellation response
- You prefer a fully event-driven architecture
- You want main thread to control every step
- Overhead from message passing is acceptable

## Requirements

- Emscripten SDK (included in `emsdk/`)
- Modern web browser with:
  - Web Workers support
  - WebAssembly support
  - ES6+ JavaScript

## Browser Compatibility

All examples work in modern browsers without special headers:
- Chrome 57+
- Firefox 52+
- Safari 11+
- Edge 16+

## Learn More

- [Emscripten Documentation](https://emscripten.org/)
- [Web Workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [WebAssembly MDN](https://developer.mozilla.org/en-US/docs/WebAssembly)

## License

MIT
