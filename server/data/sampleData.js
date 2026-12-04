// sample student profile for testing
const student = Object.freeze({
  id: "stu_101",
  name: "Aarav Sharma",
  email: "aarav.sharma@cs.university.edu",
  enrolledSubjects: Object.freeze([
    "Data Structures",
    "Web Development",
    "Database Systems",
    "Operating Systems",
  ]),
  createdAt: "2026-08-18T09:30:00.000Z",
});

// freeze seed tasks so original data never changes
const tasks = Object.freeze(
  [
    {
      id: "task_1",
      title: "Implement binary search tree traversal",
      subject: "Data Structures",
      status: "completed",
      priority: "high",
      dueDate: "2026-11-28",
    },
    {
      id: "task_2",
      title: "Normalize ER diagram for library schema",
      subject: "Database Systems",
      status: "pending",
      priority: "high",
      dueDate: "2026-12-01",
    },
    {
      id: "task_3",
      title: "Fix responsive navbar in portfolio project",
      subject: "Web Development",
      status: "in-progress",
      priority: "medium",
      dueDate: "2026-12-02",
    },
    {
      id: "task_4",
      title: "Practice SQL join queries for lab exam",
      subject: "Database Systems",
      status: "in-progress",
      priority: "high",
      dueDate: "2026-12-06",
    },
    {
      id: "task_5",
      title: "Revise CPU scheduling algorithms",
      subject: "Operating Systems",
      status: "pending",
      priority: "medium",
      dueDate: "2026-12-10",
    },
    {
      id: "task_6",
      title: "Build REST routes for student notes app",
      subject: "Web Development",
      status: "pending",
      priority: "low",
      dueDate: "2026-12-14",
    },
  ].map((task) => Object.freeze(task))
);

function getTasksByStatus(tasks, status) {
  return tasks.filter((task) => task.status === status);
}

function getStudentSummary(student, tasks) {
  const completedCount = getTasksByStatus(tasks, "completed").length;
  return `${student.name} | Subjects: ${student.enrolledSubjects.length} | Total Tasks: ${tasks.length} | Completed: ${completedCount}`;
}

function getOverdueTasks(tasks) {
  // zero out the time so tasks due today don't get marked overdue
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks.filter((task) => {
    if (task.status === "completed") {
      return false;
    }

    // parse as local midnight to match today's date comparison
    const dueDate = new Date(`${task.dueDate}T00:00:00`);
    return dueDate < today;
  });
}

// quick check of all helper functions
console.log("Student Summary:");
console.log(getStudentSummary(student, tasks));

console.log("\nPending Tasks:");
console.log(getTasksByStatus(tasks, "pending"));

console.log("\nIn-Progress Tasks:");
console.log(getTasksByStatus(tasks, "in-progress"));

console.log("\nCompleted Tasks:");
console.log(getTasksByStatus(tasks, "completed"));

console.log("\nOverdue Tasks:");
console.log(getOverdueTasks(tasks));

module.exports = {
  student,
  tasks,
  getTasksByStatus,
  getStudentSummary,
  getOverdueTasks,
};
