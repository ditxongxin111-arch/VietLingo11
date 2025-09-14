import { Bug, AlertTriangle, Info, CheckCircle, FileText, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface StatsCardsProps {
  stats: {
    totalIssues: number;
    errors: number;
    warnings: number;
    suggestions: number;
    filesProcessed: number;
    lastValidation?: Date;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Tổng vấn đề',
      value: stats.totalIssues,
      icon: Bug,
      color: stats.totalIssues > 0 ? 'text-destructive' : 'text-green-500',
      bgColor: stats.totalIssues > 0 ? 'bg-destructive/10' : 'bg-green-500/10'
    },
    {
      title: 'Lỗi nghiêm trọng',
      value: stats.errors,
      icon: AlertTriangle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10'
    },
    {
      title: 'Cảnh báo',
      value: stats.warnings,
      icon: AlertTriangle,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10'
    },
    {
      title: 'Đề xuất',
      value: stats.suggestions,
      icon: Info,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    }
  ];

  const formatLastValidation = (date?: Date) => {
    if (!date) return 'Chưa kiểm tra';
    
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </p>
                <p 
                  className="text-2xl font-bold mt-1"
                  data-testid={`stat-${card.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {card.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${card.bgColor}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
      
      {/* Additional info cards */}
      <Card className="p-4 md:col-span-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Files đã xử lý
              </p>
              <p className="text-2xl font-bold mt-1" data-testid="stat-files-processed">
                {stats.filesProcessed}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-right">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Lần kiểm tra cuối
              </p>
              <p className="text-sm mt-1 flex items-center gap-1" data-testid="stat-last-validation">
                <Clock className="h-3 w-3" />
                {formatLastValidation(stats.lastValidation)}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}