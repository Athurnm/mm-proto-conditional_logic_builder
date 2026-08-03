# Matchmade Conditional Logic Builder Prototype

An interactive, visual **Conditional Logic & Formula Builder** prototype built for Matchmade. This tool enables users to visually construct complex multi-branch conditional expressions (`WHEN ... THEN ... ELSE`), nested condition groups with bracket logic (`AND`/`OR`), operand slot targeting (columns, functions, literals), and real-time SQL formula previews.

---

## 🌟 Key Features

* **Multi-Branch WHEN - THEN Logic**:
  * Create, edit, and reorder `WHEN ... THEN` evaluation branches.
  * Drag / move branches up and down to adjust precedence.
  * Fallback `ELSE` default value configuration.

* **Nested Grouping & Bracket Condition Logic**:
  * Group conditions into sub-clauses with explicit bracket boundaries (`(` ... `)`).
  * Toggle boolean conjunctions (`AND` / `OR`) per condition line or group level.

* **Flexible Operand Slotting**:
  * Configure left and right operands using **Columns**, **Functions** (`UPPER`, `LOWER`, `COALESCE`, `ABS`, etc.), or **Literals**.
  * Operator dropdown supporting arithmetic comparisons (`=`, `!=`, `>`, `>=`, `<`, `<=`), string matching (`LIKE`), state checks (`IS NULL`, `IS NOT NULL`), and boolean evaluations.

* **Live SQL Code Generation & Validation**:
  * Real-time SQL `CASE WHEN ...` preview sync.
  * Interactive error checking & validation diagnostics for incomplete conditions or missing values.

* **Modern Dark/Light UI Aesthetics**:
  * High-contrast design tokens, smooth micro-interactions, clean glassmorphism accents, and responsive controls using Tailwind CSS v4 and Lucide icons.

---

## 🛠️ Tech Stack

* **Core**: React 19, TypeScript
* **Build Tool**: Vite 8
* **Styling**: Tailwind CSS v4
* **Icons**: Lucide React (`lucide-react`)
* **Linting**: Oxlint

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

---

## 📁 Project Structure

```
conditional-logic-builder/
├── src/
│   ├── App.tsx          # Main Conditional Logic Builder component & interactive workspace
│   ├── App.css          # Styling overrides & utility classes
│   ├── index.css        # Tailwind CSS imports & global design tokens
│   └── main.tsx         # React application entrypoint
├── index.html           # HTML template
├── package.json         # Project dependencies & scripts
└── vite.config.ts       # Vite configuration
```

---

## 📄 License & Attribution

Internal prototype for **Matchmade**. Created with ❤️ by the Matchmade Product Management & Engineering team.
