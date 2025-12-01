// Main thread script for periodic callback example

let worker = null;
let startTime = null;
let shouldContinue = true; // Main thread decides if worker should continue

// UI elements
const startButton = document.getElementById('startButton');
const cancelButton = document.getElementById('cancelButton');
const statusDiv = document.getElementById('status');
const progressDiv = document.getElementById('progress');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const resultDiv = document.getElementById('result');
const iterationsInput = document.getElementById('iterations');

// Initialize worker
function initWorker() {
  worker = new Worker('periodic-callback-worker.js');
  
  worker.onmessage = function(e) {
    const { type, current, total, percentage, result, message } = e.data;
    
    switch (type) {
      case 'ready':
        updateStatus('Worker ready. Click "Start Task" to begin.');
        startButton.disabled = false;
        break;
        
      case 'started':
        startTime = performance.now();
        shouldContinue = true;
        updateStatus('Task running... Worker yields to main thread after each iteration.');
        progressDiv.style.display = 'block';
        startButton.disabled = true;
        cancelButton.disabled = false;
        resultDiv.textContent = '';
        break;
        
      case 'progress':
        // Update progress bar and text
        progressBar.style.width = percentage + '%';
        progressText.textContent = `Progress: ${current} / ${total} (${percentage}%)`;
        
        // Worker completed one iteration and is asking: should I continue?
        if (shouldContinue) {
          // Tell worker to continue with next iteration
          worker.postMessage({ type: 'continue' });
        } else {
          // Tell worker to stop
          worker.postMessage({ type: 'cancel' });
        }
        break;
        
      case 'completed':
        const elapsedTime = ((performance.now() - startTime) / 1000).toFixed(2);
        updateStatus('Task completed successfully!');
        resultDiv.textContent = `✓ Completed ${result} iterations in ${elapsedTime} seconds`;
        resultDiv.className = 'result success';
        resetUI();
        break;
        
      case 'canceled':
        const cancelTime = ((performance.now() - startTime) / 1000).toFixed(2);
        updateStatus('Task was canceled.');
        resultDiv.textContent = `✗ Task canceled after ${cancelTime} seconds`;
        resultDiv.className = 'result canceled';
        resetUI();
        break;
        
      case 'error':
        updateStatus('Error occurred');
        resultDiv.textContent = `✗ Error: ${message}`;
        resultDiv.className = 'result error';
        resetUI();
        break;
    }
  };
  
  worker.onerror = function(error) {
    updateStatus('Worker error');
    resultDiv.textContent = `✗ Worker error: ${error.message}`;
    resultDiv.className = 'result error';
    resetUI();
  };
}

function updateStatus(text) {
  statusDiv.textContent = text;
}

function resetUI() {
  startButton.disabled = false;
  cancelButton.disabled = true;
  progressBar.style.width = '0%';
}

function startTask() {
  const iterations = parseInt(iterationsInput.value) || 100;
  if (iterations < 1 || iterations > 1000) {
    alert('Please enter a value between 1 and 1000');
    return;
  }
  
  worker.postMessage({
    type: 'start',
    iterations: iterations
  });
}

function cancelTask() {
  updateStatus('Canceling task...');
  shouldContinue = false; // Set flag - worker will be told to cancel on next progress
  cancelButton.disabled = true;
}

// Event listeners
startButton.addEventListener('click', startTask);
cancelButton.addEventListener('click', cancelTask);

// Initialize on page load
initWorker();
