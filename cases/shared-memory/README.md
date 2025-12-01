# Cancel Task Example

This example demonstrates canceling a long-running WebAssembly task using Emscripten's `emscripten_set_main_loop`.

## How It Works

- Uses `emscripten_set_main_loop` to break the computation into periodic chunks
- Browser's event loop can process messages between chunks
- Worker can receive cancellation messages while the task runs
- When canceled, calls `emscripten_cancel_main_loop` to stop

## Files

- `cancel-task.c` - C code with main loop-based computation
- `cancel-task.html` - UI for starting/canceling tasks
- `cancel-task.js` - Main thread script
- `cancel-worker.js` - Web Worker that runs the WASM module
- `build-cancel-task.sh` - Build script

## Building

```bash
./build-cancel-task.sh
```

## Running

**Important:** This example requires a server with specific security headers because it uses SharedArrayBuffer. Use the provided `server.py`:

```bash
python3 server.py
```

This sets the required `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers.

Then open: `http://localhost:8000/cancel-task.html`

**Note:** The standard `python3 -m http.server` will NOT work with SharedArrayBuffer in modern browsers.

## Key Concepts

- **emscripten_set_main_loop**: Integrates C code with browser event loop
- **Event-driven execution**: Returns control to browser between iterations
- **Responsive cancellation**: Worker can process messages during execution
