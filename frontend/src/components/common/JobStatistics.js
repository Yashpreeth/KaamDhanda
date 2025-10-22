import React from 'react';
import {
  Box,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  useColorModeValue,
  Tooltip,
  HStack,
  Text,
  Flex,
} from '@chakra-ui/react';
import {
  MdTrendingUp,
  MdTrendingDown,
  MdInfo,
} from 'react-icons/md';

const StatCard = ({
  label,
  value,
  change,
  icon,
  description,
  color = 'blue',
  format = (val) => val,
}) => {
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue(`${color}.600`, `${color}.200`);
  const iconBgColor = useColorModeValue(`${color}.50`, `${color}.900`);

  return (
    <Box
      p={5}
      bg={bgColor}
      borderRadius="lg"
      borderWidth="1px"
      borderColor={borderColor}
      shadow="sm"
    >
      <Flex justifyContent="space-between" alignItems="flex-start">
        <Box flex="1">
          <HStack spacing={2} mb={2}>
            <Text fontSize="sm" color="gray.500">
              {label}
            </Text>
            {description && (
              <Tooltip label={description} hasArrow placement="top">
                <Box>
                  <Icon as={MdInfo} color="gray.400" w={4} h={4} />
                </Box>
              </Tooltip>
            )}
          </HStack>
          <Stat>
            <StatNumber fontSize="2xl" color={textColor}>
              {format(value)}
            </StatNumber>
            {typeof change === 'number' && (
              <StatHelpText>
                <StatArrow
                  type={change >= 0 ? 'increase' : 'decrease'}
                />
                {Math.abs(change)}%
              </StatHelpText>
            )}
          </Stat>
        </Box>
        <Box
          p={2}
          bg={iconBgColor}
          borderRadius="md"
          color={textColor}
        >
          <Icon as={icon} w={6} h={6} />
        </Box>
      </Flex>
    </Box>
  );
};

const JobStatistics = ({
  stats = [],
  columns = { base: 1, md: 2, lg: 4 },
  spacing = 6,
}) => {
  return (
    <SimpleGrid columns={columns} spacing={spacing}>
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </SimpleGrid>
  );
};

// Utility function to format large numbers
export const formatNumber = (number) => {
  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M`;
  }
  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K`;
  }
  return number.toString();
};

// Utility function to format currency
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Utility function to format percentage
export const formatPercentage = (value) => {
  return `${value}%`;
};

export { StatCard, JobStatistics };

// Example usage:
/*
const stats = [
  {
    label: 'Total Applications',
    value: 1234,
    change: 12,
    icon: MdWork,
    description: 'Total number of job applications received',
    color: 'blue',
    format: formatNumber,
  },
  {
    label: 'Conversion Rate',
    value: 15.8,
    change: -2.3,
    icon: MdTrendingUp,
    description: 'Percentage of applications that led to interviews',
    color: 'green',
    format: formatPercentage,
  },
  {
    label: 'Average Salary',
    value: 75000,
    icon: MdAttachMoney,
    description: 'Average offered salary across all positions',
    color: 'purple',
    format: (val) => formatCurrency(val, 'USD'),
  },
];

<JobStatistics stats={stats} />
*/