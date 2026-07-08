export interface StudentRecord {
  id: string;
  regNo: string;
  name: string;
  department: string;
  gender: string;
  dateOfBirth: string;
  age: number;
  studentNumber: string;
  collegeMail: string;
  personalMail: string;
  fatherName: string;
  parentNumber: string;
  tenPercentage: number;
  twelvePercentage: number;
  sem1Gpa: number;
  sem2Gpa: number;
  sem3Gpa: number;
  sem4Gpa: number;
  sem5Gpa: number;
  sem6Gpa: number;
  sem7Gpa: number;
  overallGpa: number;
  historyOfArrear: number;
  currentArrear: number;
  totalArrear: number;
  placed: string;
  remarks: string;
  additionalData: Record<string, string>;
  importId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'email' | 'phone' | 'select';
  editable: boolean;
  width: number;
  visible: boolean;
  pinned?: 'left' | 'right';
  order: number;
}

export interface FilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string | number | [number, number];
}

export interface FilterGroup {
  id: string;
  logic: 'AND' | 'OR';
  conditions: FilterCondition[];
  groups?: FilterGroup[];
}

export interface ImportResult {
  totalRecords: number;
  insertedCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  errors: ValidationError[];
  importId: string;
}

export interface ValidationError {
  row: number;
  regNo: string;
  field: string;
  message: string;
  value: string;
}

export interface DashboardStats {
  totalRecords: number;
  avgGpa: number;
  highestGpa: number;
  lowestGpa: number;
  placedCount: number;
  unplacedCount: number;
  departmentCount: number;
  maleCount: number;
  femaleCount: number;
  currentArrearCount: number;
  historyArrearCount: number;
  departmentDistribution: { name: string; count: number }[];
  placementDistribution: { name: string; count: number }[];
  genderDistribution: { name: string; count: number }[];
  arrearDistribution: { name: string; count: number }[];
  gpaDistribution: { range: string; count: number }[];
}

export type ActiveView = 'dashboard' | 'spreadsheet' | 'upload' | 'import-history' | 'audit-log' | 'settings';

export interface QuickFilter {
  id: string;
  label: string;
  filterGroup: FilterGroup;
}