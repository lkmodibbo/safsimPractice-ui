import {
  Box,
  Button,
  Grid,
  Loader,
  ProgressBar,
  Spacer,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto } from 'generated';
import useAssessmentSettingsTrack from 'pages/director/hooks/useAssessmentSettingsTrack';
import ConfigStatusModal from 'pages/director/modals/ConfigStatusModal';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';

interface IProps {
  termId: string;
  activeLevels: ClassLevelDto[];
}

const AssessmentCard = ({ termId, activeLevels }: IProps) => {
  const {
    loading,
    levelsUsingAssessment,
    levelsConfigured,
    isComplete,
    percentageConfigured,
    levelConfigurations,
  } = useAssessmentSettingsTrack({
    termId,
    levels: activeLevels,
  });
  const color = isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor;
  const { isOpen, onOpen, onClose } = useDisclosure();

  const padding = useBreakpointValue({ base: '0px 15px', md: '0 36px' });
  const progressPadding = useBreakpointValue({ base: '10px 15px 15px', md: '36px' });

  return (
    <>
      <Box
        margin="0 0 30px"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          height="90px"
          display="flex"
          pad={padding}
          style={{ alignItems: 'center', borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
        >
          <Box width="50%">
            <Text block bold size={Theme.H6}>
              Assessment Configured
            </Text>
            {padding === '0px 15px' ? null : (
              <>
                <Spacer space={10} />
                <Text color={Theme.PrimaryGrey}>
                  Assessment breakdown, how each class get assessed
                </Text>
              </>
            )}
          </Box>

          {/* <Box align="right" width="50%">
            <Button pale> Notify admin </Button>
          </Box> */}
        </Box>
        {loading ? (
          <Box pad="36px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box pad={progressPadding}>
            <Grid default="1fr 1fr" alignItems="center">
              <Box>
                <Text bold size="14px">
                  {levelsConfigured?.length}
                </Text>
                <Text style={{ fontWeight: '400' }}>
                  / {levelsUsingAssessment.length} class level(s) configured
                </Text>
              </Box>
              <Box align="right">
                <Button
                  color={color}
                  fontColor="#FFF"
                  iconRight={<i className="saf-arrow-right-1" />}
                  height={32}
                  onClick={onOpen}
                >
                  {' '}
                  view list
                </Button>
              </Box>
            </Grid>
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
      <ConfigStatusModal
        title="Assessment Group Configuration Status"
        disableClick
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
        termId={termId}
      />
    </>
  );
};

export default AssessmentCard;
