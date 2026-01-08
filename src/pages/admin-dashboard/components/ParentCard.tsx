import { Box, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useParentStatisticsGet from 'general-hooks/useParentStatisticsGet';
import { lighten } from 'polished';
import { StatsBox } from '../schoolSummary';

const ParentCard = () => {
  const { loadingStats, parentStats } = useParentStatisticsGet();
  return (
    <>
      <StatsBox iconColor={lighten(0.35, Theme.PrimaryGreen)}>
        <i className="saf-profile-circle" />
        {loadingStats ? (
          <Box>
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box style={{ zIndex: 3, position: 'relative' }}>
            <Grid default="auto max-content" alignItems="center">
              <Box>
                <Text size={Theme.H4}> {parentStats?.total}</Text>
                <Spacer space={5} />
                <Text block size={Theme.Paragraph}>
                  Total no. Parents / Guardian
                </Text>
              </Box>
              <Box>
                <Grid default="1fr" sm="1fr f1r">
                  <Box>
                    <Text block color={Theme.PrimaryGreen} size={Theme.Paragraph}>
                      Linked Parent
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {parentStats?.linked_parents}</Text>
                  </Box>
                  <Box>
                    <Text block size={Theme.Paragraph}>
                      Non-linked Parent
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {parentStats?.unliked_parents}</Text>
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

export default ParentCard;
