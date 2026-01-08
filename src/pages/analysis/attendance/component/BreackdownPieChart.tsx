import { Box, FlexiPie, Grid } from '@flexisaf/flexibull2';
import ProgressIndicator from 'components/progressIndicator';
import { Theme } from 'config/theme';

import { AttendanceStatusDto } from 'pages/analysis/interface';

const BreackdownPieChart: React.FC<{ data: AttendanceStatusDto }> = ({ data }) => {
  return (
    <Box>
      <Grid default="auto" gap="0" alignItems="center">
        <Box>
          <FlexiPie
            radius={60}
            tooltip="light"
            colors={[Theme.PrimaryGreen, Theme.PrimaryOrange, Theme.PrimaryRed, Theme.PrimaryGrey]}
            data={[
              { name: 'Present', tasks: data.present },
              { name: 'Late', tasks: data.late },
              { name: 'Absent', tasks: data.absent },
              { name: 'Not Taken', tasks: data.not_taken },
            ]}
            legend={false}
            aspect={false}
            formattedTooltip={true}
            thickness={100}
            stroke={true}
          />
        </Box>
        <Box
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          {[
            {
              percent: data.total > 0 ? ((data.present / data.total) * 100).toFixed(2) : 0,
              color: Theme.PrimaryGreen,
              label: 'Present',
            },
            {
              percent: data.total > 0 ? ((data.late / data.total) * 100).toFixed(2) : 0,
              color: Theme.PrimaryOrange,
              label: 'Late',
            },
            {
              percent: data.total > 0 ? ((data.absent / data.total) * 100).toFixed(2) : 0,
              color: Theme.PrimaryRed,
              label: 'Absent',
            },
            {
              percent: data.total > 0 ? ((data.not_taken / data.total) * 100).toFixed(2) : 0,
              color: Theme.PrimaryGrey,
              label: 'Not Taken',
            },
          ].map((item, index) => {
            return (
              <ProgressIndicator
                key={index}
                percent={item.percent}
                label={item.label}
                color={item.color}
              />
            );
          })}
        </Box>
      </Grid>
    </Box>
  );
};

export default BreackdownPieChart;
