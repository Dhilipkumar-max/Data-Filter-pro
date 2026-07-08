import { create } from 'zustand';
import type { ActiveView, FilterGroup, FilterCondition, StudentRecord, ColumnDef, DashboardStats } from '@/types';

interface AppState {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;

  search: string;
  setSearch: (s: string) => void;

  filterGroup: FilterGroup | null;
  setFilterGroup: (fg: FilterGroup | null) => void;
  addFilterCondition: (condition: FilterCondition) => void;
  removeFilterCondition: (conditionId: string) => void;
  updateFilterCondition: (conditionId: string, updates: Partial<FilterCondition>) => void;
  clearFilters: () => void;

  selectedRowIds: Set<string>;
  setSelectedRowIds: (ids: Set<string>) => void;
  toggleRowSelection: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;

  columns: ColumnDef[];
  setColumns: (cols: ColumnDef[]) => void;
  toggleColumnVisibility: (key: string) => void;
  reorderColumn: (fromIndex: number, toIndex: number) => void;
  resizeColumn: (key: string, width: number) => void;

  sortField: string;
  sortOrder: 'asc' | 'desc';
  setSort: (field: string, order: 'asc' | 'desc') => void;

  page: number;
  pageSize: number;
  setPage: (p: number) => void;
  setPageSize: (s: number) => void;

  dashboardStats: DashboardStats | null;
  setDashboardStats: (stats: DashboardStats) => void;

  students: StudentRecord[];
  totalStudents: number;
  setStudents: (students: StudentRecord[], total: number) => void;

  isUploading: boolean;
  setIsUploading: (v: boolean) => void;

  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;

  bulkEditOpen: boolean;
  setBulkEditOpen: (v: boolean) => void;

  exportDialogOpen: boolean;
  setExportDialogOpen: (v: boolean) => void;
}

const DEFAULT_COLUMNS: ColumnDef[] = [
  { key: 'regNo', label: 'Reg No', type: 'text', editable: false, width: 120, visible: true, pinned: 'left', order: 0 },
  { key: 'name', label: 'Name', type: 'text', editable: true, width: 180, visible: true, pinned: 'left', order: 1 },
  { key: 'department', label: 'Department', type: 'text', editable: true, width: 140, visible: true, order: 2 },
  { key: 'gender', label: 'Gender', type: 'select', editable: true, width: 90, visible: true, order: 3 },
  { key: 'dateOfBirth', label: 'Date Of Birth', type: 'date', editable: true, width: 120, visible: true, order: 4 },
  { key: 'age', label: 'Age', type: 'number', editable: false, width: 70, visible: true, order: 5 },
  { key: 'studentNumber', label: 'Student Number', type: 'text', editable: true, width: 130, visible: true, order: 6 },
  { key: 'collegeMail', label: 'College Mail', type: 'email', editable: true, width: 200, visible: true, order: 7 },
  { key: 'personalMail', label: 'Personal Mail', type: 'email', editable: true, width: 200, visible: false, order: 8 },
  { key: 'fatherName', label: 'Father Name', type: 'text', editable: true, width: 160, visible: false, order: 9 },
  { key: 'parentNumber', label: 'Parent Number', type: 'phone', editable: true, width: 130, visible: false, order: 10 },
  { key: 'tenPercentage', label: '10 %', type: 'number', editable: true, width: 80, visible: true, order: 11 },
  { key: 'twelvePercentage', label: '12 %', type: 'number', editable: true, width: 80, visible: true, order: 12 },
  { key: 'sem1Gpa', label: 'Sem 1', type: 'number', editable: true, width: 75, visible: true, order: 13 },
  { key: 'sem2Gpa', label: 'Sem 2', type: 'number', editable: true, width: 75, visible: true, order: 14 },
  { key: 'sem3Gpa', label: 'Sem 3', type: 'number', editable: true, width: 75, visible: false, order: 15 },
  { key: 'sem4Gpa', label: 'Sem 4', type: 'number', editable: true, width: 75, visible: false, order: 16 },
  { key: 'sem5Gpa', label: 'Sem 5', type: 'number', editable: true, width: 75, visible: false, order: 17 },
  { key: 'sem6Gpa', label: 'Sem 6', type: 'number', editable: true, width: 75, visible: false, order: 18 },
  { key: 'sem7Gpa', label: 'Sem 7', type: 'number', editable: true, width: 75, visible: false, order: 19 },
  { key: 'overallGpa', label: 'Overall GPA', type: 'number', editable: false, width: 100, visible: true, order: 20 },
  { key: 'historyOfArrear', label: 'History Arrear', type: 'number', editable: true, width: 110, visible: true, order: 21 },
  { key: 'currentArrear', label: 'Current Arrear', type: 'number', editable: true, width: 110, visible: true, order: 22 },
  { key: 'totalArrear', label: 'Total Arrear', type: 'number', editable: true, width: 100, visible: true, order: 23 },
  { key: 'placed', label: 'Placed', type: 'select', editable: true, width: 90, visible: true, order: 24 },
  { key: 'remarks', label: 'Remarks', type: 'text', editable: true, width: 160, visible: false, order: 25 },
];

