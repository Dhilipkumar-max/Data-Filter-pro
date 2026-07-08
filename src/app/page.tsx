'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { useVirtualizer } from '@tanstack/react-virtual';
import { toast } from 'sonner';
import {
  LayoutDashboard, Table2, Upload, History, FileText, Settings as SettingsIcon,
  Search, Filter, Columns, Download, ChevronLeft, ChevronRight,
  Sun, Moon, X, Plus, Trash2, Edit, ArrowUpDown, ArrowUp, ArrowDown,
  Users, GraduationCap, Briefcase, XCircle, User, UserCheck, AlertTriangle,
  Clock, TrendingUp, TrendingDown, Building, BarChart3, Check, ChevronsUpDown,
  RotateCcw, ChevronUp, ChevronDown, Loader2, UploadCloud,
  FileSpreadsheet,
} from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import type { ActiveView, StudentRecord, ColumnDef, FilterGroup, ImportResult } from '@/types';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Toaster } from '@/components/ui/sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

/* ─── Constants ─── */

const CHART_COLORS = ['#f97316', '#22c55e', '#3b82f6', '#a855f7', '#ef4444', '#06b6d4', '#eab308', '#ec4899', '#14b8a6', '#f43f5e', '#8b5cf6', '#64748b'];

const OPERATORS: { label: string; value: string; types: string[] }[] = [
  { label: 'Equals', value: 'eq', types: ['all'] },
  { label: 'Not Equals', value: 'neq', types: ['all'] },
  { label: 'Contains', value: 'contains', types: ['text', 'email', 'phone'] },
  { label: 'Starts With', value: 'starts_with', types: ['text', 'email', 'phone'] },
  { label: 'Ends With', value: 'ends_with', types: ['text', 'email', 'phone'] },
  { label: 'Greater Than', value: 'gt', types: ['number'] },
  { label: 'Greater or Equal', value: 'gte', types: ['number'] },
  { label: 'Less Than', value: 'lt', types: ['number'] },
  { label: 'Less or Equal', value: 'lte', types: ['number'] },
  { label: 'Between', value: 'between', types: ['number'] },
  { label: 'Before', value: 'before', types: ['date'] },
  { label: 'After', value: 'after', types: ['date'] },
];

const NAV_ITEMS: { view: ActiveView; label: string; icon: React.ElementType }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'spreadsheet', label: 'Spreadsheet', icon: Table2 },
  { view: 'upload', label: 'Upload', icon: Upload },
  { view: 'import-history', label: 'Import History', icon: History },
  { view: 'audit-log', label: 'Audit Log', icon: FileText },
  { view: 'settings', label: 'Settings', icon: SettingsIcon },
];

/* ─── Helper: format number ─── */
const fmt = (n: number) => (typeof n === 'number' ? (Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2)) : '0');

