export interface QueueCounts {
  active: number;
  waiting: number;
  completed: number;
  failed: number;
  delayed: number;
}

export interface QueueStats {
  queues: {
    email: QueueCounts;
    export: QueueCounts;
    transform: QueueCounts;
  };
}
