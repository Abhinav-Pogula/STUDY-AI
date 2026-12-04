const assert = require("assert");
const { student, tasks: seedTasks } = require("./sampleData");
const db = require("./database");
const {
  formatTaskResponse,
  formatTaskListResponse,
  groupTasksBySubject,
} = require("../utils/transforms");

// seed data should stay frozen
assert.strictEqual(Object.isFrozen(student), true);
assert.strictEqual(Object.isFrozen(student.enrolledSubjects), true);
assert.strictEqual(Object.isFrozen(seedTasks), true);
assert.strictEqual(Object.isFrozen(seedTasks[0]), true);

// default singleton store starts with seeded tasks
assert.strictEqual(db.getAllTasks().length, seedTasks.length);

// isolated store for CRUD tests
const store = db.createDatabase(seedTasks);

// addTask with default status/priority
const created = store.addTask({
  title: "Review graph traversal notes",
  subject: "Data Structures",
  dueDate: "2026-12-12",
});
assert.strictEqual(created.id, "task-001");
assert.strictEqual(created.status, "pending");
assert.strictEqual(created.priority, "medium");
assert.ok(created.createdAt);

// mutating the returned object shouldn't affect stored task
created.title = "Mutated externally";
const fetched = store.getTask("task-001");
assert.strictEqual(fetched.title, "Review graph traversal notes");
assert.strictEqual(store.getTask("does-not-exist"), null);

// updateTask shouldn't overwrite id or mutate previous copy
const updated = store.updateTask("task-001", {
  id: "hacked-id",
  status: "completed",
  priority: "high",
});
assert.strictEqual(updated.id, "task-001");
assert.strictEqual(updated.status, "completed");
assert.strictEqual(updated.priority, "high");
assert.ok(updated.updatedAt);
assert.strictEqual(fetched.status, "pending");
assert.strictEqual(store.updateTask("missing", { status: "completed" }), null);

// deleteTask
assert.strictEqual(store.deleteTask("task-001"), true);
assert.strictEqual(store.deleteTask("task-001"), false);
assert.strictEqual(store.getTask("task-001"), null);

// getAllTasks with filter, sort, and limit
const filteredDb = store.getAllTasks({
  filter: { subject: "Database Systems", priority: "high" },
  sort: { by: "dueDate", order: "desc" },
  limit: 1,
});
assert.strictEqual(filteredDb.length, 1);
assert.strictEqual(filteredDb[0].id, "task_4");

assert.strictEqual(store.getAllTasks({ limit: 0 }).length, 0);

// getStats on seeded data and empty store
const stats = store.getStats();
assert.strictEqual(stats.totalTasks, 6);
assert.deepStrictEqual(stats.byStatus, { pending: 3, inProgress: 2, completed: 1 });
assert.deepStrictEqual(stats.byPriority, { high: 3, medium: 2, low: 1 });
assert.strictEqual(stats.completionRate, 16.7);
assert.strictEqual(stats.mostActiveSubject, "Database Systems");

const emptyStore = db.createDatabase([]);
assert.deepStrictEqual(emptyStore.getStats(), {
  totalTasks: 0,
  byStatus: { pending: 0, inProgress: 0, completed: 0 },
  byPriority: { high: 0, medium: 0, low: 0 },
  completionRate: 0,
  mostActiveSubject: null,
});

// transforms tests
const allTasks = store.getAllTasks();
const completedPastTask = formatTaskResponse(allTasks.find((t) => t.id === "task_1"));
const pendingPastTask = formatTaskResponse(allTasks.find((t) => t.id === "task_2"));
const upcomingTask = formatTaskResponse(allTasks.find((t) => t.id === "task_4"));

assert.strictEqual(completedPastTask.isOverdue, false);
assert.strictEqual(pendingPastTask.isOverdue, true);
assert.strictEqual(upcomingTask.isOverdue, false);
assert.strictEqual(
  pendingPastTask.summary,
  "[HIGH] Normalize ER diagram for library schema (Database Systems) - pending"
);
assert.strictEqual(formatTaskResponse(null), null);

const listResponse = formatTaskListResponse(allTasks, { page: 1, limit: 6 });
assert.strictEqual(listResponse.count, 6);
assert.strictEqual(listResponse.data.length, 6);
assert.strictEqual(listResponse.page, 1);
assert.strictEqual(listResponse.limit, 6);

const grouped = groupTasksBySubject(allTasks);
assert.strictEqual(grouped["Database Systems"].length, 2);
assert.strictEqual(grouped["Web Development"].length, 2);
assert.strictEqual(grouped["Data Structures"].length, 1);
assert.strictEqual(grouped["Operating Systems"].length, 1);
assert.strictEqual(grouped["Database Systems"][0].isOverdue, true);

console.log("\nAll database and transform tests passed!");