/* ─── Helper: format bytes ─── */
function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/* ─── Custom Recharts Tooltip Style ─── */
const ChartTooltipStyle = { contentStyle: { borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--popover)', color: 'var(--popover-foreground)' } };

/* ═══════════════════════════════════════════════════════════════════════════
   SIDEBAR COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { activeView, setActiveView, sidebarOpen, setSidebarOpen } = useAppStore();
  const isMobile = useIsMobile();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    (onStoreChange) => { onStoreChange(); return () => {}; },
    () => true,
    () => false,
  );

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5">
        <FileSpreadsheet className="size-6 shrink-0 text-primary" />
        {!collapsed && <span className="font-bold text-lg tracking-tight">DataFilter Pro</span>}
      </div>
      <Separator />
      <nav className="flex-1 px-2 py-3 space-y-1">
        {NAV_ITEMS.map(({ view, label, icon: Icon }) => {
          const active = activeView === view;
          return (
            <button
              key={view}
              onClick={() => { setActiveView(view); if (isMobile) setSidebarOpen(false); }}
              className={cn(
                'flex items-center gap-3 w-full rounded-md px-3 py-2.5 text-sm font-medium transition-colors text-left',
                active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </button>
          );
        })}
      </nav>
      <Separator />
      <div className="px-2 py-3 flex items-center justify-between">
        {!collapsed && (
          <Button variant="ghost" size="sm" className="gap-2" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {mounted && theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {mounted ? (theme === 'dark' ? 'Light Mode' : 'Dark Mode') : 'Toggle Theme'}
          </Button>
        )}
        {collapsed && (
          <Button variant="ghost" size="icon" className="mx-auto" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {mounted && theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        )}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          {navContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen sticky top-0 border-r bg-sidebar text-sidebar-foreground transition-all duration-300 shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {navContent}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 z-10 size-6 rounded-full border bg-background flex items-center justify-center shadow-sm hover:bg-accent transition-colors"
      >
        {collapsed ? <ChevronRight className="size-3" /> : <ChevronLeft className="size-3" />}
      </button>
    </aside>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   DASHBOARD VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function DashboardView() {
  const { dashboardStats, setDashboardStats } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/dashboard');
        const json = await res.json();
        if (!cancelled && json) setDashboardStats(json);
      } catch { /* ignore */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [setDashboardStats]);

  const stats = dashboardStats;

  const statCards = stats
    ? [
        { label: 'Total Records', value: fmt(stats.totalRecords), icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Average GPA', value: fmt(stats.avgGpa), icon: GraduationCap, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'Placed Students', value: fmt(stats.placedCount), icon: Briefcase, color: 'text-green-500', bg: 'bg-green-500/10' },
        { label: 'Unplaced Students', value: fmt(stats.unplacedCount), icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'Male Count', value: fmt(stats.maleCount), icon: User, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Female Count', value: fmt(stats.femaleCount), icon: UserCheck, color: 'text-pink-500', bg: 'bg-pink-500/10' },
        { label: 'Current Arrears', value: fmt(stats.currentArrearCount), icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { label: 'History Arrears', value: fmt(stats.historyArrearCount), icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-500/10' },
        { label: 'Highest GPA', value: fmt(stats.highestGpa), icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'Lowest GPA', value: fmt(stats.lowestGpa), icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'Departments', value: fmt(stats.departmentCount), icon: Building, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Avg 10%', value: '—', icon: BarChart3, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your student data</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {statCards.map((card) => (
              <Card key={card.label} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={cn('rounded-lg p-2.5 shrink-0', card.bg)}>
                    <card.icon className={cn('size-5', card.color)} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground truncate">{card.label}</p>
                    <p className="text-xl font-bold tracking-tight">{card.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Department Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.departmentDistribution} layout="vertical" margin={{ left: 0, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis type="number" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                      <RTooltip {...ChartTooltipStyle} />
                      <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Placement Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.placementDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="count" label={({ name, count }) => `${name}: ${count}`} labelLine={{ strokeWidth: 1 }}>
                        {stats.placementDistribution.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <RTooltip {...ChartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">GPA Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.gpaDistribution} margin={{ left: 0, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="range" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                      <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                      <RTooltip {...ChartTooltipStyle} />
                      <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Arrear Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.arrearDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="count" label={({ name, count }) => `${name}: ${count}`} labelLine={{ strokeWidth: 1 }}>
                        {stats.arrearDistribution.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <RTooltip {...ChartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No data available. Upload a file to get started.</p>
          <Button className="mt-4" onClick={() => useAppStore.getState().setActiveView('upload')}>Upload File</Button>
        </Card>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   COLUMN MANAGEMENT DIALOG
   ═══════════════════════════════════════════════════════════════════════════ */

function ColumnManagementDialog({ open, onOpenChange, initialColumns }: { open: boolean; onOpenChange: (v: boolean) => void; initialColumns: ColumnDef[] }) {
  const { setColumns, toggleColumnVisibility, reorderColumn } = useAppStore();
  const [localCols, setLocalCols] = useState<ColumnDef[]>(initialColumns);

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= localCols.length) return;
    const next = [...localCols];
    [next[index], next[target]] = [next[target], next[index]];
    setLocalCols(next.map((c, i) => ({ ...c, order: i })));
  };

  const handleToggle = (key: string) => {
    setLocalCols((prev) => prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));
  };

  const handleApply = () => {
    setColumns(localCols);
    onOpenChange(false);
  };

  const handleReset = () => {
    const { setColumns } = useAppStore.getState();
    const defaults = useAppStore.getState().columns;
    setColumns(defaults);
    setLocalCols([...defaults]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Column Management</DialogTitle>
          <DialogDescription>Toggle visibility and reorder columns</DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 -mx-6 px-6">
          <div className="space-y-1 py-2">
            {localCols.map((col, i) => (
              <div key={col.key} className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-accent/50">
                <div className="flex flex-col gap-0.5">
                  <button onClick={() => handleMove(i, -1)} disabled={i === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronUp className="size-3" /></button>
                  <button onClick={() => handleMove(i, 1)} disabled={i === localCols.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><ChevronDown className="size-3" /></button>
                </div>
                <Switch checked={col.visible} onCheckedChange={() => handleToggle(col.key)} />
                <span className="text-sm flex-1 truncate">{col.label}</span>
                {col.pinned && <Badge variant="secondary" className="text-[10px] px-1.5">{col.pinned}</Badge>}
              </div>
            ))}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={handleReset}>Reset Layout</Button>
          <Button onClick={handleApply}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   BULK EDIT DIALOG
   ═══════════════════════════════════════════════════════════════════════════ */

function BulkEditDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { selectedRowIds, clearSelection } = useAppStore();
  const [department, setDepartment] = useState('');
  const [placed, setPlaced] = useState('');
  const [historyArrear, setHistoryArrear] = useState('');
  const [currentArrear, setCurrentArrear] = useState('');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const updates: Record<string, unknown> = {};
    if (department) updates.department = department;
    if (placed) updates.placed = placed;
    if (historyArrear !== '') updates.historyOfArrear = parseInt(historyArrear) || 0;
    if (currentArrear !== '') updates.currentArrear = parseInt(currentArrear) || 0;
    if (remarks) updates.remarks = remarks;
    if (Object.keys(updates).length === 0) { toast.error('No fields to update'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/students/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedRowIds), updates }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Updated ${json.updated} records`);
        onOpenChange(false);
        clearSelection();
        setDepartment(''); setPlaced(''); setHistoryArrear(''); setCurrentArrear(''); setRemarks('');
      } else {
        toast.error(json.error || 'Failed to update');
      }
    } catch { toast.error('Network error'); }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Bulk Edit</DialogTitle>
          <DialogDescription>Apply changes to {selectedRowIds.size} selected records</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label>Department</Label>
            <Input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Leave empty to skip" />
          </div>
          <div className="grid gap-2">
            <Label>Placed</Label>
            <Input value={placed} onChange={(e) => setPlaced(e.target.value)} placeholder="Company name or empty" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>History Arrear</Label>
              <Input type="number" value={historyArrear} onChange={(e) => setHistoryArrear(e.target.value)} placeholder="0" />
            </div>
            <div className="grid gap-2">
              <Label>Current Arrear</Label>
              <Input type="number" value={currentArrear} onChange={(e) => setCurrentArrear(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Remarks</Label>
            <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Leave empty to skip" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
            Apply to {selectedRowIds.size} records
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   EXPORT DIALOG
   ═══════════════════════════════════════════════════════════════════════════ */

function ExportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { selectedRowIds, filterGroup, search, columns } = useAppStore();
  const [scope, setScope] = useState<'all' | 'filtered' | 'selected'>('all');
  const [format, setFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [includeHidden, setIncludeHidden] = useState(false);

  const handleExport = () => {
    const params = new URLSearchParams();
    params.set('format', format);
    params.set('scope', scope);
    if (scope === 'filtered') {
      if (search) params.set('search', search);
      if (filterGroup) params.set('filter', JSON.stringify(filterGroup));
    }
    if (scope === 'selected') {
      params.set('ids', JSON.stringify(Array.from(selectedRowIds)));
    }
    if (!includeHidden) {
      const visible = columns.filter((c) => c.visible).map((c) => c.key);
      params.set('columns', JSON.stringify(visible));
    }
    const url = `/api/export?${params.toString()}`;
    window.open(url, '_blank');
    onOpenChange(false);
    toast.success('Export started');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
          <DialogDescription>Configure and download your data</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label>Scope</Label>
            <Select value={scope} onValueChange={(v) => setScope(v as 'all' | 'filtered' | 'selected')}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Data</SelectItem>
                <SelectItem value="filtered">Filtered Data</SelectItem>
                <SelectItem value="selected">Selected Rows ({selectedRowIds.size})</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as 'xlsx' | 'csv')}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="inc-hidden" checked={includeHidden} onCheckedChange={setIncludeHidden} />
            <Label htmlFor="inc-hidden" className="text-sm">Include hidden columns</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleExport}>Download</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SPREADSHEET VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function SpreadsheetView() {
  const {
    students, totalStudents, setStudents, columns, filterGroup, setFilterGroup,
    search, setSearch, sortField, sortOrder, setSort, page, pageSize, setPage,
    selectedRowIds, toggleRowSelection, selectAll, clearSelection, clearFilters,
    addFilterCondition, removeFilterCondition, updateFilterCondition,
    bulkEditOpen, setBulkEditOpen, exportDialogOpen, setExportDialogOpen,
  } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [colMgmtOpen, setColMgmtOpen] = useState(false);
  const [colMgmtKey, setColMgmtKey] = useState(0);
  const [editingCell, setEditingCell] = useState<{ rowId: string; colKey: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [savingCell, setSavingCell] = useState<string | null>(null);
  const [savedFilters, setSavedFilters] = useState<Array<{ id: string; name: string; description: string; filterData: string }>>([]);
  const [saveFilterName, setSaveFilterName] = useState('');
  const [savingFilter, setSavingFilter] = useState(false);
  const [deletingIds, setDeletingIds] = useState(false);
  const [searchInput, setSearchInput] = useState(search);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();

  const visibleColumns = useMemo(() => columns.filter((c) => c.visible).sort((a, b) => a.order - b.order), [columns]);
  const pinnedLeft = useMemo(() => visibleColumns.filter((c) => c.pinned === 'left'), [visibleColumns]);
  const scrollableColumns = useMemo(() => visibleColumns.filter((c) => c.pinned !== 'left'), [visibleColumns]);
  const pinnedLeftWidth = useMemo(() => pinnedLeft.reduce((acc, c) => acc + c.width, 0), [pinnedLeft]);
  const selectColWidth = 44;
  const rowNumColWidth = 48;
  const totalLeftSticky = selectColWidth + rowNumColWidth + pinnedLeftWidth;
  const totalPages = Math.ceil(totalStudents / pageSize);

  /* ── Data Fetching ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('pageSize', String(pageSize));
      params.set('sortField', sortField);
      params.set('sortOrder', sortOrder);
      if (search) params.set('search', search);
      if (filterGroup && filterGroup.conditions.length > 0) params.set('filter', JSON.stringify(filterGroup));
      const res = await fetch(`/api/students?${params.toString()}`);
      const json = await res.json();
      if (json.data) setStudents(json.data, json.pagination?.total || 0);
    } catch { /* ignore */ }
    setLoading(false);
  }, [page, pageSize, sortField, sortOrder, search, filterGroup, setStudents]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Search debounce ── */
  const handleSearchChange = (v: string) => {
    setSearchInput(v);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearch(v), 300);
  };

  /* ── Fetch saved filters ── */
  const fetchSavedFilters = useCallback(async () => {
    try {
      const res = await fetch('/api/saved-filters');
      const json = await res.json();
      if (json.data) setSavedFilters(json.data);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { fetchSavedFilters(); }, [fetchSavedFilters]);

  /* ── Quick Filters ── */
  const quickFilters = [
    { label: 'All Students', filter: null },
    { label: 'No Current Arrear', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'currentArrear', operator: 'eq', value: 0 }], groups: [] } },
    { label: 'No History Arrear', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'historyOfArrear', operator: 'eq', value: 0 }], groups: [] } },
    { label: 'Placed', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'placed', operator: 'neq', value: '' }], groups: [] } },
    { label: 'Not Placed', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'placed', operator: 'eq', value: '' }], groups: [] } },
    { label: 'Overall GPA >= 8', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'overallGpa', operator: 'gte', value: 8 }], groups: [] } },
    { label: 'Overall GPA >= 7.5', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'overallGpa', operator: 'gte', value: 7.5 }], groups: [] } },
    { label: 'Overall GPA >= 7', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'overallGpa', operator: 'gte', value: 7 }], groups: [] } },
    { label: 'Top 10 GPA', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'overallGpa', operator: 'gte', value: 9 }], groups: [] } },
    { label: 'Lowest 10 GPA', filter: { id: 'root', logic: 'AND' as const, conditions: [{ id: 'q1', field: 'overallGpa', operator: 'lt', value: 6 }], groups: [] } },
  ];

  const activeQuickLabel = quickFilters.find(
    (qf) => qf.filter === null && !filterGroup
  ) ? 'All Students'
    : quickFilters.find(
      (qf) => qf.filter && filterGroup &&
        qf.filter.conditions.length === filterGroup.conditions.length &&
        qf.filter.conditions.every((c, i) => c.field === filterGroup!.conditions[i]?.field && c.operator === filterGroup!.conditions[i]?.operator && String(c.value) === String(filterGroup!.conditions[i]?.value))
    )?.label;

  /* ── Filter Panel ── */
  const handleAddCondition = () => {
    const firstCol = columns.find((c) => c.visible && c.editable);
    addFilterCondition({
      id: `fc_${Date.now()}`,
      field: firstCol?.key || 'name',
      operator: 'eq',
      value: '',
    });
    if (!filterPanelOpen) setFilterPanelOpen(true);
  };

  const handleApplyFilter = () => { setFilterPanelOpen(false); };

  const handleSaveFilter = async () => {
    if (!saveFilterName.trim() || !filterGroup) return;
    setSavingFilter(true);
    try {
      const res = await fetch('/api/saved-filters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: saveFilterName, filterData: filterGroup }),
      });
      const json = await res.json();
      if (json.success) { toast.success('Filter saved'); setSaveFilterName(''); fetchSavedFilters(); }
      else toast.error(json.error || 'Failed to save');
    } catch { toast.error('Network error'); }
    setSavingFilter(false);
  };

  const handleLoadFilter = async (id: string) => {
    try {
      const filter = savedFilters.find((f) => f.id === id);
      if (!filter) return;
      const data = typeof filter.filterData === 'string' ? JSON.parse(filter.filterData) : filter.filterData;
      setFilterGroup(data);
      toast.success('Filter loaded');
    } catch { toast.error('Failed to load filter'); }
  };

  const handleDeleteFilter = async (id: string) => {
    try {
      await fetch(`/api/saved-filters/${id}`, { method: 'DELETE' });
      setSavedFilters((prev) => prev.filter((f) => f.id !== id));
      toast.success('Filter deleted');
    } catch { toast.error('Failed to delete'); }
  };

  /* ── Sorting ── */
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSort(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field, 'asc');
    }
  };

  /* ── Inline Editing ── */
  const handleStartEdit = (row: StudentRecord, colKey: string) => {
    const col = columns.find((c) => c.key === colKey);
    if (!col || !col.editable) return;
    setEditingCell({ rowId: row.id, colKey });
    setEditValue(String((row as unknown as Record<string, unknown>)[colKey] ?? ''));
  };

  const handleSaveEdit = async () => {
    if (!editingCell) return;
    setSavingCell(editingCell.rowId);
    try {
      const res = await fetch(`/api/students/${editingCell.rowId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [editingCell.colKey]: editValue }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Updated');
        fetchData();
      } else {
        toast.error(json.error || 'Update failed');
      }
    } catch { toast.error('Network error'); }
    setSavingCell(null);
    setEditingCell(null);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveEdit();
    if (e.key === 'Escape') setEditingCell(null);
  };

  /* ── Bulk Delete ── */
  const handleBulkDelete = async () => {
    if (selectedRowIds.size === 0) return;
    setDeletingIds(true);
    try {
      const res = await fetch('/api/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedRowIds) }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Deleted ${json.deleted} records`);
        clearSelection();
        fetchData();
      } else {
        toast.error(json.error || 'Delete failed');
      }
    } catch { toast.error('Network error'); }
    setDeletingIds(false);
  };

  /* ── Column Resize ── */
  const [resizingCol, setResizingCol] = useState<string | null>(null);
  const resizeStartX = useRef(0);
  const resizeStartW = useRef(0);

  const handleResizeStart = (e: React.MouseEvent, colKey: string) => {
    e.preventDefault();
    setResizingCol(colKey);
    resizeStartX.current = e.clientX;
    resizeStartW.current = columns.find((c) => c.key === colKey)?.width || 100;
  };

  useEffect(() => {
    if (!resizingCol) return;
    const handleMove = (e: MouseEvent) => {
      const delta = e.clientX - resizeStartX.current;
      const newWidth = Math.max(60, resizeStartW.current + delta);
      useAppStore.getState().resizeColumn(resizingCol, newWidth);
    };
    const handleUp = () => setResizingCol(null);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => { window.removeEventListener('mousemove', handleMove); window.removeEventListener('mouseup', handleUp); };
  }, [resizingCol]);

  /* ── Virtual Scrolling ── */
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: students.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  /* ── Active filter logic for toggle ── */
  const currentFilterLogic = filterGroup?.logic || 'AND';

  const isSelectAll = students.length > 0 && students.every((s) => selectedRowIds.has(s.id));

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2 p-3 border-b bg-background shrink-0">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-8 h-9"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <Filter className="size-3.5" />
              {activeQuickLabel || 'Quick Filters'}
              <ChevronDown className="size-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-80 overflow-y-auto">
            <DropdownMenuLabel>Quick Filters</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {quickFilters.map((qf) => (
              <DropdownMenuItem key={qf.label} onClick={() => {
                if (qf.filter === null) clearFilters();
                else setFilterGroup(qf.filter);
              }}>
                {(qf.filter === null && !filterGroup) ||
                  (qf.filter && filterGroup && qf.filter.conditions.length === filterGroup.conditions.length &&
                    qf.filter.conditions.every((c, i) => c.field === filterGroup!.conditions[i]?.field && c.operator === filterGroup!.conditions[i]?.operator && String(c.value) === String(filterGroup!.conditions[i]?.value)))
                  ? <Check className="size-3.5 mr-1" /> : <span className="w-[18px]" />}
                {qf.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant={filterPanelOpen ? 'secondary' : 'outline'} size="sm" className="h-9 gap-1.5" onClick={() => setFilterPanelOpen(!filterPanelOpen)}>
          <Filter className="size-3.5" />
          Advanced
        </Button>

        <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={() => { setColMgmtKey(k => k + 1); setColMgmtOpen(true); }}>
          <Columns className="size-3.5" />
          Columns
        </Button>
        <ColumnManagementDialog key={colMgmtKey} open={colMgmtOpen} onOpenChange={(v) => { if (!v) setColMgmtOpen(false); }} initialColumns={columns} />

        {selectedRowIds.size > 0 && (
          <>
            <Badge variant="secondary" className="h-7 px-2">{selectedRowIds.size} selected</Badge>
            <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={() => setBulkEditOpen(true)}>
              <Edit className="size-3.5" />
              Bulk Edit
            </Button>
            <Button variant="destructive" size="sm" className="h-9 gap-1.5" onClick={handleBulkDelete} disabled={deletingIds}>
              {deletingIds ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
              Delete
            </Button>
          </>
        )}

        <div className="ml-auto">
          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={() => setExportDialogOpen(true)}>
            <Download className="size-3.5" />
            Export
          </Button>
        </div>
      </div>

      {/* ── Filter Panel ── */}
      <AnimatePresence>
        {filterPanelOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b bg-muted/30"
          >
            <div className="p-4 space-y-3">
              {filterGroup && filterGroup.conditions.length > 0 && (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">Logic:</span>
                  <Button size="sm" variant={currentFilterLogic === 'AND' ? 'secondary' : 'ghost'} className="h-7 text-xs" onClick={() => setFilterGroup({ ...filterGroup, logic: 'AND' })}>AND</Button>
                  <Button size="sm" variant={currentFilterLogic === 'OR' ? 'secondary' : 'ghost'} className="h-7 text-xs" onClick={() => setFilterGroup({ ...filterGroup, logic: 'OR' })}>OR</Button>
                </div>
              )}

              {filterGroup?.conditions.map((cond) => {
                const col = columns.find((c) => c.key === cond.field);
                const colType = col?.type || 'text';
                return (
                  <div key={cond.id} className="flex items-center gap-2 flex-wrap">
                    <Select value={cond.field} onValueChange={(v) => updateFilterCondition(cond.id, { field: v })}>
                      <SelectTrigger className="w-36 h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {columns.filter((c) => c.visible).map((c) => (
                          <SelectItem key={c.key} value={c.key} className="text-xs">{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={cond.operator} onValueChange={(v) => updateFilterCondition(cond.id, { operator: v })}>
                      <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {OPERATORS.filter((op) => op.types.includes('all') || op.types.includes(colType)).map((op) => (
                          <SelectItem key={op.value} value={op.value} className="text-xs">{op.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {colType === 'select' ? (
                      <Select value={String(cond.value)} onValueChange={(v) => updateFilterCondition(cond.id, { value: v })}>
                        <SelectTrigger className="w-32 h-8 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                          {cond.field === 'gender' && <>
                            <SelectItem value="Male" className="text-xs">Male</SelectItem>
                            <SelectItem value="Female" className="text-xs">Female</SelectItem>
                          </>}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        className="w-32 h-8 text-xs"
                        value={typeof cond.value === 'object' ? '' : String(cond.value)}
                        onChange={(e) => updateFilterCondition(cond.id, { value: e.target.value })}
                        placeholder="Value..."
                      />
                    )}

                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => removeFilterCondition(cond.id)}>
                      <X className="size-3.5" />
                    </Button>
                  </div>
                );
              })}

              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={handleAddCondition}>
                  <Plus className="size-3" /> Add Condition
                </Button>
                <Button size="sm" className="h-8 text-xs" onClick={handleApplyFilter}>Apply</Button>
                <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={clearFilters}>Clear</Button>
              </div>

              {/* Saved Filters */}
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Saved Filters</p>
                <div className="flex gap-2">
                  <Input className="h-8 text-xs flex-1" placeholder="Filter name..." value={saveFilterName} onChange={(e) => setSaveFilterName(e.target.value)} />
                  <Button size="sm" className="h-8 text-xs" onClick={handleSaveFilter} disabled={savingFilter || !saveFilterName.trim() || !filterGroup}>
                    {savingFilter ? <Loader2 className="size-3 animate-spin" /> : 'Save Current'}
                  </Button>
                </div>
                {savedFilters.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {savedFilters.map((sf) => (
                      <div key={sf.id} className="flex items-center gap-2 text-xs py-1 px-2 rounded hover:bg-accent/50">
                        <button className="flex-1 text-left truncate" onClick={() => handleLoadFilter(sf.id)}>{sf.name}</button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => handleDeleteFilter(sf.id)}>
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Data Grid ── */}
      <div className="flex-1 overflow-hidden relative">
        {loading && students.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : students.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
            <Table2 className="size-12 opacity-20" />
            <div className="text-center">
              <p className="font-medium">No data found</p>
              <p className="text-sm">Upload a file to get started</p>
            </div>
            <Button variant="outline" onClick={() => useAppStore.getState().setActiveView('upload')}>Upload File</Button>
          </div>
        ) : (
          <div ref={tableContainerRef} className="h-full overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-20">
                <tr className="bg-muted/80 backdrop-blur-sm">
                  {/* Checkbox */}
                  <th className="sticky left-0 z-30 w-[44px] min-w-[44px] border-b border-r bg-muted/80 text-center p-0">
                    <Checkbox
                      checked={isSelectAll}
                      onCheckedChange={(checked) => {
                        if (checked) selectAll(students.map((s) => s.id));
                        else clearSelection();
                      }}
                      className="mx-auto"
                    />
                  </th>
                  {/* Row # */}
                  <th className="sticky left-[44px] z-30 w-[48px] min-w-[48px] border-b border-r bg-muted/80 text-center text-xs text-muted-foreground font-medium">
                    #
                  </th>
                  {/* Pinned columns */}
                  {pinnedLeft.map((col) => (
                    <th
                      key={col.key}
                      className="border-b border-r bg-muted/80 text-left text-xs font-medium text-muted-foreground px-2 py-2 cursor-pointer select-none whitespace-nowrap"
                      style={{ width: col.width, minWidth: col.width, left: totalLeftSticky - pinnedLeft.filter((pc, pi) => pinnedLeft.indexOf(col) > pi).reduce((a, c) => a + c.width, 0) }}
                      onClick={() => handleSort(col.key)}
                    >
                      <div className="flex items-center gap-1">
                        {sortField === col.key
                          ? sortOrder === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                          : <ArrowUpDown className="size-3 opacity-40" />}
                        {col.label}
                      </div>
                      {/* Resize handle */}
                      <div
                        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30 z-40"
                        onMouseDown={(e) => handleResizeStart(e, col.key)}
                      />
                    </th>
                  ))}
                  {/* Scrollable columns */}
                  {scrollableColumns.map((col) => (
                    <th
                      key={col.key}
                      className="border-b text-left text-xs font-medium text-muted-foreground px-2 py-2 cursor-pointer select-none whitespace-nowrap relative"
                      style={{ width: col.width, minWidth: col.width }}
                      onClick={() => handleSort(col.key)}
                    >
                      <div className="flex items-center gap-1">
                        {sortField === col.key
                          ? sortOrder === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                          : <ArrowUpDown className="size-3 opacity-40" />}
                        {col.label}
                      </div>
                      <div
                        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30"
                        onMouseDown={(e) => handleResizeStart(e, col.key)}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = students[virtualRow.index];
                  if (!row) return null;
                  const record = row as unknown as Record<string, unknown>;
                  const isEditing = (key: string) => editingCell?.rowId === row.id && editingCell?.colKey === key;
                  const isSavingRow = savingCell === row.id;
                  const isSelected = selectedRowIds.has(row.id);

                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        'border-b hover:bg-muted/40 transition-colors',
                        isSelected && 'bg-accent/50',
                        virtualRow.index % 2 === 1 && 'bg-muted/20'
                      )}
                      style={{ height: `${virtualRow.size}px` }}
                    >
                      {/* Checkbox */}
                      <td className="sticky left-0 z-10 border-r bg-inherit text-center p-0">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRowSelection(row.id)}
                          className="mx-auto"
                        />
                      </td>
                      {/* Row # */}
                      <td className="sticky left-[44px] z-10 border-r bg-inherit text-center text-xs text-muted-foreground">
                        {(page - 1) * pageSize + virtualRow.index + 1}
                      </td>
                      {/* Pinned columns */}
                      {pinnedLeft.map((col) => (
                        <td
                          key={col.key}
                          className={cn(
                            'border-r px-2 py-1 text-sm truncate max-w-0',
                            col.type === 'number' && 'text-right tabular-nums',
                            col.key === 'overallGpa' && (record.overallGpa as number) >= 8 && 'text-emerald-600 dark:text-emerald-400 font-medium',
                            col.key === 'currentArrear' && (record.currentArrear as number) > 0 && 'text-red-600 dark:text-red-400',
                            col.key === 'placed' && (record.placed as string) !== '' && 'text-emerald-600 dark:text-emerald-400 font-medium',
                          )}
                          style={{ width: col.width, minWidth: col.width, left: totalLeftSticky - pinnedLeft.filter((pc, pi) => pinnedLeft.indexOf(col) > pi).reduce((a, c) => a + c.width, 0) }}
                          onDoubleClick={() => handleStartEdit(row, col.key)}
                        >
                          {isEditing(col.key) ? (
                            <InlineEdit
                              col={col}
                              value={editValue}
                              onChange={setEditValue}
                              onKeyDown={handleEditKeyDown}
                              onBlur={handleSaveEdit}
                              autoFocus
                            />
                          ) : (
                            <CellDisplay col={col} value={record[col.key]} />
                          )}
                        </td>
                      ))}
                      {/* Scrollable columns */}
                      {scrollableColumns.map((col) => (
                        <td
                          key={col.key}
                          className={cn(
                            'px-2 py-1 text-sm truncate max-w-0',
                            col.type === 'number' && 'text-right tabular-nums',
                            col.key === 'overallGpa' && (record.overallGpa as number) >= 8 && 'text-emerald-600 dark:text-emerald-400 font-medium',
                            col.key === 'currentArrear' && (record.currentArrear as number) > 0 && 'text-red-600 dark:text-red-400',
                            col.key === 'placed' && (record.placed as string) !== '' && 'text-emerald-600 dark:text-emerald-400 font-medium',
                          )}
                          style={{ width: col.width, minWidth: col.width }}
                          onDoubleClick={() => handleStartEdit(row, col.key)}
                        >
                          {isSavingRow && !isEditing(col.key) ? (
                            <Loader2 className="size-3 animate-spin inline" />
                          ) : isEditing(col.key) ? (
                            <InlineEdit
                              col={col}
                              value={editValue}
                              onChange={setEditValue}
                              onKeyDown={handleEditKeyDown}
                              onBlur={handleSaveEdit}
                              autoFocus
                            />
                          ) : (
                            <CellDisplay col={col} value={record[col.key]} />
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ height: `${rowVirtualizer.getTotalSize()}px` }} className="pointer-events-none" />
          </div>
        )}
      </div>

      {/* ── Pagination ── */}
      <div className="flex items-center justify-between border-t px-4 py-2 bg-background shrink-0">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{totalStudents} records</span>
          <span>·</span>
          <span>Page {page} of {totalPages || 1}</span>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(pageSize)} onValueChange={(v) => useAppStore.getState().setPageSize(Number(v))}>
            <SelectTrigger className="h-8 w-20 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
              <SelectItem value="200">200</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" className="h-8 w-8" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* ── Dialogs ── */}

      <BulkEditDialog open={bulkEditOpen} onOpenChange={setBulkEditOpen} />
      <ExportDialog open={exportDialogOpen} onOpenChange={setExportDialogOpen} />
    </div>
  );
}

/* ── Cell Display ── */
function CellDisplay({ col, value }: { col: ColumnDef; value: unknown }) {
  const str = value === null || value === undefined ? '' : String(value);
  if (col.type === 'email' && str) return <a href={`mailto:${str}`} className="text-primary hover:underline truncate block">{str}</a>;
  if (col.type === 'phone' && str) return <a href={`tel:${str}`} className="text-primary hover:underline truncate block">{str}</a>;
  if (col.key === 'placed') {
    return str ? (
      <span className="inline-flex items-center gap-1"><Check className="size-3 text-emerald-500" />{str}</span>
    ) : (
      <span className="text-muted-foreground text-xs">Not Placed</span>
    );
  }
  if (col.key === 'gender') {
    return str === 'Female' || str === 'F' || str === 'female' || str === 'f'
      ? <span className="text-pink-600 dark:text-pink-400">{str}</span>
      : <span>{str}</span>;
  }
  if (col.type === 'number' && str !== '' && !isNaN(Number(str))) {
    return <span>{Number(str) % 1 === 0 ? Number(str) : Number(str).toFixed(2)}</span>;
  }
  return <span>{str || '—'}</span>;
}

/* ── Inline Edit ── */
function InlineEdit({ col, value, onChange, onKeyDown, onBlur, autoFocus }: {
  col: ColumnDef; value: string; onChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void; onBlur: () => void; autoFocus?: boolean;
}) {
  if (col.type === 'select') {
    const options = col.key === 'gender'
      ? ['Male', 'Female', 'M', 'F']
      : [];
    return (
      <Select value={value} onValueChange={onChange} autoFocus={autoFocus}>
        <SelectTrigger className="h-7 text-xs w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }
  return (
    <Input
      className="h-7 text-xs"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      autoFocus={autoFocus}
      type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   UPLOAD VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function UploadView() {
  const { isUploading, setIsUploading, setActiveView } = useAppStore();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (f: File) => {
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
      setError('Invalid file type. Only .xlsx, .xls, .csv files are allowed.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleFileSelect = (f: File) => {
    if (validateFile(f)) { setFile(f); setProgress(0); setResult(null); }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setProgress(0);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload');

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
      };

      const uploadPromise = new Promise<{ success: boolean; data?: ImportResult; error?: string }>((resolve, reject) => {
        xhr.onload = () => {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch { reject(new Error('Invalid response')); }
        };
        xhr.onerror = () => reject(new Error('Upload failed'));
      });

      xhr.send(formData);
      const json = await uploadPromise;

      if (json.success && json.data) {
        setResult(json.data);
        toast.success(`Import complete: ${json.data.insertedCount} inserted, ${json.data.updatedCount} updated`);
      } else {
        setError(json.error || 'Upload failed');
        toast.error(json.error || 'Upload failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      toast.error('Upload failed');
    }
    setIsUploading(false);
  };

  const handleDownloadErrors = () => {
    if (!result || result.errors.length === 0) return;
    const headers = 'Row,Reg No,Field,Error,Value\n';
    const csv = headers + result.errors.map((e) => `${e.row},"${e.regNo}","${e.field}","${e.message}","${e.value}"`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'error-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Data</h1>
        <p className="text-muted-foreground text-sm mt-1">Import student data from Excel or CSV files</p>
      </div>

      {/* Drop Zone */}
      {!result && (
        <div
          className={cn(
            'border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer',
            dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50',
          )}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }} />
          <UploadCloud className="size-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-sm font-medium">Drag & drop your Excel file here</p>
          <p className="text-xs text-muted-foreground mt-1">Supports .xlsx, .xls, .csv files</p>
          <Button variant="outline" size="sm" className="mt-4">Browse Files</Button>
        </div>
      )}

      {/* Error */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-medium">Error: {error}</p>
          </CardContent>
        </Card>
      )}

      {/* File Selected + Upload */}
      {file && !result && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="size-8 text-emerald-500" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setFile(null); setError(null); }}>
                <X className="size-4" />
              </Button>
            </div>

            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Uploading...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            <Button onClick={handleUpload} disabled={isUploading} className="w-full">
              {isUploading ? <><Loader2 className="size-4 mr-2 animate-spin" /> Uploading...</> : <><Upload className="size-4 mr-2" /> Upload File</>}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Import Summary */}
      {result && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Import Summary</CardTitle>
              <CardDescription>{file?.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold">{result.totalRecords}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-emerald-500/10">
                  <p className="text-2xl font-bold text-emerald-600">{result.insertedCount}</p>
                  <p className="text-xs text-muted-foreground">Inserted</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-blue-500/10">
                  <p className="text-2xl font-bold text-blue-600">{result.updatedCount}</p>
                  <p className="text-xs text-muted-foreground">Updated</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-yellow-500/10">
                  <p className="text-2xl font-bold text-yellow-600">{result.skippedCount}</p>
                  <p className="text-xs text-muted-foreground">Skipped</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-red-500/10">
                  <p className="text-2xl font-bold text-red-600">{result.failedCount}</p>
                  <p className="text-xs text-muted-foreground">Failed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {result.errors.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base text-destructive">Errors ({result.errors.length})</CardTitle>
                  <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleDownloadErrors}>
                    <Download className="size-3" /> Download Report
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-64">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-1.5 px-2 font-medium">Row</th>
                        <th className="text-left py-1.5 px-2 font-medium">Reg No</th>
                        <th className="text-left py-1.5 px-2 font-medium">Field</th>
                        <th className="text-left py-1.5 px-2 font-medium">Error</th>
                        <th className="text-left py-1.5 px-2 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.errors.slice(0, 50).map((err, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-1.5 px-2">{err.row}</td>
                          <td className="py-1.5 px-2">{err.regNo}</td>
                          <td className="py-1.5 px-2">{err.field}</td>
                          <td className="py-1.5 px-2 text-destructive">{err.message}</td>
                          <td className="py-1.5 px-2 truncate max-w-[120px]">{err.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollArea>
                {result.errors.length > 50 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">Showing first 50 of {result.errors.length} errors</p>
                )}
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => { setFile(null); setResult(null); setError(null); setProgress(0); }}>Upload Another</Button>
            <Button onClick={() => setActiveView('spreadsheet')}>Go to Spreadsheet</Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   IMPORT HISTORY VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function ImportHistoryView() {
  const [history, setHistory] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [rollbackTarget, setRollbackTarget] = useState<{ id: string; name: string } | null>(null);
  const [rollingBack, setRollingBack] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/import-history');
      const json = await res.json();
      if (json.data) setHistory(json.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/import-history');
        const json = await res.json();
        if (json.data && !cancelled) setHistory(json.data);
      } catch { /* ignore */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const handleRollback = async () => {
    if (!rollbackTarget) return;
    setRollingBack(true);
    try {
      const res = await fetch('/api/import-history/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ importId: rollbackTarget.id }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Rolled back ${json.deleted} records`);
        fetchHistory();
      } else {
        toast.error(json.error || 'Rollback failed');
      }
    } catch { toast.error('Network error'); }
    setRollingBack(false);
    setRollbackTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Import History</h1>
          <p className="text-muted-foreground text-sm mt-1">Track and manage your data imports</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchHistory}><RotateCcw className="size-4 mr-2" />Refresh</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : history.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <History className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No import history yet</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[calc(100vh-14rem)]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm">
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">File Name</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Records</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Inserted</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Updated</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Skipped</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Failed</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => {
                    const status = String(item.status || 'completed');
                    return (
                      <tr key={String(item.id)} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 text-xs">{new Date(String(item.createdAt)).toLocaleString()}</td>
                        <td className="py-3 px-4 font-medium truncate max-w-[200px]">{String(item.fileName)}</td>
                        <td className="py-3 px-4 text-right tabular-nums">{Number(item.totalRecords)}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-emerald-600">{Number(item.insertedCount)}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-blue-600">{Number(item.updatedCount)}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-yellow-600">{Number(item.skippedCount)}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-red-600">{Number(item.failedCount)}</td>
                        <td className="py-3 px-4">
                          <Badge variant={status === 'completed' ? 'default' : status === 'rolled_back' ? 'destructive' : 'secondary'} className="text-[10px]">
                            {status === 'completed' ? 'Completed' : status === 'rolled_back' ? 'Rolled Back' : status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {status === 'completed' && (
                            <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => setRollbackTarget({ id: String(item.id), name: String(item.fileName) })}>
                              Rollback
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!rollbackTarget} onOpenChange={() => setRollbackTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Rollback</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all student records imported from &quot;{rollbackTarget?.name}&quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={rollingBack}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRollback} disabled={rollingBack} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {rollingBack && <Loader2 className="size-4 mr-2 animate-spin" />}
              Rollback Import
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   AUDIT LOG VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function AuditLogView() {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/audit-log');
      const json = await res.json();
      if (json.data) setLogs(json.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/audit-log');
        const json = await res.json();
        if (json.data && !cancelled) setLogs(json.data);
      } catch { /* ignore */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const getActionBadge = (action: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      IMPORT: { variant: 'default', label: 'Import' },
      EXPORT: { variant: 'secondary', label: 'Export' },
      EDIT: { variant: 'outline', label: 'Edit' },
      DELETE: { variant: 'destructive', label: 'Delete' },
      BULK_UPDATE: { variant: 'outline', label: 'Bulk Update' },
      BULK_DELETE: { variant: 'destructive', label: 'Bulk Delete' },
      ROLLBACK_IMPORT: { variant: 'destructive', label: 'Rollback' },
      UPDATE_SETTINGS: { variant: 'secondary', label: 'Settings' },
    };
    return map[action] || { variant: 'secondary' as const, label: action };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-muted-foreground text-sm mt-1">Track all changes to your data</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchLogs}><RotateCcw className="size-4 mr-2" />Refresh</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <FileText className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No audit logs yet</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[calc(100vh-14rem)]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm">
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Date/Time</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Action</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Entity</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => {
                    const badge = getActionBadge(String(log.action));
                    let details: Record<string, unknown> = {};
                    try { details = JSON.parse(String(log.details || '{}')); } catch { /* ignore */ }
                    return (
                      <tr key={String(log.id)} className="border-b last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 text-xs whitespace-nowrap">{new Date(String(log.createdAt)).toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <Badge variant={badge.variant} className="text-[10px]">{badge.label}</Badge>
                        </td>
                        <td className="py-3 px-4 text-xs">{String(log.entity || '')}</td>
                        <td className="py-3 px-4 text-xs text-muted-foreground truncate max-w-[300px]">
                          {Object.entries(details).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`).join(', ')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SETTINGS VIEW
   ═══════════════════════════════════════════════════════════════════════════ */

function SettingsView() {
  const { columns, setColumns, toggleColumnVisibility } = useAppStore();
  const [settings, setSettings] = useState({
    appName: 'DataFilter Pro',
    exportFormat: 'xlsx',
    pageSize: '50',
    autoSave: 'true',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/settings');
        const json = await res.json();
        if (json.data) setSettings((prev) => ({ ...prev, ...json.data }));
      } catch { /* ignore */ }
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (json.success) toast.success('Settings saved');
      else toast.error(json.error || 'Failed to save');
    } catch { toast.error('Network error'); }
    setSaving(false);
  };

  const handleReset = () => {
    const defaults = { appName: 'DataFilter Pro', exportFormat: 'xlsx', pageSize: '50', autoSave: 'true' };
    setSettings(defaults);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure your application preferences</p>
      </div>

      {loading ? (
        <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Application Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Application Name</Label>
                <Input value={settings.appName} onChange={(e) => setSettings({ ...settings, appName: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label>Default Export Format</Label>
                <Select value={settings.exportFormat} onValueChange={(v) => setSettings({ ...settings, exportFormat: v })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Default Page Size</Label>
                <Select value={settings.pageSize} onValueChange={(v) => setSettings({ ...settings, pageSize: v })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                    <SelectItem value="200">200</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="auto-save" checked={settings.autoSave === 'true'} onCheckedChange={(v) => setSettings({ ...settings, autoSave: String(v) })} />
                <Label htmlFor="auto-save">Auto Save</Label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Column Visibility</CardTitle>
              <CardDescription>Toggle which columns are visible in the spreadsheet</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {columns.map((col) => (
                  <div key={col.key} className="flex items-center gap-2 py-1">
                    <Checkbox id={`col-${col.key}`} checked={col.visible} onCheckedChange={() => toggleColumnVisibility(col.key)} />
                    <Label htmlFor={`col-${col.key}`} className="text-sm cursor-pointer flex-1">{col.label}</Label>
                    {col.pinned && <Badge variant="secondary" className="text-[10px] px-1.5">{col.pinned}</Badge>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={handleReset}>Reset to Defaults</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
              Save Settings
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */

export default function Home() {
  const { activeView, sidebarOpen, setSidebarOpen } = useAppStore();
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = useIsMobile();

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex min-h-screen bg-background">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
        />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Mobile header */}
          {isMobile && (
            <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setSidebarOpen(true)}>
                <ChevronsUpDown className="size-4" />
              </Button>
              <FileSpreadsheet className="size-5 text-primary" />
              <span className="font-bold text-sm">DataFilter Pro</span>
            </header>
          )}

          <div className="flex-1 p-4 md:p-6 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className={cn(activeView === 'spreadsheet' && '-m-4 md:-m-6')}
              >
                {activeView === 'dashboard' && <DashboardView />}
                {activeView === 'spreadsheet' && <SpreadsheetView />}
                {activeView === 'upload' && <UploadView />}
                {activeView === 'import-history' && <ImportHistoryView />}
                {activeView === 'audit-log' && <AuditLogView />}
                {activeView === 'settings' && <SettingsView />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <Toaster richColors position="bottom-right" />
    </TooltipProvider>
  );
}