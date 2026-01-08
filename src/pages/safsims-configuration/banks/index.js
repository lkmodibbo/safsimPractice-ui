import { Box } from '@flexisaf/flexibull2';
import Banks from '../tabs/banks';

const BankAccount = () => {
  return (
    <Box>
      {/* <PageTitle>
        {' '}
        <Text size={Theme.H6} bold title="Bank Accounts">
          Bank Accounts
        </Text>{' '}
      </PageTitle> */}
      <Banks />
    </Box>
  );
};

export default BankAccount;
