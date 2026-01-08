import { Box, PageTitle, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import { useMemo } from 'react';
import { PRIVILEGES } from 'utils/privileges';
import Assets from './tabs/Assets';
import Expense from './tabs/Expense';

const ChartOfAccounts = () => {
  const { checkPermission } = usePermissions();

  const assetCategoryView_P = useMemo(
    () => checkPermission(PRIVILEGES.ASSET_CATEGORY_VIEW),
    [checkPermission],
  );

  const expenseCategoryView_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_CATEGORY_VIEW),
    [checkPermission],
  );

  return (
    <div>
      <Box pad="20px 36px">
        <PageTitle>
          <Text size={Theme.H6}>Chart of Accounts</Text>
        </PageTitle>
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Chart of Accounts`}
        />
        <Spacer space={10} />

        <Box padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
          <Tabs
            mode="segmented"
            highlightColor={Theme.PrimaryFontColor}
            color={Theme.PrimaryFontColor}
            labelColor={Theme.PrimaryFontColor}
            padContent="10px 0"
          >
            {assetCategoryView_P ? (
              <Box label="Assets" persist={false}>
                <Assets />
              </Box>
            ) : null}

            <Box label="Liability" persist={false}>
              {/* <PayableItems /> */}
            </Box>
            <Box label="Equity" persist={false}>
              {/* <Collectibles /> */}
            </Box>
            <Box label="Income" persist={false}>
              {/* <Collectibles /> */}
            </Box>
            {expenseCategoryView_P ? (
              <Box label="Expense" persist={false}>
                <Expense />
              </Box>
            ) : null}
          </Tabs>
        </Box>
      </Box>
    </div>
  );
};

export default ChartOfAccounts;
