# Design Guidelines for Võ Lâm Truyền Kỳ Script Validator & Bug Fixing Tool

## Design Approach
**Utility-Focused Design System Approach** - Following Material Design principles for a productivity-focused code editing and validation tool. This is a developer-centric application where efficiency and code readability are paramount.

## Core Design Elements

### A. Color Palette
**Dark Mode Primary** (default):
- Background: 220 13% 9% (Deep slate for reduced eye strain during coding)
- Surface: 220 13% 14% (Elevated surfaces and panels)
- Primary: 217 91% 60% (Blue for actions and highlights) 
- Error: 0 84% 60% (Clear red for bugs and errors)
- Warning: 38 92% 50% (Amber for potential issues)
- Success: 142 76% 36% (Green for validation success)
- Text: 220 9% 89% (High contrast readable text)

**Light Mode** (optional):
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Same accent colors with adjusted lightness for contrast

### B. Typography
**Primary Font**: 'JetBrains Mono', 'Fira Code', monospace (for code editing)
**UI Font**: 'Inter', sans-serif (for interface elements)

**Hierarchy**:
- H1: 24px, semibold (Tool title)
- H2: 20px, medium (Section headers)
- Body: 14px, regular (General text)
- Code: 13px, regular, monospace (Script content)
- Caption: 12px, regular (File info, timestamps)

### C. Layout System
**Spacing Units**: Tailwind 2, 4, 6, 8, 12, 16
- Tight spacing (2, 4) for code elements and inline components
- Medium spacing (6, 8) for card padding and form elements  
- Generous spacing (12, 16) for section separation

**Grid**: Split-screen layout with code editor (60%) and validation panel (40%)

### D. Component Library

**Navigation**:
- Top toolbar with file operations (Open, Save, Validate)
- Breadcrumb navigation for file paths
- Tabbed interface for multiple open scripts

**Code Editor**:
- Syntax highlighting for Lua with VLT-specific keywords
- Line numbers with error indicators
- Collapsible code sections
- Find/replace functionality

**Validation Panel**:
- Error list with severity icons (critical, warning, suggestion)
- Click-to-navigate error locations
- Expandable error details with fix suggestions
- Progress indicators for validation status

**Forms & Controls**:
- File upload dropzone with drag-and-drop
- Settings panel with toggle switches for validation rules
- Search bars with filter options
- Action buttons with clear hierarchy (primary, secondary, danger)

**Data Display**:
- Code diff viewer for before/after comparisons
- Statistics cards showing error counts and fix suggestions
- File tree navigation with status indicators
- Log viewer for validation history

**Overlays**:
- Modal dialogs for file operations and confirmations
- Tooltip overlays for function explanations and error details
- Slide-out panels for advanced settings

### E. Animations
Minimal and functional only:
- Subtle fade-in for validation results (200ms)
- Smooth scrolling to error locations
- Loading spinners for file processing

## Key Design Principles
1. **Code-First**: Every design decision prioritizes code readability and editing efficiency
2. **Error Clarity**: Bugs and issues are immediately visible with clear visual hierarchy
3. **Developer Workflow**: Familiar patterns from popular IDEs and code editors
4. **Vietnamese Support**: Full UTF-8 support for Vietnamese text in comments and strings
5. **Performance**: Fast rendering of large script files without UI lag

## Images
No large hero images needed. Small icons only:
- File type icons (16x16px) for .lua files
- Status indicator icons (12x12px) for errors/warnings/success
- Tool icons (20x20px) for editor functions (save, validate, search)

This creates a professional, efficient tool that VLT server administrators can use confidently for script management and debugging.