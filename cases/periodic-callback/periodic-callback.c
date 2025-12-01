#include <emscripten.h>
#include <stdio.h>
#include <stdbool.h>

// Callback function type - worker calls this to ask if it should continue
typedef bool (*ShouldContinueCallback)(int current, int total);

// Process one iteration of work
EMSCRIPTEN_KEEPALIVE
int process_one_iteration(int iteration_num) {
    printf("Processing iteration %d\n", iteration_num);
    
    volatile double sum = 0; // volatile prevents optimization
    
    // Simulate heavy computation
    for (int j = 0; j < 100000000; j++) {
        sum += (j * 0.123) / (j + 1.0);
    }
    
    printf("Completed iteration %d, sum: %f\n", iteration_num, sum);
    return 0; // Success
}
