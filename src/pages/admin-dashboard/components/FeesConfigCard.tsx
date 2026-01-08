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
import FeesConfigStatus from 'pages/fees-management/modals/FeesConfigStatusModal';
import useInvoiceSettingsTrack from 'pages/fees-management/tabs/hooks/useInvoiceSettingsTrack';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { StatsBox } from '../schoolSummary';
interface IProps {
  termId: string;
}

const FeesConfigCard = ({ termId }: IProps) => {
  const {
    configured,
    totalLevels,
    levelConfigurations,
    loadingSettings,
    isComplete,
    percentageConfigured,
  } = useInvoiceSettingsTrack({
    termId,
  });
  const color = isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor;
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { submitPushEvent } = useTagManager();
  const handleOpen = () => {
    submitPushEvent('adminFeesConfigurationView', 'ADMIN');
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
                Fees Configuration
              </Text>
            </Box>
            <Box>
              <Button
                onClick={handleOpen}
                pale
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
              >
                {' '}
                View list{' '}
              </Button>
            </Box>
          </Grid>
          {loadingSettings ? (
            <Box>
              <Loader section size={60} color={Theme.PrimaryColor} />
            </Box>
          ) : (
            <Box pad="10px 20px 20px">
              <Box>
                <Text size={Theme.Paragraph}>
                  {configured}/{totalLevels} class levels configured
                </Text>
              </Box>
              <Box pad="15px 0">
                <ProgressBar height="6px" value={percentageConfigured} color={color} />
              </Box>
              <Box>
                <StatusIndicator label="Configured" color={Theme.PrimaryFontColor} />
                <StatusIndicator label="Not Configured" color={Theme.PrimaryBackground} />
              </Box>
            </Box>
          )}
        </Box>
      </StatsBox>
      <FeesConfigStatus
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
        termId={termId}
      />
    </>
  );
};

export default FeesConfigCard;
