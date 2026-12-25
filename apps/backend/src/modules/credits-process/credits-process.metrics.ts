import client from 'prom-client';

// Everything goes to the default registry, which /metrics serves
client.collectDefaultMetrics();

// 1. API Latency Histogram
export const creditsProcessDuration = new client.Histogram({
  name: 'credits_process_duration_seconds',
  help: 'Duration of credits processing in seconds',
  labelNames: ['method', 'status', 'mode'], // mode: 'sync' | 'async'
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});

// 2. Total Requests Counter
export const creditsProcessTotal = new client.Counter({
  name: 'credits_process_total',
  help: 'Total number of credits process requests',
  labelNames: ['method', 'status'],
});

// 3. Error Counter
export const creditsProcessErrors = new client.Counter({
  name: 'credits_process_errors_total',
  help: 'Total number of credits process errors',
  labelNames: ['method', 'error_type'],
});

// 4. Batch Size Histogram
export const creditsBatchSize = new client.Histogram({
  name: 'credits_batch_size',
  help: 'Size of credit process batches',
  buckets: [1, 5, 10, 20, 50, 100],
});

// 5. Active Circuit Breakers
export const circuitBreakerStatus = new client.Gauge({
  name: 'credits_circuit_breaker_status',
  help: 'Status of circuit breakers (0=closed/healthy, 1=open/broken)',
  labelNames: ['service'],
});
