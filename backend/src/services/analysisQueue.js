const queue = [];
let isProcessing = false;

async function processQueue() {
  if (isProcessing || queue.length === 0) return;
  isProcessing = true;

  while (queue.length > 0) {
    const job = queue.shift();
    try {
      await job();
    } catch (err) {
      console.error('Queue job failed:', err);
    }
  }

  isProcessing = false;
}

function addToQueue(fn) {
  queue.push(fn);
  processQueue();
}

module.exports = { addToQueue };