import React, { useState } from 'react';
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Filter,
  Check,
  X,
  AlertCircle,
  Code2,
  Sparkles,
  HelpCircle,
  Edit3,
  Layers,
  ChevronDown,
  CornerDownRight,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  Zap,
  Activity
} from 'lucide-react';

// Types
export type OperandType = 'column' | 'function' | 'literal';

export interface FormulaSlot {
  type: OperandType;
  value: string;
  display: string;
}

export interface ConditionRow {
  id: string;
  conjunction: 'AND' | 'OR';
  leftOperand: FormulaSlot;
  operator: string;
  rightOperand: FormulaSlot;
}

export interface ConditionGroup {
  id: string;
  isGroup: true;
  conjunction: 'AND' | 'OR';
  conditions: ConditionRow[];
}

export type ConditionItem = ConditionRow | ConditionGroup;

export interface WhenBranch {
  id: string;
  conditions: ConditionItem[];
  thenResult: FormulaSlot;
}

const AVAILABLE_COLUMNS = [
  { name: 'transaction_amount', type: 'NUMERIC' },
  { name: 'account_type', type: 'STRING' },
  { name: 'risk_score', type: 'NUMERIC' },
  { name: 'compliance_status', type: 'STRING' },
  { name: 'merchant_category', type: 'STRING' },
  { name: 'is_flagged', type: 'BOOLEAN' },
];

const FUNCTIONS = ['UPPER', 'LOWER', 'TRIM', 'COALESCE', 'ABS', 'ROUND'];

