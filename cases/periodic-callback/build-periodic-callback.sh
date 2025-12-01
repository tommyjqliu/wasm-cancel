#!/bin/bash

# Build script for periodic callback example

echo "Building periodic-callback.c with Emscripten..."

# Activate emsdk environment if not already activated
if ! command -v emcc &> /dev/null; then
    if [ -f "../../emsdk/emsdk_env.sh" ]; then
        source ../../emsdk/emsdk_env.sh
    else
        echo "Error: emcc not found. Please activate emsdk first:"
        echo "  source ../../emsdk/emsdk_env.sh"
        exit 1
    fi
fi

# Compile with Emscripten
emcc periodic-callback.c \
  -o periodic-callback.js \
  -s EXPORTED_FUNCTIONS='["_process_one_iteration"]' \
  -s EXPORTED_RUNTIME_METHODS='["ccall", "cwrap"]' \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s MODULARIZE=1 \
  -s EXPORT_NAME='createModule' \
  -O2

echo "Build complete! Files generated:"
echo "  - periodic-callback.js"
echo "  - periodic-callback.wasm"
