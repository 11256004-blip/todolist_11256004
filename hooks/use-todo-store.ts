import { useSyncExternalStore } from "react";

export type CategoryId = "personal" | "work" | "home" | "ideas";

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
  color: string;
}

export interface TodoTask {
  id: string;
  title: string;
  note: string;
  categoryId: CategoryId;
  color: string;
  done: boolean;
  createdAt: number;
}

const CATEGORIES: Category[] = [
  { id: "personal", name: "個人", emoji: "👤", color: "#FF6B6B" },
  { id: "work", name: "工作", emoji: "💼", color: "#4D96FF" },
  { id: "home", name: "家庭", emoji: "🏠", color: "#6BCB77" },
  { id: "ideas", name: "靈感", emoji: "✨", color: "#FFB703" },
];

let state: { tasks: TodoTask[] } = {
  tasks: [
    {
      id: "task-1",
      title: "買晚餐食材",
      note: "順路去超市補貨",
      categoryId: "home",
      color: "#6BCB77",
      done: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 4,
    },
    {
      id: "task-2",
      title: "整理本週報告",
      note: "先完成圖表，再補結論",
      categoryId: "work",
      color: "#4D96FF",
      done: true,
      createdAt: Date.now() - 1000 * 60 * 60 * 10,
    },
    {
      id: "task-3",
      title: "想一個 Side Project 點子",
      note: "先寫三個關鍵字",
      categoryId: "ideas",
      color: "#FFB703",
      done: false,
      createdAt: Date.now() - 1000 * 60 * 25,
    },
  ],
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function updateState(next: { tasks: TodoTask[] }) {
  state = next;
  emit();
}

function normalizeColor(color: string) {
  return color.startsWith("#") ? color : "#4D96FF";
}

function createTaskId() {
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useTodoStore() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

export function getCategories() {
  return CATEGORIES;
}

export function addTask(input: {
  title: string;
  note: string;
  categoryId: CategoryId;
  color: string;
}) {
  const task: TodoTask = {
    id: createTaskId(),
    title: input.title.trim(),
    note: input.note.trim(),
    categoryId: input.categoryId,
    color: normalizeColor(input.color),
    done: false,
    createdAt: Date.now(),
  };

  updateState({ tasks: [task, ...state.tasks] });
}

export function updateTask(
  id: string,
  input: Partial<
    Pick<TodoTask, "title" | "note" | "categoryId" | "color" | "done">
  >,
) {
  updateState({
    tasks: state.tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            ...input,
            color: input.color ? normalizeColor(input.color) : task.color,
          }
        : task,
    ),
  });
}

export function toggleTask(id: string) {
  updateTask(id, { done: !state.tasks.find((task) => task.id === id)?.done });
}

export function deleteTask(id: string) {
  updateState({ tasks: state.tasks.filter((task) => task.id !== id) });
}

export function getCategoryById(categoryId: CategoryId) {
  return (
    CATEGORIES.find((category) => category.id === categoryId) ?? CATEGORIES[0]
  );
}
