import StatsCards from '../StatsCards';

const sampleStats = {
  totalIssues: 7,
  errors: 2,
  warnings: 3,
  suggestions: 2,
  filesProcessed: 1,
  lastValidation: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
};

export default function StatsCardsExample() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Statistics Overview</h3>
      <StatsCards stats={sampleStats} />
    </div>
  );
}