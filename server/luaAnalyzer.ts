import { ValidationIssue } from '@shared/schema';

interface LuaFunction {
  name: string;
  startLine: number;
  endLine: number;
  content: string;
  hasValidation: boolean;
  parameters: string[];
}

interface MenuOption {
  display: string;
  functionName: string;
  line: number;
}

export class VLTLuaAnalyzer {
  private content: string;
  private lines: string[];
  private functions: LuaFunction[] = [];
  private menuOptions: MenuOption[] = [];

  constructor(content: string) {
    this.content = content;
    this.lines = content.split('\n');
    this.parseFunctions();
    this.parseMenuOptions();
  }

  private parseFunctions() {
    let currentFunction: LuaFunction | null = null;
    let braceDepth = 0;

    for (let i = 0; i < this.lines.length; i++) {
      const line = this.lines[i].trim();
      
      // Detect function start
      const functionMatch = line.match(/function\s+(\w+)\s*\((.*?)\)/);
      if (functionMatch) {
        if (currentFunction) {
          currentFunction.endLine = i - 1;
          this.functions.push(currentFunction);
        }
        
        currentFunction = {
          name: functionMatch[1],
          startLine: i + 1,
          endLine: i + 1,
          content: '',
          hasValidation: false,
          parameters: functionMatch[2] ? functionMatch[2].split(',').map(p => p.trim()) : []
        };
      }

      // Check for validation patterns in current function
      if (currentFunction) {
        currentFunction.content += line + '\n';
        
        if (line.includes('nSilverCount') || line.includes('CalcEquiproomItemCount')) {
          currentFunction.hasValidation = true;
        }
      }

      // Detect function end
      if (line === 'end' && currentFunction) {
        currentFunction.endLine = i + 1;
        this.functions.push(currentFunction);
        currentFunction = null;
      }
    }

    if (currentFunction) {
      currentFunction.endLine = this.lines.length;
      this.functions.push(currentFunction);
    }
  }

  private parseMenuOptions() {
    for (let i = 0; i < this.lines.length; i++) {
      const line = this.lines[i];
      
      // Find menu option patterns like {"Display Name", FunctionName}
      const optionMatch = line.match(/\{\s*"([^"]+)"\s*,\s*(\w+)\s*\}/);
      if (optionMatch) {
        this.menuOptions.push({
          display: optionMatch[1],
          functionName: optionMatch[2],
          line: i + 1
        });
      }
    }
  }

  public analyze(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    // Check for missing validation in functions that consume items
    issues.push(...this.checkMissingValidation());
    
    // Check for undefined functions referenced in menus
    issues.push(...this.checkUndefinedFunctions());
    
    // Check for inconsistent function naming
    issues.push(...this.checkInconsistentNaming());
    
    // Check for commented code
    issues.push(...this.checkCommentedCode());
    
    // Check for duplicate includes
    issues.push(...this.checkDuplicateIncludes());
    
    // Check for missing returns
    issues.push(...this.checkMissingReturns());

    return issues;
  }

  private checkMissingValidation(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const func of this.functions) {
      // Skip main function and menu functions
      if (func.name === 'main' || func.content.includes('CreateNewSayEx')) {
        continue;
      }

      // Check if function consumes items but lacks validation
      const consumesItems = func.content.includes('ConsumeEquiproomItem') || 
                           func.content.includes('AddGoldItem');
      
      if (consumesItems && !func.hasValidation) {
        issues.push({
          id: `missing-validation-${func.name}`,
          type: 'error',
          severity: 'critical',
          title: `Thiếu kiểm tra điểm trong hàm ${func.name}()`,
          description: `Hàm ${func.name}() tiêu thụ item nhưng không kiểm tra điều kiện nSilverCount.`,
          line: func.startLine,
          code: this.getFunctionFirstLines(func),
          suggestion: 'Thêm kiểm tra nSilverCount như các hàm khác:\nlocal nSilverCount = CalcEquiproomItemCount(6,1,6489,1)\nif nSilverCount<1 then\n\tSay("x­a råi diÔm~!")\n\treturn 0\nend',
          fixable: true
        });
      }
    }

