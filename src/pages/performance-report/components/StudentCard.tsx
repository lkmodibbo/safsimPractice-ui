import { Box, Loader, ProgressBar, StatusIndicator, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentProjectionAssessmentProgressResponse } from 'generated';
import { StatsBox } from 'pages/admin-dashboard/schoolSummary';

type StudentProgressStats = {
  total: number;
  onTrack: number;
};

interface IProps {
  termId: string;
  studentProgressStats: StudentProgressStats;
  studentProgressList: StudentProjectionAssessmentProgressResponse[];
  loadingFetch;
}

const StudentCard = ({
  termId,
  studentProgressStats,
  studentProgressList,
  loadingFetch,
}: IProps) => {
  const total = studentProgressStats?.total;
  const totalOnTrack = studentProgressStats?.onTrack;
  const totalLacking = total - totalOnTrack;

  const onTrackPercentage = total ? Math.round((totalOnTrack / total) * 10000) / 100 : 0;
  const lackingPercentage = total ? Math.round((totalLacking / total) * 10000) / 100 : 0;
  return (
    <>
      <StatsBox style={{ width: '370px', margin: '32px 0px' }}>
        {loadingFetch ? (
          <Box>
            <Loader section size={60} color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box style={{ zIndex: 3, position: 'relative' }}>
            <Box>
              <Box>
                <Text block bold size={Theme.Paragraph}>
                  No. of Student
                </Text>
              </Box>
              <Box>
                <Text block style={{ fontWeight: '700' }} size={Theme.H5}>
                  {studentProgressStats?.total}
                </Text>
              </Box>
            </Box>

            <Box>
              <Box pad="15px 0">
                <ProgressBar
                  height="6px"
                  value={onTrackPercentage}
                  color={Theme.PrimaryGreen}
                  style={{ backgroundColor: Theme.PrimaryOrange }}
                />
              </Box>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <Box>
                  <StatusIndicator label="On Track" color={Theme.PrimaryGreen} />
                  {`(${onTrackPercentage}%)`}
                  <Text block style={{ fontWeight: 'bold', fontSize: '14px' }}>
                    {totalOnTrack}
                  </Text>
                </Box>
                <Box>
                  <StatusIndicator label="Lacking Behind" color={Theme.PrimaryOrange} />
                  {`(${lackingPercentage}%)`}
                  <Text block style={{ fontWeight: 'bold', fontSize: '14px' }}>
                    {totalLacking}
                  </Text>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </StatsBox>
    </>
  );
};

export default StudentCard;
