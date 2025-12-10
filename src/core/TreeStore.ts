import type { ItemId, TreeItem } from "./types";

/**
 * Высокопроизводительное хранилище для древовидных структур данных
 *
 * Оптимизации:
 * - Использует Map для O(1) доступа к элементам по ID
 * - Кэширует связи родитель-дети для быстрого получения потомков
 * - Минимизирует количество проходов по массиву
 */
export class TreeStore<T extends TreeItem = TreeItem> {
  private items: T[];
  private itemsMap: Map<ItemId, T>;
  private childrenMap: Map<ItemId, ItemId[]>;

  /**
   * Конструктор принимает массив элементов и строит индексы за O(n)
   */
  constructor(items: T[]) {
    this.items = items;
    this.itemsMap = new Map();
    this.childrenMap = new Map();

    this.buildIndexes();
  }

  /**
   * Построение индексов для быстрого доступа
   * Временная сложность: O(n)
   */
  private buildIndexes(): void {
    // Инициализация пустого массива детей для корневых элементов
    this.childrenMap.set(null as any, []);

    // Единственный проход по массиву для построения обоих индексов
    for (const item of this.items) {
      // Map для быстрого поиска элемента по ID
      this.itemsMap.set(item.id, item);

      // Map для быстрого получения детей родителя
      const parentId = item.parent;
      if (!this.childrenMap.has(parentId as any)) {
        this.childrenMap.set(parentId as any, []);
      }
      this.childrenMap.get(parentId as any)!.push(item.id);
    }
  }

  /**
   * Перестроение индексов после модификации данных
   */
  private rebuildIndexes(): void {
    this.itemsMap.clear();
    this.childrenMap.clear();
    this.buildIndexes();
  }

  /**
   * Возвращает изначальный массив элементов
   * Временная сложность: O(1)
   */
  getAll(): T[] {
    return this.items;
  }

  /**
   * Получить элемент по ID
   * Временная сложность: O(1)
   */
  getItem(id: ItemId): T | undefined {
    return this.itemsMap.get(id);
  }

  /**
   * Получить прямых потомков элемента
   * Временная сложность: O(k), где k - количество детей
   */
  getChildren(id: ItemId): T[] {
    const childrenIds = this.childrenMap.get(id) || [];
    return childrenIds
      .map((childId) => this.itemsMap.get(childId))
      .filter((item): item is T => item !== undefined);
  }

  /**
   * Получить всех потомков рекурсивно (все уровни вложенности)
   * Временная сложность: O(n) в худшем случае
   * Использует BFS (поиск в ширину) для обхода дерева
   */
  getAllChildren(id: ItemId): T[] {
    const result: T[] = [];
    const queue: ItemId[] = [id];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = this.getChildren(currentId);

      for (const child of children) {
        result.push(child);
        queue.push(child.id);
      }
    }

    return result;
  }

  /**
   * Получить цепочку родителей от элемента до корня
   * Порядок важен: [текущий элемент, родитель, прародитель, ..., корень]
   * Временная сложность: O(h), где h - высота дерева
   */
  getAllParents(id: ItemId): T[] {
    const result: T[] = [];
    let currentId: ItemId | null = id;

    while (currentId !== null) {
      const item = this.itemsMap.get(currentId);
      if (!item) break;

      result.push(item);
      currentId = item.parent;
    }

    return result;
  }

  /**
   * Добавить новый элемент в хранилище
   * Временная сложность: O(1)
   */
  addItem(item: T): void {
    // Проверка на дублирование ID
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Item with id ${item.id} already exists`);
    }

    // Добавление в массив
    this.items.push(item);

    // Обновление индексов
    this.itemsMap.set(item.id, item);

    const parentId = item.parent;
    if (!this.childrenMap.has(parentId as any)) {
      this.childrenMap.set(parentId as any, []);
    }
    this.childrenMap.get(parentId as any)!.push(item.id);
  }

  /**
   * Удалить элемент и всех его потомков
   * Временная сложность: O(k), где k - количество удаляемых элементов
   */
  removeItem(id: ItemId): void {
    // Получаем элемент для удаления
    const item = this.itemsMap.get(id);
    if (!item) {
      return; // Элемент не найден - ничего не делаем
    }

    // Получаем все ID для удаления (сам элемент + все потомки)
    const idsToRemove = new Set<ItemId>([id]);
    const allChildren = this.getAllChildren(id);
    allChildren.forEach((child) => idsToRemove.add(child.id));

    // Удаляем из массива
    this.items = this.items.filter((item) => !idsToRemove.has(item.id));

    // Перестраиваем индексы
    this.rebuildIndexes();
  }

  /**
   * Обновить существующий элемент
   * Временная сложность: O(1) если parent не изменился, O(n) если изменился
   */
  updateItem(updatedItem: T): void {
    const existingItem = this.itemsMap.get(updatedItem.id);
    if (!existingItem) {
      throw new Error(`Item with id ${updatedItem.id} not found`);
    }

    // Проверяем, изменился ли parent
    const parentChanged = existingItem.parent !== updatedItem.parent;

    // Находим индекс в массиве и обновляем
    const index = this.items.findIndex((item) => item.id === updatedItem.id);
    if (index !== -1) {
      this.items[index] = updatedItem;
    }

    // Если parent изменился, нужно перестроить индексы
    if (parentChanged) {
      this.rebuildIndexes();
    } else {
      // Просто обновляем в itemsMap
      this.itemsMap.set(updatedItem.id, updatedItem);
    }
  }
}
