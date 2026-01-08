import { Box, Grid, Text } from '@flexisaf/flexibull2';
import Chart from 'assets/atom-chart.svg';
import { Theme } from 'config/theme';
import { ProjectionStyleCard } from '../styles/ProjectionStyleCard';

type IProps = {
  totalStudents: number;
  totalOnTrack: number;
  totalLacking: number;
};

const SubjectProjectionCard: React.FC<IProps> = ({ totalStudents, totalOnTrack, totalLacking }) => {
  return (
    <Grid default="max-content max-content">
      <ProjectionStyleCard>
        <Box className="pc_icon">
          <i className="saf-teacher" style={{ fontSize: '14px', color: Theme.PrimaryColory }}></i>
        </Box>
        <Box className="pc_section">
          <Box className="pc_item">
            <Text className="pc_item_header">{totalStudents}</Text>
            <Text className="pc_item_content">No. of Student</Text>
          </Box>
        </Box>
      </ProjectionStyleCard>
      <ProjectionStyleCard>
        <Box className="pc_icon">
          <img src={Chart} width={14} height={14} />
        </Box>
        <Box className="pc_section">
          <Box className="pc_item">
            <Text className="pc_item_header" color={Theme.PrimaryBlue}>
              {totalOnTrack}
            </Text>
            <Text className="pc_item_content">Students on track</Text>
          </Box>
          <Box className="pc_item_sperator" />
          <Box className="pc_item">
            <Text className="pc_item_header" color={Theme.PrimaryRed}>
              {totalLacking}
            </Text>
            <Text className="pc_item_content">Students below projection</Text>
          </Box>
        </Box>
      </ProjectionStyleCard>
    </Grid>
  );
};

export default SubjectProjectionCard;
