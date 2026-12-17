import { db, type ChecklistItem } from '@/persistence/database';

export async function addChecklistItem(taskId: string, title: string): Promise<ChecklistItem> {
  const items = await db.checklists.where('taskId').equals(taskId).toArray();
  const order = items.length;
  const item: ChecklistItem = {
    id: crypto.randomUUID(),
    taskId,
    title: title.trim(),
    completed: false,
    order,
  };
  await db.checklists.add(item);
  return item;
}

export async function toggleChecklistItem(id: string): Promise<void> {
  const item = await db.checklists.get(id);
  if (!item) return;
  await db.checklists.update(id, { completed: !item.completed });
}

export async function deleteChecklistItem(id: string): Promise<void> {
  await db.checklists.delete(id);
}

export async function convertChecklistToTask(
  itemId: string,
  workspaceId: string
): Promise<void> {
  const item = await db.checklists.get(itemId);
  if (!item) return;
  await db.tasks.add({
    id: crypto.randomUUID(),
    workspaceId,
    title: item.title,
    status: 'inbox',
    priority: null,
    tags: [],
    actualFocusDuration: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  await db.checklists.delete(itemId);
}
