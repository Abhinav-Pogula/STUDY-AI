const { student } = require("../data/sampleData");
const db = require("../data/database");

const VALID_STATUSES = ["pending", "in-progress", "completed"];
const VALID_PRIORITIES = ["high", "medium", "low"];

// simulate variable DB/network latency between 200ms and 500ms
const simulateDelay = (ms) => {
  const delay = typeof ms === "number" ? ms : 200 + Math.floor(Math.random() * 301);
  return new Promise((resolve) => setTimeout(resolve, delay));
};

const getTaskById = async (id) => {
  if (!id || typeof id !== "string") {
    throw new Error("Valid task ID is required");
  }

  try {
    await simulateDelay();
    const existingTask = db.getTask(id);
    if (!existingTask) {
      throw new Error("Task not found");
    }
    return existingTask;
  } catch (error) {
    throw error;
  }
};

const createTask = async (taskData) => {
  if (!taskData || typeof taskData !== "object" || Array.isArray(taskData)) {
    throw new TypeError("Task data must be an object");
  }

  const { title, subject, status, priority, dueDate } = taskData;

  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Task title is required");
  }
  if (typeof subject !== "string" || !subject.trim()) {
    throw new Error("Task subject is required");
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }
  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw new Error(`Invalid priority: ${priority}`);
  }
  if (dueDate !== undefined && (typeof dueDate !== "string" || Number.isNaN(Date.parse(dueDate)))) {
    throw new Error("Invalid dueDate format");
  }

  try {
    await simulateDelay();
    const newTask = db.addTask({
      ...taskData,
      title: title.trim(),
      subject: subject.trim(),
    });
    return newTask;
  } catch (error) {
    throw error;
  }
};

const fetchStudentProfile = async (studentId) => {
  await simulateDelay();
  if (studentId !== student.id) {
    throw new Error("Student not found");
  }
  return { ...student, enrolledSubjects: [...student.enrolledSubjects] };
};

const fetchStudentTasks = async () => {
  await simulateDelay();
  return db.getAllTasks();
};

const fetchTaskStats = async () => {
  await simulateDelay();
  return db.getStats();
};

const getDashboardData = async (studentId) => {
  if (!studentId || typeof studentId !== "string") {
    throw new Error("Valid student ID is required");
  }

  try {
    const [profile, tasks, stats] = await Promise.all([
      fetchStudentProfile(studentId),
      fetchStudentTasks(),
      fetchTaskStats(),
    ]);

    return {
      student: profile,
      tasks,
      stats,
    };
  } catch (error) {
    throw error;
  }
};

const fetchWithTimeout = async (promise, ms) => {
  if (typeof ms !== "number" || ms <= 0) {
    throw new TypeError("Timeout duration must be a positive number");
  }

  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    // clear the timer so Node doesn't wait on an idle handle after completion
    clearTimeout(timer);
  }
};

module.exports = {
  simulateDelay,
  getTaskById,
  createTask,
  getDashboardData,
  fetchWithTimeout,
};
