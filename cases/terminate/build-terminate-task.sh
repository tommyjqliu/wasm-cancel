#!/bin/bash

# Build the terminate task example
# This compiles C to WebAssembly

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Find emcc (check if emsdk is activated)
if ! command -v emcc &> /dev/null; then
    echo "Error: emcc not found. Please activate emsdk first:"
    echo "  source ../../emsdk/emsdk_env.sh"
    exit 1
fi

echo "Building terminate-task.c..."

emcc terminate-task.c \
    -o terminate-task.js \
    -s EXPORTED_FUNCTIONS='["_long_running_task"]' \
    -s EXPORTED_RUNTIME_METHODS='["ccall","cwrap"]' \
    -s ALLOW_MEMORY_GROWTH=1 \
    -O2

if [ $? -eq 0 ]; then
    echo "✓ Build successful!"
    echo "  Generated: terminate-task.js"
    echo "  Generated: terminate-task.wasm"
else
    echo "✗ Build failed"
    exit 1
fi
