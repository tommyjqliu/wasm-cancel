#!/bin/bash

# Build script for cancelable task WASM demo with SharedArrayBuffer

echo "Building cancel-task.c to WebAssembly..."

# Source the emsdk environment if not already activated
if ! command -v emcc &> /dev/null; then
    if [ -f "../../emsdk/emsdk_env.sh" ]; then
        source ../../emsdk/emsdk_env.sh
    else
        echo "Error: emcc not found. Please activate emsdk first:"
        echo "  source ../../emsdk/emsdk_env.sh"
        exit 1
    fi
fi

# Compile the C code to WASM
# -s ENVIRONMENT='web,worker' allows the module to work in both contexts
# -s ALLOW_MEMORY_GROWTH allows malloc to work properly
# -s EXPORTED_RUNTIME_METHODS exports necessary runtime methods
# Note: We don't need pthread for this since we're using SharedArrayBuffer from JS
emcc cancel-task.c \
    -o cancel-task.js \
    -s EXPORTED_FUNCTIONS='["_long_running_task"]' \
    -s EXPORTED_RUNTIME_METHODS='["ccall","cwrap"]' \
    -s MODULARIZE=0 \
    -s EXPORT_ES6=0 \
    -s ENVIRONMENT='web,worker' \
    -s ALLOW_MEMORY_GROWTH=1 \
    -O3

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "Generated files:"
    echo "  - cancel-task.js"
    echo "  - cancel-task.wasm"
    echo ""
    echo "To run the demo:"
    echo "  1. Start a local server (e.g., python3 -m http.server 8000)"
    echo "  2. Open cancel-task.html in your browser"
    echo ""
    echo "Architecture:"
    echo "  - Main thread creates SharedArrayBuffer with cancel flag"
    echo "  - Worker receives SharedArrayBuffer and runs WASM task"
    echo "  - WASM calls JS function to check SharedArrayBuffer (Atomics.load)"
    echo "  - Main thread sets cancel flag (Atomics.store)"
else
    echo "❌ Build failed!"
    exit 1
fi