    return issues;
  }

  private checkUndefinedFunctions(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const definedFunctions = new Set(this.functions.map(f => f.name));

    for (const option of this.menuOptions) {
      if (!definedFunctions.has(option.functionName)) {
        issues.push({
          id: `undefined-function-${option.functionName}`,
          type: 'error',
          severity: 'high',
          title: `Hàm ${option.functionName}() không được định nghĩa`,
          description: `Menu gọi hàm ${option.functionName}() nhưng không tìm thấy định nghĩa.`,
          line: option.line,
          code: `{"${option.display}", ${option.functionName}}`,
          suggestion: `Định nghĩa hàm ${option.functionName}() hoặc thay thế bằng hàm khác`,
          fixable: true
        });
      }
    }

    return issues;
  }

  private checkInconsistentNaming(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const func of this.functions) {
      // Check for functions with numbers or inconsistent naming
      if (/\d/.test(func.name) && !['main'].includes(func.name)) {
        let suggestion = func.name.replace(/\d+/g, '');
        
        // Special cases
        if (func.name.includes('CaiBang')) {
          suggestion = 'CaiBang';
        } else if (func.name.includes('NguDoc')) {
          suggestion = func.name.replace(/Da\d+o/, 'Dao');
        }

        issues.push({
          id: `inconsistent-name-${func.name}`,
          type: 'warning',
          severity: 'medium',
          title: 'Tên hàm không nhất quán',
          description: `Hàm ${func.name}() có tên không chuẩn.`,
          line: func.startLine,
          code: `function ${func.name}()`,
          suggestion: `Đổi tên thành ${suggestion}() để nhất quán`,
          fixable: true
        });
      }
    }

    return issues;
  }

  private checkCommentedCode(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (let i = 0; i < this.lines.length; i++) {
      const line = this.lines[i].trim();
      
      if (line.startsWith('--') && (line.includes('function') || line.includes('{'))) {
        issues.push({
          id: `commented-code-${i + 1}`,
          type: 'suggestion',
          severity: 'low',
          title: 'Code bị comment không cần thiết',
          description: 'Có code bị comment có thể cần được xem xét.',
          line: i + 1,
          code: line,
          suggestion: 'Xóa hoặc kích hoạt lại dòng code này',
          fixable: false
        });
      }
    }

    return issues;
  }

  private checkDuplicateIncludes(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const includes = new Map<string, number[]>();

    for (let i = 0; i < this.lines.length; i++) {
      const line = this.lines[i].trim();
      
      if (line.startsWith('Include(') || line.startsWith('IncludeLib(')) {
        const match = line.match(/Include(?:Lib)?\("([^"]+)"\)/);
        if (match) {
          const includePath = match[1];
          if (!includes.has(includePath)) {
            includes.set(includePath, []);
          }
          includes.get(includePath)!.push(i + 1);
        }
      }
    }

    for (const [path, lineNumbers] of Array.from(includes.entries())) {
      if (lineNumbers.length > 1) {
        issues.push({
          id: `duplicate-include-${path}`,
          type: 'warning',
          severity: 'low',
          title: 'Include trùng lặp',
          description: `File "${path}" được include nhiều lần.`,
          line: lineNumbers[1], // Second occurrence
          code: `Include("${path}")`,
          suggestion: 'Xóa các dòng include trùng lặp',
          fixable: true
        });
      }
    }

    return issues;
  }

  private checkMissingReturns(): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const func of this.functions) {
      // Skip main function
      if (func.name === 'main') continue;

      const hasReturn = func.content.includes('return');
      const isMenuFunction = func.content.includes('CreateNewSayEx');

      if (!hasReturn && !isMenuFunction) {
        issues.push({
          id: `missing-return-${func.name}`,
          type: 'suggestion',
          severity: 'low',
          title: `Hàm ${func.name}() thiếu return statement`,
          description: 'Hàm không có return statement rõ ràng.',
          line: func.endLine,
          code: this.getFunctionLastLines(func),
          suggestion: 'Thêm return statement phù hợp',
          fixable: false
        });
      }
    }

    return issues;
  }

  private getFunctionFirstLines(func: LuaFunction): string {
    const lines = func.content.split('\n').slice(0, 3);
    return lines.join('\n').trim();
  }

  private getFunctionLastLines(func: LuaFunction): string {
    const lines = func.content.split('\n').slice(-3);
    return lines.join('\n').trim();
  }

  // Get statistics about the script
  public getStats() {
    return {
      totalLines: this.lines.length,
      totalFunctions: this.functions.length,
      menuOptions: this.menuOptions.length,
      functionsWithValidation: this.functions.filter(f => f.hasValidation).length,
      functionsWithoutValidation: this.functions.filter(f => !f.hasValidation && f.name !== 'main').length
    };
  }
}