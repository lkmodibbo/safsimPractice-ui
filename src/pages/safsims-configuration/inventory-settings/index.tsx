import { Box, Tabs } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import InventoryItems from './tabs/InventoryItems';
import Merchant from './tabs/MerchantInfo/Merchant';

const InventorySettings = () => {
  return (
    <div>
      <Box pad="20px">
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Inventory Settings`}
        />
        <Tabs padContent="10px 0">
          <Box label="Inventory Items" persist={false}>
            <InventoryItems />
          </Box>
          <Box label="Suppliers/Merchants" persist={false}>
            <Merchant />
          </Box>
        </Tabs>
      </Box>
    </div>
  );
};

export default InventorySettings;
