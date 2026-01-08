import { Box, Tabs, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { useParams } from 'react-router-dom';
import useGetInventoryById from '../hooks/useGetItemById';
import IssueOutHistory from './tabs/IssueOutHistory';
import StockUpHistory from './tabs/StockUpHistory';

const StockUpAndIssueOutHistory = () => {
  const { id } = useParams();

  const { itemData, fetchItem, loading, refetch } = useGetInventoryById(id as string);

  return (
    <div>
      <Box pad="20px">
        <BreadCrumbs
          links={[{ path: `/inventory-management`, text: 'Inventory' }]}
          last={`${itemData?.name || ''}`}
        />
        <Box>
          <Text block style={{ fontWeight: '400', fontSize: '14px' }}>
            Item
          </Text>
          <Text
            block
            style={{
              fontWeight: '600',
              fontSize: '14px',
              marginTop: '4px',
            }}
          >
            {itemData?.name || ''}
          </Text>
        </Box>
        <Tabs padContent="10px 0">
          <Box label="Stock In" persist={false}>
            <StockUpHistory />
          </Box>
          <Box label="Issue Out" persist={false}>
            <IssueOutHistory />
          </Box>
        </Tabs>
      </Box>
    </div>
  );
};

export default StockUpAndIssueOutHistory;
