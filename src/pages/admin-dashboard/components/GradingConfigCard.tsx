import {
  Box,
  Button,
  Grid,
  Loader,
  ProgressBar,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useTagManager from 'general-hooks/useTagManager';
import { ClassLevelDto } from 'generated';
import useGradeSettingsTrack from 'pages/director/hooks/useGradeSettingsTrack';
import ConfigStatusModal from 'pages/director/modals/ConfigStatusModal';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { StatsBox } from '../schoolSummary';

interface IProps {
  termId: string;
  activeLevels: ClassLevelDto[];
}

const GradingConfigCard = ({ termId, activeLevels }: IProps) => {
  const {
    loading,
    levelsUsingGrading,
    levelsConfigured,
    isComplete,
    percentageConfigured,
    levelConfigurations,
  } = useGradeSettingsTrack({
    termId,
    levels: activeLevels,
  });
  const color = isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { submitPushEvent } = useTagManager();
  const handleOpen = () => {
    submitPushEvent('adminGradingAndAssessmentConfigurationView', 'ADMIN');
    onOpen();
  };
  return (
    <>
      <StatsBox style={{ padding: '0' }}>
        <Box style={{ zIndex: 3, position: 'relative' }}>
          <Grid
            default="auto max-content"
            sm="auto max-content"
            alignItems="center"
            style={{
              marginBottom: '20px',
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
              padding: '20px',
            }}
          >
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Grading & Assessment Configurations
              </Text>
            </Box>
            <Box>
              <Button onClick={handleOpen} pale color={color} fontColor={Theme.PrimaryFontColor}>
                {' '}
                View list{' '}
              </Button>
            </Box>
          </Grid>
          {loading ? (
            <Box>
              <Loader section size={60} color={Theme.PrimaryColor} />
            </Box>
          ) : (
            <Box pad="10px 20px 20px">
              <Box>
                <Text size={Theme.Paragraph}>
                  {levelsConfigured?.length}/{levelsUsingGrading.length} class levels configured
                </Text>
              </Box>
              <Box pad="15px 0">
                <ProgressBar height="6px" value={percentageConfigured} color={color} />
              </Box>
              <Box>
                <StatusIndicator label="Configured" color={color} />
                <StatusIndicator label="Not Configured" color={Theme.PrimaryBackground} />
              </Box>
            </Box>
          )}
        </Box>
      </StatsBox>
      <ConfigStatusModal
        title="Grade Group Configuration Status"
        disableClick
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
        termId={termId}
      />
    </>
  );
};

export default GradingConfigCard;
