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
import useBankSettingsTrack from 'pages/director/hooks/useBankSettingsTrack';
import ConfigStatusModal from 'pages/director/modals/ConfigStatusModal';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { StatsBox } from '../schoolSummary';

const BankConfigCard = () => {
  const {
    loading,
    bankAccounts,
    activeLevels: classLevels,
    levelsConfigured,
    isComplete,
    percentageConfigured,
    levelConfigurations,
  } = useBankSettingsTrack();
  const color = isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor;
  const { isOpen, onOpen, onClose } = useDisclosure();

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
                Bank Account Configuration
              </Text>
            </Box>
            <Box>
              <Button onClick={onOpen} pale color={color} fontColor={Theme.PrimaryFontColor}>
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
                  {levelsConfigured?.length}/{classLevels.length} class levels configured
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
        title="Bank Account Configuration Status"
        disableClick
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
      />
    </>
  );
};

export default BankConfigCard;
