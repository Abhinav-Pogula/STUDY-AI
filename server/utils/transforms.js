const formatTaskResponse = (task) => {
  if (!task || typeof task !== "object") {
    return null;
  }

  const {
    id,
    title,
    subject,
    status,
    priority,
    dueDate,
    createdAt,
    updatedAt,
  } = task;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // only non-completed tasks with a past due date count as overdue
  const isOverdue =
    Boolean(dueDate) &&
    status !== "completed" &&
    new Date(`${dueDate}T00:00:00`) < today;

  const priorityLabel = priority?.toUpperCase() ?? "MEDIUM";
  const summary = `[${priorityLabel}] ${title ?? "Untitled"} (${subject ?? "General"}) - ${status ?? "pending"}`;

  return {
    id,
    title,
    subject,
    status,
    priority,
    dueDate: dueDate ?? null,
    createdAt: createdAt ?? null,
    updatedAt: updatedAt ?? null,
    isOverdue,
    summary,
  };
};

const formatTaskListResponse = (tasks, meta = {}) => {
  const data = Array.isArray(tasks) ? tasks.map(formatTaskResponse) : [];

  return {
    count: tasks?.length ?? 0,
    data,
    ...meta,
  };
};

const groupTasksBySubject = (tasks) => {
  if (!Array.isArray(tasks)) {
    return {};
  }

  return tasks.map(formatTaskResponse).reduce((groups, task) => {
    const subject = task?.subject ?? "Uncategorized";
    if (!groups[subject]) {
      groups[subject] = [];
    }
    groups[subject].push(task);
    return groups;
  }, {});
};

module.exports = {
  formatTaskResponse,
  formatTaskListResponse,
  groupTasksBySubject,
};
