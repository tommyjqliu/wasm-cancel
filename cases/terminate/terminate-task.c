#include <emscripten.h>
#include <stdio.h>
#include <math.h>

// Simulate heavy computation
static double heavy_computation(unsigned int x) {
    double result = 0.0;
    for (int j = 0; j < 1000; j++) {
        result += sqrt((double)(x + j)) * sin((double)(x + j));
    }
    return result;
}

// Long running task - no cancel checks needed since we'll terminate the worker
EMSCRIPTEN_KEEPALIVE
int long_running_task(unsigned int iterations) {
    printf("Starting long running task with %u iterations\n", iterations);
    
    double total = 0.0;
    for (unsigned int i = 0; i < iterations; i++) {
        // No cancel check - worker will be terminated forcefully
        total += heavy_computation(i);
        
        // Report progress every 100,000 iterations
        if (i % 100000 == 0 && i > 0) {
            printf("Progress: %u/%u iterations (%.1f%%)\n", 
                   i, iterations, (i * 100.0) / iterations);
        }
    }
    
    printf("Task completed! Result: %f\n", total);
    return 42;
}
