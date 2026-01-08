import { Box, SideSheet, Text } from '@flexisaf/flexibull2';

const ExtraActions = ({
  open,
  close,
  showCharts,
  chartsState,
  openShareModal,
  filterdConfig,
  studentId,
  termValue,
  handlePrint,
}) => {
  const toggleCharts = () => {
    showCharts();
    close();
  };

  return (
    <SideSheet bottom open={open} onClose={close} height="27vh">
      <Box pad="20px">
        <Text bold size="16px">
          Extra actions
        </Text>
      </Box>
      <Box margin="10px 0" pad="14px 20px" onClick={toggleCharts}>
        <Text style={{ cursor: 'pointer' }}>
          {' '}
          <i className="saf-toggle-on-circle" style={{ fontSize: '15px' }} />{' '}
          {chartsState === true ? 'Toggle to text view' : 'Toggle to chart view'}{' '}
        </Text>
      </Box>
      <Box margin="10px 0" pad="14px 20px">
        <Text onClick={openShareModal} style={{ cursor: 'pointer' }}>
          {' '}
          <i className="saf-share" style={{ fontSize: '15px' }} /> Share via email{' '}
        </Text>
      </Box>
      {/* <Box margin="10px 0" pad="14px 20px">
        <Text disabled={!filterdConfig?.id || !termValue?.value} onClick={handlePrint}>
          {' '}
          <i className="saf-printer" style={{ fontSize: '15px' }} /> Print result{' '}
        </Text>
      </Box> */}
    </SideSheet>
  );
};

export default ExtraActions;
