import 'dotenv/config';
import { initializeQueue, closeQueue } from './utils/queue';
import { scaleWorkers } from './utils/scaler';
import { listRunningWorkers, isWorkerRunning, stopWorker } from './utils/docker';

const SCALE_CHECK_INTERVAL = process.env.SCALE_CHECK_INTERVAL || '60000';

const startScalingService = async () => {
    await scaleWorkers();
    setInterval(scaleWorkers, parseInt(SCALE_CHECK_INTERVAL));
};

const cleanup = async () => {
    await closeQueue();
    const workers = await listRunningWorkers();
    for (const w of workers.filter(w => isWorkerRunning(w.state))) {
        await stopWorker(w);
    }
};

['SIGTERM', 'SIGINT'].forEach(sig => {
    process.on(sig, async () => {
        await cleanup();
        process.exit(0);
    });
});

process.on('uncaughtException', async err => {
    await cleanup();
    process.exit(1);
});

process.on('unhandledRejection', async (reason, p) => {
    await cleanup();
    process.exit(1);
});

(async () => {
    if (!(await initializeQueue())) {
        console.error('Failed to initialize queue');
        process.exit(1);
    }
    await startScalingService();
})();
