import { Box } from '@flexisaf/flexibull2';
import { createForm } from 'rc-form';
import SchoolInformation from '../tabs/school-info';

const SchoolInfo = ({ form }) => {
  return (
    <Box pad="30px 36px">
      <SchoolInformation form={form} />
    </Box>
  );
};

export default createForm()(SchoolInformation);
