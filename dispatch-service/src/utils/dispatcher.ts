import { prisma } from './db';
import { pingQueue } from './queue';

export async function findServersToDispatch() {
    try {
        /*
            Finds all servers whose nextPingAt time has passed, so they can be enqueued for a ping.
        */     
        const servers = await prisma.server.findMany({
            where: {
                nextPingAt: { lte: new Date() }
            }
        });

        /*
            Adds each server to the ping queue for processing.
            Each server's ID, URL, and user ID are passed to the job.
        */
        for (const server of servers) {
            await pingQueue.add('ping-server', {
                serverId: server.id,
                url: server.url,
                userId: server.userId
            }, {
                jobId: server.id // avoid duplicate job for same server
            });
        }
    } catch (error) {
        console.error('Error in dispatcher:', error);
    }
}
