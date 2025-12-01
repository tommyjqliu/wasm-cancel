#include <emscripten.h>
#include <stdbool.h>
#include <stdio.h>

// Console.log from C
EM_JS(void, js_log, (const char* msg), {
    console.log(UTF8ToString(msg));
});

// This JS function checks the SharedArrayBuffer cancel flag
// The worker will implement this to read from SharedArrayBuffer using Atomics
EM_JS(bool, js_check_cancel_flag, (), {
    // This will be implemented by the worker JS code
    // It checks the SharedArrayBuffer + Atomics variable
    if (typeof checkCancelFlag === 'function') {
        return checkCancelFlag();
    }
    return false;
});

void heavy_computation(int iteration) {
    // Simulate expensive computation
    int x = 0;
    for (int i = 0; i < 1000; i++) {
        x ^= i;
    }
}

EMSCRIPTEN_KEEPALIVE
int long_running_task(unsigned int iterations) {
    char msg[100];
    snprintf(msg, sizeof(msg), "Starting long task with %u iterations", iterations);
    js_log(msg);
    
    for (unsigned int i = 0; i < iterations; i++) {
        // Check for cancellation every 10,000 iterations by calling JS function
        if (i % 10000 == 0) {
            // Call worker JS function which checks SharedArrayBuffer + Atomics
            if (js_check_cancel_flag()) {
                snprintf(msg, sizeof(msg), "Task canceled at iteration %u", i);
                js_log(msg);
                return -1; // Canceled
            }
        }
        heavy_computation(i);
    }
    
    js_log("Task completed successfully!");
    return 42; // Success
}
