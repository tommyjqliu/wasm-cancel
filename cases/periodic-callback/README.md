# Periodic Callback Example

This example demonstrates canceling a long-running WebAssembly task using a yield-and-wait pattern where the worker processes one iteration at a time and waits for permission to continue.

## How It Works

- Worker processes **one iteration** of heavy computation
- After each iteration, worker **yields** and sends progress to main thread
- Main thread receives progress and responds: "continue" or "cancel"
- Worker waits for response via `onmessage` before proceeding
- This keeps the worker event loop responsive

## Files

- `periodic-callback.c` - C code with single iteration function
- `periodic-callback.html` - UI for starting/canceling tasks
- `periodic-callback-main.js` - Main thread script
- `periodic-callback-worker.js` - Web Worker with yield-and-wait logic
- `build-periodic-callback.sh` - Build script

## Building

```bash
./build-periodic-callback.sh
```

## Running

Start a web server from the project root:
```bash
python3 -m http.server 8000
```

Then open: `http://localhost:8000/examples/periodic-callback/periodic-callback.html`

## Key Concepts

- **Yield-and-wait pattern**: Process one unit of work, then yield control
- **Message-driven continuation**: Main thread controls whether work continues
- **Event loop responsiveness**: Worker can receive messages between iterations
- **Immediate cancellation**: Responds within one iteration time

## Trade-offs

**Advantages:**
- Very responsive cancellation
- Worker remains fully event-driven
- Main thread has complete control

**Disadvantages:**
- Higher overhead from message passing
- More context switches between C and JavaScript
- Cannot optimize across iteration boundaries
