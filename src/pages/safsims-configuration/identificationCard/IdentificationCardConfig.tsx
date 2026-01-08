import { Box, Tabs } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import usePermissions from 'general-hooks/usePermissions';
import { useMemo } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import IDCardDistribution from './IDCardDistribution';
import IdentificationCardTemplate from './IdentificationCardTemplate';

const IdentificationCardConfig = () => {
  // ######    S T A R T   :  P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const idSetup_P = useMemo(() => checkPermission(PRIVILEGES.ID_SETUP), [checkPermission]);
  const idDistribution_P = useMemo(
    () => checkPermission(PRIVILEGES.ID_DISTRIBUTION),
    [checkPermission],
  );
  // ######    E N D   :  P E R M I S S I O N

  return (
    <div>
      {' '}
      <Box pad="30px 36px">
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={'ID Card Setup'}
        />

        <Tabs
          mode="segmented"
          highlightColor={'#000'}
          color={'#000'}
          labelColor={'#000'}
          padContent="10px 0"
        >
          {idSetup_P ? (
            <Box label="Setup" persist={false}>
              <IdentificationCardTemplate />
            </Box>
          ) : null}
          {idDistribution_P ? (
            <Box label="Distribution" persist={false}>
              <IDCardDistribution />
            </Box>
          ) : null}
        </Tabs>
      </Box>
    </div>
  );
};

export default IdentificationCardConfig;
