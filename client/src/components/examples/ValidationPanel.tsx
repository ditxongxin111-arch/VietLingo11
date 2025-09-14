import ValidationPanel, { ValidationIssue } from '../ValidationPanel';

// Mock data for demonstration
const sampleIssues: ValidationIssue[] = [
  {
    id: '1',
    type: 'error',
    severity: 'critical',
    title: 'Thiếu kiểm tra điểm trong hàm ThieuLambong()',
    description: 'Hàm ThieuLambong() không kiểm tra nSilverCount nhưng vẫn tiêu thụ item.',
    line: 45,
    column: 1,
    code: 'function ThieuLambong() \nItemIndex = AddGoldItem(0,8)\nConsumeEquiproomItem(1,6,1,6489,-1)',
    suggestion: 'Thêm kiểm tra nSilverCount giống như các hàm khác',
    fixable: true
  },
  {
    id: '2',
    type: 'error',
    severity: 'high',
    title: 'Hàm No() không được định nghĩa',
    description: 'Tất cả menu đều gọi hàm No() nhưng không tìm thấy định nghĩa.',
    line: 12,
    code: '{"KÕt Thóc §èi Tho¹i",No}',
    suggestion: 'Định nghĩa hàm No() hoặc thay thế bằng hàm khác',
    fixable: true
  },
  {
    id: '3',
    type: 'warning',
    severity: 'medium',
    title: 'Tên hàm không nhất quán',
    description: 'Hàm CaiBang123() và NguDocDa11o() có tên không chuẩn.',
    line: 98,
    code: 'function CaiBang123()',
    suggestion: 'Đổi tên thành CaiBang() để nhất quán',
    fixable: true
  },
  {
    id: '4',
    type: 'suggestion',
    severity: 'low',
    title: 'Code bị comment không cần thiết',
    description: 'Có một số phần code bị comment có thể cần được xem xét.',
    line: 23,
    code: '-- {"Thiªn V­¬ng",ThienVuong},',
    suggestion: 'Xóa hoặc kích hoạt lại các dòng code này',
    fixable: false
  }
];

export default function ValidationPanelExample() {
  const handleGoToLine = (line: number) => {
    console.log('Navigate to line:', line);
  };

  const handleApplyFix = (issueId: string) => {
    console.log('Apply fix for issue:', issueId);
  };

  return (
    <div className="h-96">
      <ValidationPanel
        issues={sampleIssues}
        onGoToLine={handleGoToLine}
        onApplyFix={handleApplyFix}
        isValidating={false}
      />
    </div>
  );
}