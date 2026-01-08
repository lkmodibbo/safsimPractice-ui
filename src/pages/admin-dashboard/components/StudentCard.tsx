import { Box, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentDashboardStats } from 'generated';
import { lighten } from 'polished';
import { StatsBox } from '../schoolSummary';

interface IProps {
  studentsStats: StudentDashboardStats | undefined;
  loading?: boolean;
}

const StudentCard = ({ studentsStats, loading }: IProps) => {
  return (
    <>
      <StatsBox iconColor={lighten(0.15, Theme.SecondaryColor)}>
        <i className="saf-teacher" />
        {loading ? (
          <Box>
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box style={{ zIndex: 3, position: 'relative' }}>
            <Grid default="auto max-content" alignItems="center">
              <Box>
                <Text size={Theme.H4}> {studentsStats?.total}</Text>
                <Spacer space={5} />
                <Text block size={Theme.Paragraph}>
                  Total no. Student
                </Text>
              </Box>

              <Box>
                <Grid default="1fr" sm="1fr 1fr">
                  <Box>
                    <Text block color={Theme.SecondaryColor} size={Theme.Paragraph}>
                      Linked Student
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {studentsStats?.linked_students}</Text>
                  </Box>
                  <Box>
                    <Text block size={Theme.Paragraph}>
                      Non-linked Student
                    </Text>
                    <Spacer space={5} />
                    <Text size={Theme.H6}> {studentsStats?.unlinked_students}</Text>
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

export default StudentCard;
