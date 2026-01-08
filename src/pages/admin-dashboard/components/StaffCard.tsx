import { Box, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useStaffsStatisticsGet from 'general-hooks/useStaffsStatisticsGet';
import { lighten } from 'polished';
import { StatsBox } from '../schoolSummary';

const StaffCard = () => {
  const { loadingStats, staffsStats } = useStaffsStatisticsGet();
  return (
    <>
      <StatsBox iconColor={lighten(0.4, '#0066F5')}>
        <i className="saf-presention-chart" />
        {loadingStats ? (
          <Box>
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box style={{ zIndex: 3, position: 'relative' }}>
            <Grid default="auto max-content" alignItems="center">
              <Box>
                <Text size={Theme.H4}> {staffsStats?.total}</Text>
                <Spacer space={5} />
                <Text block size={Theme.Paragraph}>
                  Total no. Staff
                </Text>
              </Box>
              <Box>
                <Grid default="1fr" sm="1fr 1fr">
                  <Box>
                    <Text block color="#0066F5" size={Theme.Paragraph}>
                      Academic Staff
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {staffsStats?.total_academic}</Text>
                  </Box>
                  <Box>
                    <Text block size={Theme.Paragraph}>
                      Non-Academic Staff
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {staffsStats?.total_non_academic}</Text>
                  </Box>
                </Grid>
              </Box>
            </Grid>
          </Box>
        )}
      </StatsBox>
    </>
  );
};

export default StaffCard;
