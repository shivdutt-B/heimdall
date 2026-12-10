import React from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartAreaSkeleton } from "../../skeletons/dashboard/ChartAreaSkeleton";
import { useRecoilValue } from "recoil";
import {
  memoryHistoryAtom,
  memoryHistoryLoadingAtom,
} from "../../store/memoryHistory";
import { useMemoryHistory } from "../../hooks/useMemoryHistory";

interface Props {
  className?: string;
  serverId: string | null;
  selectedDays: number;
  setSelectedDays: (days: number) => void;
  hasServers?: boolean;
}

const DAY_OPTIONS = [
  { label: "1D", days: 1 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

// interface ChartData {
//   date: string;
//   rss: number | null;
//   heap: number | null;
// }

export const ChartAreaInteractive: React.FC<Props> = ({
  className,
  serverId,
  selectedDays,
  setSelectedDays,
  hasServers = true,
}) => {
  // Ensure memory data is fetched and atoms are populated
  useMemoryHistory(serverId, selectedDays);
  // Use Recoil for memory data, loading, and error
  const key = serverId ? `${serverId}_${selectedDays}` : "";
  const memoryData = useRecoilValue(memoryHistoryAtom)[key] || [];
  const loading = useRecoilValue(memoryHistoryLoadingAtom)[key] || false;
  // const error = useRecoilValue(memoryHistoryErrorAtom)[key] || null;

  // Create chart data from memoryData
  const chartData = memoryData.map((item) => ({
    date: item.timestamp,
    rss: item.rssMemory,
    heap: item.heapUsage,
  }));
  const chartWidth = Math.max(chartData.length * 50, 800);

  if (loading) {
    return <ChartAreaSkeleton className={className} />;
  }

  // Days selection component
  const DaysSelection = () => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 pb-0 gap-3 sm:gap-0">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500/50"></div>
          <span className="text-xs sm:text-sm font-medium text-white/60">
            RSS Memory
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
          <span className="text-xs sm:text-sm font-medium text-white/60">
            Heap Memory
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1 rounded-[3px] border border-white/10 bg-black/20 p-1">
        {DAY_OPTIONS.map(({ label, days }) => (
          <button
            key={days}
            type="button"
            onClick={() => setSelectedDays(days)}
            aria-pressed={selectedDays === days}
            className={`px-2.5 py-1 text-xs font-medium rounded-[2px] transition-colors cursor-pointer ${
              selectedDays === days
                ? "bg-blue-500 text-white"
                : "text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  // Handle empty states
  const EmptyState = ({ message }: { message: string; showDays?: boolean }) => (
    <div className={`rounded-[2px] border border-gray-800 bg-transparent ${className}`}>
      {/* Only show days selection if we have a server but no data */}
      {hasServers && serverId && <DaysSelection />}
      <div className="p-6 text-center">
        <p className="text-gray-400">{message}</p>
      </div>
    </div>
  );

  if (!hasServers) {
    return <EmptyState message="No servers found. Add a server to start monitoring memory usage." />;
  }

  if (!serverId) {
    return <EmptyState message="Select a server to view memory usage charts" />;
  }

  if (chartData.length === 0) {
    return <EmptyState message="No memory usage data available for the selected time period." />;
  }

  return (
    <div className={`rounded-md bg-transparent ${className}`}>
      <DaysSelection />
      {/* Scrollable Chart Container */}
      <div
        id="chart-container"
        className="overflow-x-auto scrollbar scrollbar-thin scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20 scrollbar-track-gray-900/20 transition-all duration-300 scroll-smooth px-1"
      >
        <div
          className="h-[300px] min-w-[800px] py-4"
          style={{ width: chartWidth }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorRSS" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHeap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                stroke="#4B5563"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                label={{ value: "Date", position: "bottom", offset: 0 }}
              />
              <YAxis
                stroke="#4B5563"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value} MB`}
                label={{
                  value: "",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "none",
                  borderRadius: "8px",
                  color: "#F3F4F6",
                  fontSize: "14px",
                  padding: "8px",
                  fontFamily: "Inter, sans-serif",
                }}
                formatter={(value) => [`${value} MB`]}
                labelFormatter={(label) => new Date(label).toLocaleString()}
              />
              <Area
                type="monotone"
                dataKey="rss"
                stroke="#3B82F6"
                strokeWidth={1}
                fillOpacity={1}
                fill="url(#colorRSS)"
                name="RSS Memory"
              />
              <Area
                type="monotone"
                dataKey="heap"
                stroke="#10B981"
                strokeWidth={1}
                fillOpacity={1}
                fill="url(#colorHeap)"
                name="Heap Memory"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
