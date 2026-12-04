const filterTasks = (tasks, criteria = () => true) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("tasks must be an array");
  }
  if (typeof criteria !== "function") {
    throw new TypeError("criteria must be a function");
  }

  return tasks.filter(criteria);
};

// map priority labels to numbers for sorting
const PRIORITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

const sortTasks = (tasks, key = "dueDate", order = "asc") => {
  if (!Array.isArray(tasks)) {
    throw new Error("tasks must be an array");
  }

  const validKeys = ["priority", "dueDate", "title"];
  if (!validKeys.includes(key)) {
    throw new Error(`Unsupported sort key: ${key}`);
  }

  if (order !== "asc" && order !== "desc") {
    throw new Error(`Invalid sort order: ${order}`);
  }

  const direction = order === "asc" ? 1 : -1;

  return [...tasks].sort((a, b) => {
    if (key === "priority") {
      const rankA = PRIORITY_RANK[a.priority] || 0;
      const rankB = PRIORITY_RANK[b.priority] || 0;
      return (rankA - rankB) * direction;
    }

    if (key === "dueDate") {
      return (new Date(a.dueDate) - new Date(b.dueDate)) * direction;
    }

    return a.title.localeCompare(b.title) * direction;
  });
};

const createTaskIdGenerator = (prefix = "task") => {
  let counter = 0;

  return () => {
    counter += 1;
    const paddedNumber = String(counter).padStart(3, "0");
    return `${prefix}-${paddedNumber}`;
  };
};

const taskStats = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new TypeError("tasks must be an array");
  }

  const stats = {
    byStatus: { pending: 0, inProgress: 0, completed: 0 },
    byPriority: { high: 0, medium: 0, low: 0 },
  };

  for (const task of tasks) {
    if (task.status === "pending") {
      stats.byStatus.pending += 1;
    } else if (task.status === "in-progress") {
      stats.byStatus.inProgress += 1;
    } else if (task.status === "completed") {
      stats.byStatus.completed += 1;
    }

    if (task.priority in stats.byPriority) {
      stats.byPriority[task.priority] += 1;
    }
  }

  return stats;
};

const formatTaskForDisplay = (task) => {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    throw new TypeError("task must be a non-null object");
  }

  const requiredFields = ["title", "subject", "status", "priority", "dueDate"];
  for (const field of requiredFields) {
    if (!task[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  return `[${task.priority.toUpperCase()}] ${task.title} (${task.subject}) - ${task.status} | Due: ${task.dueDate}`;
};

const createTaskLogger = () => {
  const logs = [];

  return {
    log: (action, taskTitle) => {
      logs.push({
        action,
        taskTitle,
        timestamp: new Date().toISOString(),
      });
    },
    getHistory: () => {
      // return a copy so callers can't mutate the log array
      return [...logs];
    },
  };
};

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
};
