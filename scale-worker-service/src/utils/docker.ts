import Docker from 'dockerode';
import { randomUUID } from 'crypto';

// Connect to the local Docker socket
const docker = new Docker({ socketPath: '/var/run/docker.sock' });
const WORKER_IMAGE = process.env.WORKER_IMAGE || 'heimdall-worker:latest';

export interface WorkerContainer {
    id: string;
    name: string;
    created: Date;
    state?: string;
}

export const isWorkerRunning = (state?: string): boolean => state === 'running';

// List all worker containers (running or stopped)
export const listRunningWorkers = async (): Promise<WorkerContainer[]> => {
    const containers = await docker.listContainers({ all: true });

    return containers
        .filter(c => c.Names.some(name => name.includes('/worker-')))
        .map(c => ({
            id: c.Id,
            name: c.Names[0].replace(/^\//, ''),
            created: new Date(c.Created * 1000),
            state: c.State // "running" | "exited" | "created" | ...
        }));
};

// Remove stopped/exited worker containers so they don't accumulate
export const cleanupStoppedWorkers = async () => {
    const containers = await docker.listContainers({ all: true });
    for (const c of containers.filter(c =>
        c.Names.some(name => name.includes('/worker-')) && !isWorkerRunning(c.State)
    )) {
        await docker.getContainer(c.Id).remove({ force: true });
    }
};

// Start a worker container
export const startWorker = async () => {
    const name = `worker-${randomUUID()}`;
    const container = await docker.createContainer({
        Image: WORKER_IMAGE,
        name,
        HostConfig: {
            RestartPolicy: { Name: 'unless-stopped' }
        }
    });
    await container.start();
};

// Force remove a worker container
export const stopWorker = async (worker: WorkerContainer) => {
    const container = docker.getContainer(worker.id);
    await container.remove({ force: true });
    console.log(`[${new Date().toISOString()}] Stopped worker: ${worker.name}`);
};
