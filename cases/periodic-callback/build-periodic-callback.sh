#!/bin/bash

# Build script for periodic callback example

echo "Building periodic-callback.c with Emscripten..."

# Activate emsdk environment
source ./emsdk/emsdk_env.sh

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
