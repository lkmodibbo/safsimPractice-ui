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
import FeesConfigStatus from 'pages/fees-management/modals/FeesConfigStatusModal';
import useInvoiceSettingsTrack from 'pages/fees-management/tabs/hooks/useInvoiceSettingsTrack';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';

interface IProps {
  termId: string;
}

const FeesCard = ({ termId }: IProps) => {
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
              Fees / Invoice Configured
            </Text>
            {padding === '0px 15px' ? null : (
              <>
                <Spacer space={10} />
                <Text color={Theme.PrimaryGrey}>
                  Invoice creation and application for all classlevels
                </Text>
              </>
            )}
          </Box>

          {/* <Box align="right" width="50%">
            <Button pale> Notify admin </Button>
          </Box> */}
        </Box>
        {loadingSettings ? (
          <Box pad="36px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box pad={progressPadding}>
            <Grid default="1fr 1fr" alignItems="center">
              <Box>
                <Text bold size="13px">
                  {configured}
                </Text>
                <Text style={{ fontWeight: '400' }}>/ {totalLevels} class level(s) configured</Text>
              </Box>
              <Box align="right">
                <Button
                  color={Theme.PrimaryFontColor}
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
              <StatusIndicator label="Configured" color={Theme.PrimaryFontColor} />
              <StatusIndicator label="Not Configured" color={Theme.PrimaryBackground} />
            </Box>
          </Box>
        )}
      </Box>
      <FeesConfigStatus
        disableClick
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
        termId={termId}
      />
    </>
  );
};

export default FeesCard;