const OPERATORS = [
  { label: '=', value: '=' },
  { label: '!=', value: '!=' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<', value: '<' },
  { label: '<=', value: '<=' },
  { label: 'contains (LIKE)', value: 'LIKE' },
  { label: 'is empty', value: 'IS NULL' },
  { label: 'is not empty', value: 'IS NOT NULL' },
  { label: 'IS TRUE', value: 'IS TRUE' },
  { label: 'IS FALSE', value: 'IS FALSE' },
];

// Initial mock state matching finance dashboard scenario
const INITIAL_BRANCHES: WhenBranch[] = [
  {
    id: 'b1',
    conditions: [
      {
        id: 'c1',
        conjunction: 'AND',
        leftOperand: { type: 'column', value: 'risk_score', display: '[ 📊 risk_score ]' },
        operator: '>=',
        rightOperand: { type: 'literal', value: '85', display: '85' },
      },
    ],
    thenResult: { type: 'literal', value: "'CRITICAL_RISK'", display: "'CRITICAL_RISK'" },
  },
  {
    id: 'b2',
    conditions: [
      {
        id: 'c2',
        conjunction: 'AND',
        leftOperand: { type: 'column', value: 'transaction_amount', display: '[ 📊 transaction_amount ]' },
        operator: '>',
        rightOperand: { type: 'literal', value: '50000', display: '50000' },
      },
      {
        id: 'g1',
        isGroup: true,
        conjunction: 'AND',
        conditions: [
          {
            id: 'c3',
            conjunction: 'AND',
            leftOperand: { type: 'column', value: 'compliance_status', display: '[ 📊 compliance_status ]' },
            operator: '=',
            rightOperand: { type: 'literal', value: "'PASSED'", display: "'PASSED'" },
          },
          {
            id: 'c4',
            conjunction: 'OR',
            leftOperand: { type: 'column', value: 'compliance_status', display: '[ 📊 compliance_status ]' },
            operator: '=',
            rightOperand: { type: 'literal', value: "'EXEMPT'", display: "'EXEMPT'" },
          },
        ],
      },
    ],
    thenResult: { type: 'literal', value: "'HIGH_VALUE_AUDITED'", display: "'HIGH_VALUE_AUDITED'" },
  },
  {
    id: 'b3',
    // PURE CONDITION GROUPS AT PEER HIERARCHY
    conditions: [
      {
        id: 'g2',
        isGroup: true,
        conjunction: 'AND',
        conditions: [
          {
            id: 'c5',
            conjunction: 'AND',
            leftOperand: { type: 'column', value: 'account_type', display: '[ 📊 account_type ]' },
            operator: '=',
            rightOperand: { type: 'literal', value: "'INSTITUTIONAL'", display: "'INSTITUTIONAL'" },
          },
          {
            id: 'c6',
            conjunction: 'OR',
            leftOperand: { type: 'column', value: 'account_type', display: '[ 📊 account_type ]' },
            operator: '=',
            rightOperand: { type: 'literal', value: "'TREASURY'", display: "'TREASURY'" },
          },
        ],
      },
      {
        id: 'g3',
        isGroup: true,
        conjunction: 'AND',
        conditions: [
          {
            id: 'c7',
            conjunction: 'AND',
            leftOperand: { type: 'column', value: 'transaction_amount', display: '[ 📊 transaction_amount ]' },
            operator: '>',
            rightOperand: { type: 'literal', value: '100000', display: '100000' },
          },
          {
            id: 'c8',
            conjunction: 'OR',
            leftOperand: { type: 'column', value: 'risk_score', display: '[ 📊 risk_score ]' },
            operator: '<=',
            rightOperand: { type: 'literal', value: '10', display: '10' },
          },
        ],
      },
    ],
    thenResult: { type: 'literal', value: "'PRIME_TIER'", display: "'PRIME_TIER'" },
  },
];

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [branches, setBranches] = useState<WhenBranch[]>(INITIAL_BRANCHES);
  const [elseResult, setElseResult] = useState<FormulaSlot>({
    type: 'literal',
    value: "'STANDARD_RETAIL'",
    display: "'STANDARD_RETAIL'",
  });
  
  const [appliedState, setAppliedState] = useState<{
    branches: WhenBranch[];
    elseResult: FormulaSlot;
    configured: boolean;
  }>({
    branches: INITIAL_BRANCHES,
    elseResult: { type: 'literal', value: "'STANDARD_RETAIL'", display: "'STANDARD_RETAIL'" },
    configured: true,
  });

  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [activeFilterMenu, setActiveFilterMenu] = useState<string | null>(null);
  const [activeFormulaPicker, setActiveFormulaPicker] = useState<{
    branchId: string;
    itemId?: string;
    field: 'left' | 'right' | 'then' | 'else';
  } | null>(null);
  const [showSqlPreview, setShowSqlPreview] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Helper to compile SQLX for preview
  const compileConditionItem = (item: ConditionItem, index: number): string => {
    const prefix = index > 0 ? ` ${item.conjunction} ` : '';
    if ('isGroup' in item && item.isGroup) {
      const groupInner = item.conditions
        .map((c, i) => compileConditionItem(c, i))
        .join('');
      return `${prefix}( ${groupInner} )`;
    } else {
      const row = item as ConditionRow;
      const noRightOp = ['IS NULL', 'IS NOT NULL', 'IS TRUE', 'IS FALSE'].includes(row.operator);
      const rightPart = noRightOp ? '' : ` ${row.rightOperand.value || '?'}`;
      return `${prefix}${row.leftOperand.value || '?'} ${row.operator}${rightPart}`;
    }
  };

  const compiledSql = `CASE\n${branches
    .map(
      (b) =>
        `  WHEN ${b.conditions.map((c, i) => compileConditionItem(c, i)).join('')} THEN ${b.thenResult.value || 'NULL'}`
    )
    .join('\n')}\n  ELSE ${elseResult.value || 'NULL'}\nEND AS tier_classification`;

  // Reordering branches
  const moveBranch = (index: number, direction: 'up' | 'down') => {
    const newBranches = [...branches];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newBranches.length) return;
    const temp = newBranches[index];
    newBranches[index] = newBranches[targetIdx];
    newBranches[targetIdx] = temp;
    setBranches(newBranches);
  };

  // Add Branch
  const addBranch = () => {
    const newBranch: WhenBranch = {
      id: `b_${Date.now()}`,
      conditions: [
        {
          id: `c_${Date.now()}`,
          conjunction: 'AND',
          leftOperand: { type: 'column', value: 'transaction_amount', display: '[ 📊 transaction_amount ]' },
          operator: '=',
          rightOperand: { type: 'literal', value: "0", display: "0" },
        },
      ],
      thenResult: { type: 'literal', value: "''", display: "''" },
    };
    setBranches([...branches, newBranch]);
  };

  // Delete Branch
  const deleteBranch = (branchId: string) => {
    if (branches.length <= 1) return;
    setBranches(branches.filter((b) => b.id !== branchId));
  };

  // Filter Dropdown Actions
  const addConditionToBranch = (branchId: string, conjunction: 'AND' | 'OR', targetGroupId?: string) => {
    setBranches((prev) =>
      prev.map((b) => {
        if (b.id !== branchId) return b;

        const newRow: ConditionRow = {
          id: `c_${Date.now()}`,
          conjunction,
          leftOperand: { type: 'column', value: '', display: '' },
          operator: '=',
          rightOperand: { type: 'literal', value: '', display: '' },
        };

        if (!targetGroupId) {
          return { ...b, conditions: [...b.conditions, newRow] };
        } else {
          return {
            ...b,
            conditions: b.conditions.map((item) => {
              if ('isGroup' in item && item.id === targetGroupId) {
                return { ...item, conditions: [...item.conditions, newRow] };
              }
              return item;
            }),
          };
        }
      })
    );
    setActiveFilterMenu(null);
  };

  const addConditionGroupToBranch = (branchId: string) => {
    setBranches((prev) =>
      prev.map((b) => {
        if (b.id !== branchId) return b;
        const newGroup: ConditionGroup = {
          id: `g_${Date.now()}`,
          isGroup: true,
          conjunction: 'AND',
          conditions: [
            {
              id: `c_${Date.now()}_1`,
              conjunction: 'AND',
              leftOperand: { type: 'column', value: '', display: '' },
              operator: '=',
              rightOperand: { type: 'literal', value: '', display: '' },
            },
            {
              id: `c_${Date.now()}_2`,
              conjunction: 'OR',
              leftOperand: { type: 'column', value: '', display: '' },
              operator: '=',
              rightOperand: { type: 'literal', value: '', display: '' },
            },
          ],
        };
        return { ...b, conditions: [...b.conditions, newGroup] };
      })
    );
    setActiveFilterMenu(null);
  };

  // Toggle conjunction pill
  const toggleConjunction = (branchId: string, itemId: string, parentGroupId?: string) => {
    setBranches((prev) =>
      prev.map((b) => {
        if (b.id !== branchId) return b;

        const toggle = (conj: 'AND' | 'OR') => (conj === 'AND' ? 'OR' : 'AND');

        if (!parentGroupId) {
          return {
            ...b,
            conditions: b.conditions.map((c) => {
              if (c.id === itemId) return { ...c, conjunction: toggle(c.conjunction) };
              return c;
            }),
          };
        } else {
          return {
            ...b,
            conditions: b.conditions.map((item) => {
              if ('isGroup' in item && item.id === parentGroupId) {
                return {
                  ...item,
                  conditions: item.conditions.map((c) => {
                    if (c.id === itemId) return { ...c, conjunction: toggle(c.conjunction) };
                    return c;
                  }),
                };
              }
              return item;
            }),
          };
        }
      })
    );
  };

  // Delete condition item
  const deleteConditionRow = (branchId: string, rowId: string, parentGroupId?: string) => {
    setBranches((prev) =>
      prev.map((b) => {
        if (b.id !== branchId) return b;

        if (!parentGroupId) {
          if (b.conditions.length <= 1) return b;
          return { ...b, conditions: b.conditions.filter((c) => c.id !== rowId) };
        } else {
          return {
            ...b,
            conditions: b.conditions
              .map((item) => {
                if ('isGroup' in item && item.id === parentGroupId) {
                  const updated = item.conditions.filter((c) => c.id !== rowId);
                  if (updated.length === 0) return null;
                  return { ...item, conditions: updated };
                }
                return item;
              })
              .filter(Boolean) as ConditionItem[],
          };
        }
      })
    );
  };

  // Handle slot updates from Visual Formula Editor
  const updateSlotValue = (
    slot: FormulaSlot,
    branchId: string,
    field: 'left' | 'right' | 'then' | 'else',
    itemId?: string,
    parentGroupId?: string
  ) => {
    if (field === 'else') {
      setElseResult(slot);
      return;
    }

    setBranches((prev) =>
      prev.map((b) => {
        if (b.id !== branchId) return b;
        if (field === 'then') {
          return { ...b, thenResult: slot };
        }

        const updateItem = (item: ConditionRow): ConditionRow => {
          if (field === 'left') return { ...item, leftOperand: slot };
          if (field === 'right') return { ...item, rightOperand: slot };
          return item;
        };

        if (!parentGroupId) {
          return {
            ...b,
            conditions: b.conditions.map((c) => (c.id === itemId ? updateItem(c as ConditionRow) : c)),
          };
        } else {
          return {
            ...b,
            conditions: b.conditions.map((item) => {
              if ('isGroup' in item && item.id === parentGroupId) {
                return {
                  ...item,
                  conditions: item.conditions.map((c) => (c.id === itemId ? updateItem(c) : c)),
                };
              }
              return item;
            }),
          };
        }
      })
    );
  };

  // Validation before apply
  const handleApply = () => {
    const newErrors: Record<string, string> = {};
    branches.forEach((b) => {
      if (!b.thenResult.value) {
        newErrors[`b_${b.id}_then`] = 'THEN result is required';
      }
      b.conditions.forEach((c) => {
        if ('isGroup' in c && c.isGroup) {
          c.conditions.forEach((subC) => {
            if (!subC.leftOperand.value) newErrors[`c_${subC.id}_left`] = 'Left operand required';
            if (
              !['IS NULL', 'IS NOT NULL', 'IS TRUE', 'IS FALSE'].includes(subC.operator) &&
              !subC.rightOperand.value
            ) {
              newErrors[`c_${subC.id}_right`] = 'Right operand required';
            }
          });
        } else {
          const row = c as ConditionRow;
          if (!row.leftOperand.value) newErrors[`c_${row.id}_left`] = 'Left operand required';
          if (!['IS NULL', 'IS NOT NULL', 'IS TRUE', 'IS FALSE'].includes(row.operator) && !row.rightOperand.value) {
            newErrors[`c_${row.id}_right`] = 'Right operand required';
          }
        }
      });
    });

    if (!elseResult.value) {
      newErrors['else'] = 'ELSE fallback is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setAppliedState({
      branches,
      elseResult,
      configured: true,
    });
    setIsModalOpen(false);
  };

  // Formula Builder Popover Renderer
  const renderFormulaSlotPicker = (
    slot: FormulaSlot,
    branchId: string,
    field: 'left' | 'right' | 'then' | 'else',
    itemId?: string,
    parentGroupId?: string,
    prohibitLiterals = false
  ) => {
    const isPickerOpen =
      activeFormulaPicker?.branchId === branchId &&
      activeFormulaPicker?.field === field &&
      activeFormulaPicker?.itemId === itemId;

    const errorKey = itemId ? `c_${itemId}_${field}` : field === 'then' ? `b_${branchId}_then` : 'else';
    const hasError = errors[errorKey];

    return (
      <div className="relative inline-block flex-1 min-w-[200px]">
        <div
          onClick={() =>
            setActiveFormulaPicker(
              isPickerOpen
                ? null
                : { branchId, itemId, field }
            )
          }
          className={`cursor-pointer px-3.5 py-2 rounded-xl border text-xs font-mono flex items-center justify-between transition-all shadow-xs ${
            hasError
              ? 'border-rose-500/80 bg-rose-950/30 text-rose-200'
              : slot.value
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200 hover:border-emerald-400/80 hover:bg-emerald-950/50'
              : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
          }`}
        >
          <span className="truncate">{slot.display || '+ Select Column / Formula'}</span>
          <ChevronDown className="w-3.5 h-3.5 ml-2 opacity-60 flex-shrink-0 text-emerald-400" />
        </div>

        {hasError && <p className="text-xs text-rose-400 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{hasError}</p>}

        {isPickerOpen && (
          <div className="absolute top-full left-0 mt-1.5 w-76 bg-[#0c1322] border border-emerald-500/30 rounded-2xl shadow-2xl z-50 p-3.5 space-y-3 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Formula Builder
              </span>
              <button
                onClick={() => setActiveFormulaPicker(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Columns */}
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <span>📊 Select Column</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {AVAILABLE_COLUMNS.map((col) => (
                  <button
                    key={col.name}
                    onClick={() => {
                      updateSlotValue(
                        { type: 'column', value: col.name, display: `[ 📊 ${col.name} ]` },
                        branchId,
                        field,
                        itemId,
                        parentGroupId
                      );
                      setActiveFormulaPicker(null);
                    }}
                    className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-slate-900/90 hover:bg-emerald-950/60 hover:text-emerald-200 text-slate-300 border border-slate-800 hover:border-emerald-500/40 truncate transition-colors"
                  >
                    {col.name} <span className="text-[10px] text-emerald-400/70 block font-mono">{col.type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Functions */}
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                <span>⚡ Functions</span>
              </p>
              <div className="flex flex-wrap gap-1">
                {FUNCTIONS.map((fn) => (
                  <button
                    key={fn}
                    onClick={() => {
                      updateSlotValue(
                        { type: 'function', value: `${fn}(transaction_amount)`, display: `${fn}([ 📊 transaction_amount ])` },
                        branchId,
                        field,
                        itemId,
                        parentGroupId
                      );
                      setActiveFormulaPicker(null);
                    }}
                    className="text-xs px-2 py-1 bg-slate-900 hover:bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded-md transition-colors font-mono"
                  >
                    {fn}(...)
                  </button>
                ))}
              </div>
            </div>

            {/* Literals */}
            {!prohibitLiterals && (
              <div>
                <p className="text-xs font-semibold text-slate-300 mb-1.5">
                  ✏️ Free-text Literal Value
                </p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="e.g. 'PRIME_TIER' or 50000"
                    defaultValue={slot.type === 'literal' ? slot.value : ''}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value;
                        updateSlotValue(
                          { type: 'literal', value: val, display: val },
                          branchId,
                          field,
                          itemId,
                          parentGroupId
                        );
                        setActiveFormulaPicker(null);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30">
      {/* Top Navigation Bar — Finance Dashboard Style */}
      <header className="border-b border-slate-800/80 bg-[#0c1322]/90 backdrop-blur-xl px-8 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 shadow-lg shadow-emerald-500/10">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-100">
                Matchmade Financial ETL Worker
              </h1>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> US-008 Spec
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Column Transformation & Conditional Logic Builder • Finance Dashboard Theme
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-4 mr-4 text-xs border-r border-slate-800 pr-6 text-slate-400">
            <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-emerald-400" /> BQ Dry Run Active</span>
            <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-teal-400" /> Latency &lt; 12ms</span>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-semibold text-xs transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer border border-emerald-400/30"
          >
            <Edit3 className="w-3.5 h-3.5" /> Open Conditional Modal
          </button>
        </div>
      </header>

      {/* Main Container / COL-EDIT Drawer Preview */}
      <main className="flex-1 p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Node Drawer Preview Card */}
        <div className="bg-[#0d1527]/90 border border-slate-800/90 rounded-3xl p-7 shadow-2xl space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-3 py-1 rounded-full">
                L2 ETL Worker Node
              </span>
              <h2 className="text-2xl font-extrabold text-white mt-2 tracking-tight">Column Edit (COL-EDIT) Config</h2>
              <p className="text-xs text-slate-400 mt-1">
                Configure type-safe column transformations and multi-branch condition trees.
              </p>
            </div>
            <div className="text-right bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl">
              <span className="text-[11px] text-slate-400 block">Worker Identifier:</span>
              <span className="text-xs font-mono font-bold text-emerald-400">col_edit_worker_01</span>
            </div>
          </div>

          {/* Column List */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Configured Output Columns (3)</h3>

            {/* Column 1: Standard */}
            <div className="bg-[#090e1a] border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200 text-sm">transaction_amount</span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">NUMERIC</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Get value from: <span className="font-mono text-slate-300">raw_amount</span></p>
              </div>
              <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg">Direct Mapping</span>
            </div>

            {/* Column 2: CONDITIONAL COLUMN CARD (US-008 Focus) */}
            <div className="bg-gradient-to-r from-emerald-950/30 via-[#0f1a2e] to-[#0a1120] border-2 border-emerald-500/40 rounded-2xl p-6 shadow-xl space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex items-start justify-between relative z-10">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-emerald-300 text-lg">tier_classification</span>
                    <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950 border border-emerald-500/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      STRING (CONDITIONAL)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Value Source: <span className="font-semibold text-emerald-300">Conditional</span>
                  </p>
                </div>

                {/* CTA Button directly on column card */}
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/25 flex items-center gap-2 cursor-pointer border border-emerald-400/30"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {appliedState.configured ? 'Edit Conditions' : '[Configure Conditional Logic]'}
                </button>
              </div>

              {/* Summary info if configured */}
              {appliedState.configured && (
                <div className="bg-[#070c17]/90 border border-emerald-500/20 rounded-xl p-3.5 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-slate-200 font-mono">
                      {appliedState.branches.length} WHEN branches configured • ELSE {appliedState.elseResult.value}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-medium bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Specs Applied
                  </span>
                </div>
              )}
            </div>

            {/* Column 3: Formula */}
            <div className="bg-[#090e1a] border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200 text-sm">risk_score</span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">NUMERIC</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Get value from: <span className="font-mono text-slate-300">ROUND(raw_risk * 100)</span></p>
              </div>
              <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg">Formula</span>
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* US-008 POPOVER MODAL CONTAINER — FINANCE DASHBOARD STYLING */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#04070e]/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0a101d] border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-8 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-7 py-4.5 border-b border-slate-800/80 bg-[#0e1628]/95 flex items-center justify-between sticky top-0 z-20">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/30">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Configure Conditional Logic</h3>
                  <p className="text-xs text-slate-400">
                    Target Column: <span className="font-mono font-semibold text-emerald-300">tier_classification (STRING)</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowConfirmClose(true)}
                className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-7 space-y-6 overflow-y-auto flex-1">
              {/* Top Helper Banner */}
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-emerald-200/90 shadow-inner">
                <HelpCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-300">Top-to-Bottom Evaluation Precedence</p>
                  <p className="text-slate-300/80 mt-0.5 leading-relaxed">
                    Branches are evaluated sequentially. Single conditions and Condition Group Blocks exist at equal peer hierarchy.
                  </p>
                </div>
              </div>

              {/* WHEN Branches */}
              <div className="space-y-6">
                {branches.map((branch, index) => (
                  <div
                    key={branch.id}
                    className="bg-[#070c16] border border-slate-800/90 rounded-2xl p-5 space-y-4 relative shadow-lg transition-all hover:border-slate-700/80"
                  >
                    {/* Branch Header */}
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="cursor-grab text-slate-500 hover:text-slate-300">
                          <GripVertical className="w-4 h-4 text-slate-500" />
                        </div>

                        {/* Sequence Badge */}
                        <span className="font-mono text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-xs">
                          WHEN #{index + 1}
                        </span>

                        {/* Quick Move Arrows */}
                        <div className="flex items-center gap-1">
                          <button
                            disabled={index === 0}
                            onClick={() => moveBranch(index, 'up')}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={index === branches.length - 1}
                            onClick={() => moveBranch(index, 'down')}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Header Actions: + Filter Dropdown & Delete Branch */}
                      <div className="flex items-center gap-2">
                        {/* + Filter Dropdown */}
                        <div className="relative">
                          <button
                            onClick={() =>
                              setActiveFilterMenu(activeFilterMenu === branch.id ? null : branch.id)
                            }
                            className="px-3.5 py-1.5 bg-[#0e1628] hover:bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700/80 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                          >
                            <Filter className="w-3.5 h-3.5 text-emerald-400" />
                            <span>+ Filter</span>
                            <ChevronDown className="w-3 h-3 opacity-60 text-emerald-400" />
                          </button>

                          {activeFilterMenu === branch.id && (
                            <div className="absolute right-0 top-full mt-1.5 w-60 bg-[#0c1322] border border-emerald-500/30 rounded-2xl shadow-2xl z-50 p-1.5 space-y-1">
                              <button
                                onClick={() => addConditionToBranch(branch.id, 'AND')}
                                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-emerald-950/60 hover:text-emerald-200 rounded-xl flex items-center gap-2"
                              >
                                <Plus className="w-3.5 h-3.5 text-emerald-400" /> + Add AND condition
                              </button>
                              <button
                                onClick={() => addConditionToBranch(branch.id, 'OR')}
                                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-emerald-950/60 hover:text-emerald-200 rounded-xl flex items-center gap-2"
                              >
                                <Plus className="w-3.5 h-3.5 text-teal-400" /> + Add OR condition
                              </button>
                              <div className="border-t border-slate-800 my-1"></div>
                              <button
                                onClick={() => addConditionGroupToBranch(branch.id)}
                                className="w-full text-left px-3 py-2 text-xs text-emerald-300 hover:bg-emerald-950/60 rounded-xl flex items-center gap-2 font-semibold"
                              >
                                <CornerDownRight className="w-3.5 h-3.5 text-emerald-400" /> + Add condition group ( ... )
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Delete Branch */}
                        <button
                          disabled={branches.length <= 1}
                          onClick={() => deleteBranch(branch.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 disabled:opacity-20 cursor-pointer"
                          title="Delete Branch"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Condition Items List */}
                    <div className="space-y-3.5 pl-1">
                      {branch.conditions.map((item, cIdx) => {
                        const isGroupItem = 'isGroup' in item && item.isGroup;

                        return (
                          <div key={item.id} className="space-y-2">
                            {/* PEER LEVEL CONJUNCTION PILL */}
                            {cIdx > 0 && (
                              <div className="flex items-center gap-2 py-0.5">
                                <button
                                  onClick={() => toggleConjunction(branch.id, item.id)}
                                  className={`text-[11px] font-mono font-bold px-3 py-1 rounded-lg border transition-all shadow-xs flex items-center gap-1 cursor-pointer ${
                                    item.conjunction === 'AND'
                                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900'
                                      : 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50 hover:bg-cyan-900'
                                  }`}
                                >
                                  {item.conjunction} <ChevronDown className="w-3 h-3" />
                                </button>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {isGroupItem ? '(Precedes Group Block)' : '(Precedes Condition Statement)'}
                                </span>
                              </div>
                            )}

                            {isGroupItem ? (
                              /* RENDER CONDITION GROUP CONTAINER */
                              <div className="bg-[#050912]/90 border-2 border-emerald-500/30 rounded-2xl p-4.5 space-y-3 relative shadow-inner">
                                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                                    <CornerDownRight className="w-3.5 h-3.5 text-emerald-400" /> ( Bracketed Condition Group )
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => addConditionToBranch(branch.id, 'AND', item.id)}
                                      className="text-[11px] text-emerald-300 hover:text-emerald-100 flex items-center gap-1 font-semibold"
                                    >
                                      <Plus className="w-3 h-3" /> Add Condition Inside
                                    </button>
                                    <button
                                      onClick={() => deleteConditionRow(branch.id, item.id)}
                                      className="text-slate-400 hover:text-rose-400 text-xs p-1"
                                      title="Delete Group"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Conditions inside group */}
                                <div className="space-y-2">
                                  {item.conditions.map((subC, subIdx) => (
                                    <div key={subC.id} className="flex items-center gap-2">
                                      {subIdx > 0 && (
                                        <button
                                          onClick={() => toggleConjunction(branch.id, subC.id, item.id)}
                                          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-md border transition-colors flex-shrink-0 ${
                                            subC.conjunction === 'AND'
                                              ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                                              : 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                                          }`}
                                        >
                                          {subC.conjunction} ▼
                                        </button>
                                      )}

                                      {/* Left Operand */}
                                      {renderFormulaSlotPicker(
                                        subC.leftOperand,
                                        branch.id,
                                        'left',
                                        subC.id,
                                        item.id,
                                        true
                                      )}

                                      {/* Operator */}
                                      <select
                                        value={subC.operator}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setBranches((prev) =>
                                            prev.map((b) => {
                                              if (b.id !== branch.id) return b;
                                              return {
                                                ...b,
                                                conditions: b.conditions.map((gi) => {
                                                  if ('isGroup' in gi && gi.id === item.id) {
                                                    return {
                                                      ...gi,
                                                      conditions: gi.conditions.map((sc) =>
                                                        sc.id === subC.id ? { ...sc, operator: val } : sc
                                                      ),
                                                    };
                                                  }
                                                  return gi;
                                                }),
                                              };
                                            })
                                          );
                                        }}
                                        className="bg-[#080d19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                                      >
                                        {OPERATORS.map((op) => (
                                          <option key={op.value} value={op.value}>
                                            {op.label}
                                          </option>
                                        ))}
                                      </select>

                                      {/* Right Operand */}
                                      {!['IS NULL', 'IS NOT NULL', 'IS TRUE', 'IS FALSE'].includes(
                                        subC.operator
                                      ) &&
                                        renderFormulaSlotPicker(
                                          subC.rightOperand,
                                          branch.id,
                                          'right',
                                          subC.id,
                                          item.id
                                        )}

                                      <button
                                        onClick={() => deleteConditionRow(branch.id, subC.id, item.id)}
                                        className="text-slate-500 hover:text-rose-400 p-1"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              /* RENDER STANDARD CONDITION ROW */
                              <div className="flex items-center gap-2">
                                {/* Left Operand Slot */}
                                {renderFormulaSlotPicker(
                                  (item as ConditionRow).leftOperand,
                                  branch.id,
                                  'left',
                                  item.id,
                                  undefined,
                                  true
                                )}

                                {/* Operator Dropdown */}
                                <select
                                  value={(item as ConditionRow).operator}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setBranches((prev) =>
                                      prev.map((b) => {
                                        if (b.id !== branch.id) return b;
                                        return {
                                          ...b,
                                          conditions: b.conditions.map((c) =>
                                            c.id === item.id ? { ...(c as ConditionRow), operator: val } : c
                                          ),
                                        };
                                      })
                                    );
                                  }}
                                  className="bg-[#080d19] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                                >
                                  {OPERATORS.map((op) => (
                                    <option key={op.value} value={op.value}>
                                      {op.label}
                                    </option>
                                  ))}
                                </select>

                                {/* Right Operand Slot */}
                                {!['IS NULL', 'IS NOT NULL', 'IS TRUE', 'IS FALSE'].includes(
                                  (item as ConditionRow).operator
                                ) &&
                                  renderFormulaSlotPicker(
                                    (item as ConditionRow).rightOperand,
                                    branch.id,
                                    'right',
                                    item.id
                                  )}

                                <button
                                  disabled={branch.conditions.length <= 1}
                                  onClick={() => deleteConditionRow(branch.id, item.id)}
                                  className="text-slate-500 hover:text-rose-400 disabled:opacity-20 p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* THEN Result Slot */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center gap-3">
                      <span className="font-bold font-mono text-xs text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-3 py-1 rounded-lg">
                        THEN Result
                      </span>
                      {renderFormulaSlotPicker(branch.thenResult, branch.id, 'then')}
                    </div>
                  </div>
                ))}
              </div>

              {/* ELSE Fallback Slot Card */}
              <div className="bg-[#070c16] border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-bold font-mono text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                    ELSE Fallback
                  </span>
                  <span className="text-xs text-slate-400">Default result if no WHEN condition matches:</span>
                </div>
                {renderFormulaSlotPicker(elseResult, 'else_branch', 'else')}
              </div>

              {/* Live SQL Preview Accordion */}
              <div className="border border-slate-800 rounded-2xl bg-[#060a14] overflow-hidden shadow-xl">
                <button
                  onClick={() => setShowSqlPreview(!showSqlPreview)}
                  className="w-full px-5 py-3 bg-[#0a101f] hover:bg-slate-900 flex items-center justify-between text-xs font-semibold text-slate-300 border-b border-slate-800/80 transition-colors"
                >
                  <span className="flex items-center gap-2 text-emerald-400 font-mono">
                    <Code2 className="w-4 h-4" /> BigQuery SQLX Compilation
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{showSqlPreview ? '[Hide Code]' : '[Show Code]'}</span>
                </button>
                {showSqlPreview && (
                  <pre className="p-5 text-xs font-mono text-emerald-300/90 bg-[#04070e] overflow-x-auto leading-relaxed selection:bg-emerald-500/40">
                    {compiledSql}
                  </pre>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-7 py-4.5 border-t border-slate-800/80 bg-[#0e1628]/95 flex items-center justify-between sticky bottom-0 z-20">
              <button
                onClick={addBranch}
                className="px-4 py-2.5 bg-[#091120] hover:bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700/80 flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4 text-emerald-400" /> + New condition branch
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowConfirmClose(true)}
                  className="px-4 py-2.5 text-slate-400 hover:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApply}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/25 flex items-center gap-2 cursor-pointer border border-emerald-400/30"
                >
                  <Check className="w-4 h-4" /> [Apply conditions]
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal on Close */}
      {showConfirmClose && (
        <div className="fixed inset-0 bg-[#04070e]/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#0d1424] border border-slate-700 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertCircle className="w-6 h-6" />
              <h4 className="font-bold text-slate-100 text-base">Discard unsaved changes?</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Discard unsaved conditional logic? Any unapplied changes will be lost and values will revert to previous settings.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 rounded-xl cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                onClick={() => {
                  setShowConfirmClose(false);
                  setIsModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl cursor-pointer shadow-lg shadow-rose-600/20"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
