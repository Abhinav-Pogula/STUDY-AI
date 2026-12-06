import { apiClient } from "./api.js";

export async function getTasks() {
  return apiClient("/tasks");
}

export async function createTask(data) {
  return apiClient("/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTask(id, data) {
  if (!id) {
    throw new Error("Task ID is required");
  }

  return apiClient(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteTask(id) {
  if (!id) {
    throw new Error("Task ID is required");
  }

  return apiClient(`/tasks/${id}`, {
    method: "DELETE",
  });
}
