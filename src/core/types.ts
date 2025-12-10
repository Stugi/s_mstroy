/**
 * Тип для ID элемента - может быть числом или строкой
 */
export type ItemId = number | string;

/**
 * Базовый интерфейс для элемента дерева
 * Поддерживает произвольные дополнительные поля
 */
export interface TreeItem {
  id: ItemId;
  parent: ItemId | null;
  [key: string]: any;
}

/**
 * Интерфейс для внутреннего использования с типизированными дополнительными полями
 */
export type TreeItemData<T extends Record<string, any> = Record<string, any>> =
  {
    id: ItemId;
    parent: ItemId | null;
  } & T;
