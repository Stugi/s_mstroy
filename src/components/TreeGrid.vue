<template>
  <div class="tree-grid-container">
    <ag-grid-vue
      :columnDefs="columnDefs"
      :rowData="rowData"
      :defaultColDef="defaultColDef"
      :autoGroupColumnDef="autoGroupColumnDef"
      :treeData="true"
      :animateRows="true"
      :groupDefaultExpanded="-1"
      :getDataPath="getDataPath"
      class="ag-theme-alpine"
      style="width: 100%; height: 600px"
      @grid-ready="onGridReady"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { AgGridVue } from "ag-grid-vue3";
import type { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { TreeStore } from "../core/TreeStore";
import type { TreeItem } from "../core/types";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

interface Props {
  store: TreeStore<TreeItem>;
}

const props = defineProps<Props>();

const gridApi = ref<GridApi | null>(null);

// Получение всех элементов из store
const items = computed(() => props.store.getAll());

// Преобразование данных для AgGrid с учетом иерархии
const rowData = computed(() => {
  return items.value.map((item) => {
    const children = props.store.getChildren(item.id);
    const hasChildren = children.length > 0;

    return {
      ...item,
      hasChildren,
      // Создаем путь для древовидного отображения
      path: getItemPath(item.id),
    };
  });
});

// Получение полного пути элемента в дереве
function getItemPath(id: any): any[] {
  const parents = props.store.getAllParents(id);
  return parents.reverse().map((p) => p.id);
}

// Функция для получения пути элемента (требуется для treeData)
function getDataPath(data: any) {
  return data.path;
}

// Определение колонок
const columnDefs = ref<ColDef[]>([
  {
    headerName: "№ п\\п",
    valueGetter: (params) => {
      // Получаем индекс отображаемой строки
      if (params.node && params.node.rowIndex !== null) {
        return params.node.rowIndex + 1;
      }
      return "";
    },
    width: 100,
    cellClass: "cell-number",
  },
  {
    headerName: "Категория",
    field: "hasChildren",
    valueGetter: (params) => {
      return params.data?.hasChildren ? "✓ Группа" : "Элемент";
    },
    width: 150,
    cellClass: "cell-category",
  },
]);

// Настройки колонки для группировки (автоматически создается для tree data)
const autoGroupColumnDef = ref<ColDef>({
  headerName: "Наименование",
  minWidth: 300,
  cellRendererParams: {
    suppressCount: true, // Не показывать количество элементов
  },
  valueGetter: (params) => {
    return params.data?.label || "";
  },
});

// Настройки по умолчанию для всех колонок
const defaultColDef = ref<ColDef>({
  sortable: true,
  filter: false,
  resizable: true,
});

// Обработчик события готовности grid
function onGridReady(params: GridReadyEvent) {
  gridApi.value = params.api;
}
</script>

<style scoped>
.tree-grid-container {
  width: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

:deep(.ag-theme-alpine) {
  --ag-font-size: 14px;
  --ag-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  --ag-header-height: 50px;
  --ag-row-height: 44px;
  --ag-header-background-color: #f8f9fa;
  --ag-odd-row-background-color: #ffffff;
  --ag-row-hover-color: #f0f4ff;
  --ag-border-color: #e9ecef;
  border: none;
}

:deep(.cell-number) {
  text-align: center;
  font-weight: 500;
  color: #495057;
}

:deep(.cell-category) {
  font-weight: 500;
  color: #212529;
}

:deep(.ag-row-group) {
  font-weight: 600;
}

:deep(.ag-header-cell-text) {
  font-weight: 600;
  color: #212529;
  text-transform: none;
}

:deep(.ag-cell) {
  display: flex;
  align-items: center;
  line-height: 44px;
}

:deep(.ag-group-expanded .ag-icon-tree-open),
:deep(.ag-group-contracted .ag-icon-tree-closed) {
  color: #667eea;
}
</style>
