const assert = require("assert");
const { tasks } = require("../data/sampleData");
const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger,
} = require("./taskUtils");

// filterTasks tests
const highPriority = filterTasks(tasks, (t) => t.priority === "high");
assert.strictEqual(highPriority.length, 3);
assert.ok(highPriority.every((t) => t.priority === "high"));

const allByDefault = filterTasks(tasks);
assert.strictEqual(allByDefault.length, tasks.length);
assert.notStrictEqual(allByDefault, tasks);

let threw = false;
try {
  filterTasks("not-an-array");
} catch (err) {
  threw = err instanceof TypeError;
}
assert.strictEqual(threw, true, "filterTasks should throw TypeError for non-array");

threw = false;
try {
  filterTasks(tasks, "not-a-function");
} catch (err) {
  threw = err instanceof TypeError;
}
assert.strictEqual(threw, true, "filterTasks should throw TypeError for non-function criteria");

// sortTasks tests
const originalIds = tasks.map((t) => t.id);

const byDueDateAsc = sortTasks(tasks);
assert.deepStrictEqual(
  byDueDateAsc.map((t) => t.dueDate),
  ["2026-11-28", "2026-12-01", "2026-12-02", "2026-12-06", "2026-12-10", "2026-12-14"]
);

const byPriorityDesc = sortTasks(tasks, "priority", "desc");
assert.strictEqual(byPriorityDesc[0].priority, "high");
assert.strictEqual(byPriorityDesc[byPriorityDesc.length - 1].priority, "low");

const byPriorityAsc = sortTasks(tasks, "priority", "asc");
assert.strictEqual(byPriorityAsc[0].priority, "low");
assert.strictEqual(byPriorityAsc[byPriorityAsc.length - 1].priority, "high");

const byTitleAsc = sortTasks(tasks, "title", "asc");
assert.strictEqual(byTitleAsc[0].title, "Build REST routes for student notes app");

// make sure original array wasn't modified
assert.deepStrictEqual(tasks.map((t) => t.id), originalIds);

threw = false;
try {
  sortTasks(null, "dueDate", "asc");
} catch (err) {
  threw = err instanceof Error;
}
assert.strictEqual(threw, true, "sortTasks should throw for non-array tasks");

threw = false;
try {
  sortTasks(tasks, "subject", "asc");
} catch (err) {
  threw = err instanceof Error;
}
assert.strictEqual(threw, true, "sortTasks should throw for unsupported key");

threw = false;
try {
  sortTasks(tasks, "title", "random");
} catch (err) {
  threw = err instanceof Error;
}
assert.strictEqual(threw, true, "sortTasks should throw for invalid order");

// createTaskIdGenerator tests
const nextTaskId = createTaskIdGenerator();
assert.strictEqual(nextTaskId(), "task-001");
assert.strictEqual(nextTaskId(), "task-002");
assert.strictEqual(nextTaskId(), "task-003");

const nextNoteId = createTaskIdGenerator("note");
assert.strictEqual(nextNoteId(), "note-001");
assert.strictEqual(nextNoteId(), "note-002");
assert.strictEqual(nextTaskId(), "task-004");

// taskStats tests
const stats = taskStats(tasks);
assert.deepStrictEqual(stats, {
  byStatus: { pending: 3, inProgress: 2, completed: 1 },
  byPriority: { high: 3, medium: 2, low: 1 },
});

assert.deepStrictEqual(taskStats([]), {
  byStatus: { pending: 0, inProgress: 0, completed: 0 },
  byPriority: { high: 0, medium: 0, low: 0 },
});

threw = false;
try {
  taskStats({});
} catch (err) {
  threw = err instanceof TypeError;
}
assert.strictEqual(threw, true, "taskStats should throw TypeError for non-array");

// formatTaskForDisplay tests
const formatted = formatTaskForDisplay(tasks[0]);
assert.strictEqual(
  formatted,
  "[HIGH] Implement binary search tree traversal (Data Structures) - completed | Due: 2026-11-28"
);

for (const badInput of [null, "hello", [], { title: "Only title" }]) {
  threw = false;
  try {
    formatTaskForDisplay(badInput);
  } catch (err) {
    threw = err instanceof Error;
  }
  assert.strictEqual(threw, true, "formatTaskForDisplay should throw for invalid task input");
}

// createTaskLogger tests
const logger = createTaskLogger();
logger.log("created", "Implement binary search tree traversal");
logger.log("completed", "Implement binary search tree traversal");

const historyCopy = logger.getHistory();
assert.strictEqual(historyCopy.length, 2);
assert.strictEqual(historyCopy[0].action, "created");
assert.strictEqual(historyCopy[1].action, "completed");
assert.ok(!Number.isNaN(Date.parse(historyCopy[0].timestamp)));

// mutating the returned copy shouldn't affect internal state
historyCopy.push({ action: "fake", taskTitle: "Fake", timestamp: "now" });
assert.strictEqual(logger.getHistory().length, 2);

const otherLogger = createTaskLogger();
assert.strictEqual(otherLogger.getHistory().length, 0);

console.log("\nAll taskUtils tests passed!");