export const useAppStore = create<AppState>((set, get) => ({
  activeView: 'dashboard',
  setActiveView: (view) => set({ activeView: view }),

  search: '',
  setSearch: (s) => set({ search: s, page: 1 }),

  filterGroup: null,
  setFilterGroup: (fg) => set({ filterGroup: fg, page: 1 }),
  addFilterCondition: (condition) => {
    const { filterGroup } = get();
    if (filterGroup) {
      set({ filterGroup: { ...filterGroup, conditions: [...filterGroup.conditions, condition] } });
    } else {
      set({ filterGroup: { id: 'root', logic: 'AND', conditions: [condition], groups: [] } });
    }
  },
  removeFilterCondition: (conditionId) => {
    const { filterGroup } = get();
    if (filterGroup) {
      set({ filterGroup: { ...filterGroup, conditions: filterGroup.conditions.filter((c) => c.id !== conditionId) } });
    }
  },
  updateFilterCondition: (conditionId, updates) => {
    const { filterGroup } = get();
    if (filterGroup) {
      set({
        filterGroup: {
          ...filterGroup,
          conditions: filterGroup.conditions.map((c) => (c.id === conditionId ? { ...c, ...updates } : c)),
        },
      });
    }
  },
  clearFilters: () => set({ filterGroup: null, page: 1 }),

  selectedRowIds: new Set(),
  setSelectedRowIds: (ids) => set({ selectedRowIds: ids }),
  toggleRowSelection: (id) => {
    const { selectedRowIds } = get();
    const next = new Set(selectedRowIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set({ selectedRowIds: next });
  },
  selectAll: (ids) => set({ selectedRowIds: new Set(ids) }),
  clearSelection: () => set({ selectedRowIds: new Set() }),

  columns: DEFAULT_COLUMNS,
  setColumns: (cols) => set({ columns: cols }),
  toggleColumnVisibility: (key) => {
    const { columns } = get();
    set({ columns: columns.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)) });
  },
  reorderColumn: (fromIndex, toIndex) => {
    const { columns } = get();
    const newCols = [...columns];
    const [moved] = newCols.splice(fromIndex, 1);
    newCols.splice(toIndex, 0, moved);
    set({ columns: newCols.map((c, i) => ({ ...c, order: i })) });
  },
  resizeColumn: (key, width) => {
    const { columns } = get();
    set({ columns: columns.map((c) => (c.key === key ? { ...c, width } : c)) });
  },

  sortField: 'regNo',
  sortOrder: 'asc',
  setSort: (field, order) => set({ sortField: field, sortOrder: order, page: 1 }),

  page: 1,
  pageSize: 50,
  setPage: (p) => set({ page: p }),
  setPageSize: (s) => set({ pageSize: s, page: 1 }),

  dashboardStats: null,
  setDashboardStats: (stats) => set({ dashboardStats: stats }),

  students: [],
  totalStudents: 0,
  setStudents: (students, total) => set({ students, totalStudents: total }),

  isUploading: false,
  setIsUploading: (v) => set({ isUploading: v }),

  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),

  bulkEditOpen: false,
  setBulkEditOpen: (v) => set({ bulkEditOpen: v }),

  exportDialogOpen: false,
  setExportDialogOpen: (v) => set({ exportDialogOpen: v }),
}));