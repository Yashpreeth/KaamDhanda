import React from 'react';
import {
  Box,
  useColorModeValue,
  Text,
  HStack,
  Select,
  Flex,
  Tooltip,
  Icon,
} from '@chakra-ui/react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { MdInfo } from 'react-icons/md';

// Custom tooltip component for charts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        bg={useColorModeValue('white', 'gray.700')}
        p={3}
        shadow="lg"
        borderRadius="md"
        borderWidth="1px"
      >
        <Text fontWeight="bold">{label}</Text>
        {payload.map((entry, index) => (
          <Text key={index} color={entry.color}>
            {entry.name}: {entry.value}
          </Text>
        ))}
      </Box>
    );
  }
  return null;
};

const CHART_TYPES = {
  AREA: 'area',
  BAR: 'bar',
  LINE: 'line',
  PIE: 'pie',
};

const TIME_RANGES = {
  WEEK: '7D',
  MONTH: '30D',
  QUARTER: '90D',
  YEAR: '1Y',
};

const COLORS = [
  '#3182CE', // blue
  '#38A169', // green
  '#805AD5', // purple
  '#DD6B20', // orange
  '#E53E3E', // red
  '#319795', // teal
];

const JobAnalyticsChart = ({
  data,
  type = CHART_TYPES.AREA,
  height = 300,
  title,
  description,
  dataKeys,
  showLegend = true,
  showGrid = true,
  allowRangeSelection = true,
  defaultRange = TIME_RANGES.MONTH,
  onRangeChange,
  customTooltip,
}) => {
  const [timeRange, setTimeRange] = React.useState(defaultRange);
  const chartBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const gridColor = useColorModeValue('gray.100', 'gray.600');

  const handleRangeChange = (event) => {
    const newRange = event.target.value;
    setTimeRange(newRange);
    if (onRangeChange) {
      onRangeChange(newRange);
    }
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
    };

    switch (type) {
      case CHART_TYPES.AREA:
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />}
            <XAxis
              dataKey="date"
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <YAxis
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <RechartTooltip content={customTooltip || <CustomTooltip />} />
            {showLegend && <Legend />}
            {dataKeys.map((key, index) => (
              <Area
                key={key.dataKey}
                type="monotone"
                dataKey={key.dataKey}
                name={key.name}
                stroke={COLORS[index % COLORS.length]}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.1}
              />
            ))}
          </AreaChart>
        );

      case CHART_TYPES.BAR:
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />}
            <XAxis
              dataKey="date"
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <YAxis
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <RechartTooltip content={customTooltip || <CustomTooltip />} />
            {showLegend && <Legend />}
            {dataKeys.map((key, index) => (
              <Bar
                key={key.dataKey}
                dataKey={key.dataKey}
                name={key.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </BarChart>
        );

      case CHART_TYPES.LINE:
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />}
            <XAxis
              dataKey="date"
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <YAxis
              stroke={textColor}
              tick={{ fill: textColor }}
            />
            <RechartTooltip content={customTooltip || <CustomTooltip />} />
            {showLegend && <Legend />}
            {dataKeys.map((key, index) => (
              <Line
                key={key.dataKey}
                type="monotone"
                dataKey={key.dataKey}
                name={key.name}
                stroke={COLORS[index % COLORS.length]}
              />
            ))}
          </LineChart>
        );

      case CHART_TYPES.PIE:
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={dataKeys[0].dataKey}
              nameKey={dataKeys[0].name}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <RechartTooltip content={customTooltip || <CustomTooltip />} />
            {showLegend && <Legend />}
          </PieChart>
        );

      default:
        return null;
    }
  };

  return (
    <Box
      p={6}
      bg={chartBg}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="lg"
      shadow="sm"
    >
      <Flex justify="space-between" align="center" mb={4}>
        <HStack spacing={2}>
          <Text fontSize="lg" fontWeight="medium">
            {title}
          </Text>
          {description && (
            <Tooltip label={description} hasArrow placement="top">
              <Box>
                <Icon as={MdInfo} color="gray.400" />
              </Box>
            </Tooltip>
          )}
        </HStack>
        {allowRangeSelection && (
          <Select
            value={timeRange}
            onChange={handleRangeChange}
            width="auto"
            size="sm"
          >
            <option value={TIME_RANGES.WEEK}>Last 7 days</option>
            <option value={TIME_RANGES.MONTH}>Last 30 days</option>
            <option value={TIME_RANGES.QUARTER}>Last 90 days</option>
            <option value={TIME_RANGES.YEAR}>Last year</option>
          </Select>
        )}
      </Flex>
      <Box height={height}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export { CHART_TYPES, TIME_RANGES, JobAnalyticsChart };

// Example usage:
/*
const data = [
  { date: '2025-10-15', applications: 4, interviews: 2, hires: 1 },
  { date: '2025-10-16', applications: 6, interviews: 3, hires: 2 },
  { date: '2025-10-17', applications: 8, interviews: 4, hires: 1 },
  // ... more data points
];

const dataKeys = [
  { dataKey: 'applications', name: 'Applications' },
  { dataKey: 'interviews', name: 'Interviews' },
  { dataKey: 'hires', name: 'Hires' }
];

<JobAnalyticsChart
  title="Recruitment Overview"
  description="Analysis of recruitment funnel over time"
  data={data}
  type={CHART_TYPES.AREA}
  dataKeys={dataKeys}
  height={300}
  onRangeChange={(range) => {
    console.log('Selected range:', range);
  }}
/>
*/