import { Box, Tabs } from '@flexisaf/flexibull2';
import History from './tabs/History';
import PayrollRun from './tabs/PayrollRun';

const PayRollRunAndHistory = () => {
  return (
    <div>
      <Box pad="20px">
        <Tabs padContent="10px 0">
          <Box label="Payroll run" persist={false}>
            <PayrollRun />
          </Box>
          <Box label="History" persist={false}>
            <History />
          </Box>
        </Tabs>
      </Box>
    </div>
  );
};

export default PayRollRunAndHistory;
