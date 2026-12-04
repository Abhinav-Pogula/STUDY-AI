const { tasks: seedTasks } = require("./sampleData");
const { createTaskIdGenerator, sortTasks } = require("../utils/taskUtils");

const createDatabase = (initialTasks = []) => {
  if (!Array.isArray(initialTasks)) {
    throw new TypeError("initialTasks must be an array");
  }

  // copy seed records so internal store stays separate from frozen seed data
  let store = initialTasks.map((task) => ({ ...task }));
  const generateId = createTaskIdGenerator("task");

  const addTask = (task) => {
    if (!task || typeof task !== "object" || Array.isArray(task)) {
      throw new TypeError("task must be an object");
    }

    const {
      title,
      subject,
      status = "pending",
      priority = "medium",
      dueDate,
    } = task;

    if (!title || !subject) {
      throw new Error("title and subject are required");
    }

    let id = generateId();
    while (store.some((item) => item.id === id)) {
      id = generateId();
    }

    const newTask = {
      ...task,
      id,
      title,
      subject,
      status,
      priority,
      dueDate,
      createdAt: new Date().toISOString(),
    };

    store = [...store, newTask];
    return { ...newTask };
  };

  const getTask = (id) => {
    const found = store.find((task) => task.id === id);
    return found ? { ...found } : null;
  };

  const updateTask = (id, updates) => {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      throw new TypeError("updates must be an object");
    }

    const existingTask = store.find((task) => task.id === id);
    if (!existingTask) {
      return null;
    }

    // avoid mutating stored task directly
    const updatedTask = {
      ...existingTask,
      ...updates,
      id: existingTask.id,
      updatedAt: new Date().toISOString(),
    };

    store = store.map((task) => (task.id === id ? updatedTask : task));
    return { ...updatedTask };
  };

  const deleteTask = (id) => {
    const previousLength = store.length;
    store = store.filter((task) => task.id !== id);
    return store.length < previousLength;
  };

  const getAllTasks = ({ filter, sort, limit } = {}) => {
    let result = store.filter((task) => {
      if (filter?.status && task.status !== filter.status) {
        return false;
      }
      if (filter?.subject && task.subject !== filter.subject) {
        return false;
      }
      if (filter?.priority && task.priority !== filter.priority) {
        return false;
      }
      return true;
    });

    if (sort?.by || sort?.order) {
      result = sortTasks(result, sort?.by ?? "dueDate", sort?.order ?? "asc");
    }

    if (typeof limit === "number") {
      result = result.slice(0, limit);
    }

    return result.map((task) => ({ ...task }));
  };

  const getStats = () => {
    const summary = store.reduce(
      (acc, task) => {
        if (task.status === "pending") {
          acc.byStatus.pending += 1;
        } else if (task.status === "in-progress") {
          acc.byStatus.inProgress += 1;
        } else if (task.status === "completed") {
          acc.byStatus.completed += 1;
        }

        if (task.priority in acc.byPriority) {
          acc.byPriority[task.priority] += 1;
        }

        if (task.subject) {
          acc.subjectCounts[task.subject] = (acc.subjectCounts[task.subject] ?? 0) + 1;
        }

        return acc;
      },
      {
        byStatus: { pending: 0, inProgress: 0, completed: 0 },
        byPriority: { high: 0, medium: 0, low: 0 },
        subjectCounts: {},
      }
    );

    const totalTasks = store.length;
    const completionRate = totalTasks
      ? Number(((summary.byStatus.completed / totalTasks) * 100).toFixed(1))
      : 0;

    const subjectEntries = Object.entries(summary.subjectCounts);
    const mostActiveSubject = subjectEntries.length
      ? subjectEntries.reduce((top, current) => (current[1] > top[1] ? current : top))[0]
      : null;

    return {
      totalTasks,
      byStatus: summary.byStatus,
      byPriority: summary.byPriority,
      completionRate,
      mostActiveSubject,
    };
  };

  return {
    addTask,
    getTask,
    updateTask,
    deleteTask,
    getAllTasks,
    getStats,
  };
};

// default seeded store instance
const db = createDatabase(seedTasks);

module.exports = {
  createDatabase,
  ...db,
};
