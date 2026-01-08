import { Box, Button, Modal, ModalBody, ModalClose, Select, Text } from '@flexisaf/flexibull2';
import { InventoryItemDto } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useInventoryCategoriesUnpagedGet from '../hooks/useGetItemCategoriesUnpaged';
import useUpdateInventoryItemCategoryOnly from '../hooks/useUpdateItemCategoryOnly';

interface IUpdateItemCategoryModal {
  close: () => void;
  open: boolean;
  item?: InventoryItemDto | null;
  refetch?: any;
}

const UpdateItemCategoryModal = ({ close, open, item, refetch }: IUpdateItemCategoryModal) => {
  const [selectedCategory, setSelectedCategory] = useState<SelectOptionType>();

  const handleClose = () => {
    setSelectedCategory(null);
    close();
  };

  const {
    categoryData,
    fetchCategories,
    loading: categoriesLoading,
    refetch: categoriesRefetch,
  } = useInventoryCategoriesUnpagedGet();

  useEffect(() => {
    if (open) {
      categoriesRefetch();
    }
  }, [open, categoriesRefetch]);

  const { loading, updateInventoryItemCategoryOnly } = useUpdateInventoryItemCategoryOnly();

  const handleSubmit = async () => {
    if (!item) return;
    try {
      const res = await updateInventoryItemCategoryOnly({
        id: item?.id as string,
        item_category_id: selectedCategory?.value,
      });
      if (res.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const isFormValid = selectedCategory !== null && selectedCategory !== undefined;

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Update Item Category
              </Text>
              <Box style={{ marginBottom: '8px' }}>
                <Text
                  block
                  style={{
                    fontWeight: '400',
                    marginTop: '32px',
                    fontSize: '14px',
                    marginBottom: '8px',
                  }}
                >
                  Item
                </Text>
                <Text block style={{ fontWeight: '600', fontSize: '14px' }}>
                  {item?.name}
                </Text>
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Select
                  label="Category"
                  loading={categoriesLoading}
                  placeholder="Select category"
                  style={{ width: '100%' }}
                  value={selectedCategory}
                  options={categoryData?.map((item) => ({
                    label: item?.name,
                    value: item?.id,
                  }))}
                  onChange={(e) => {
                    setSelectedCategory(e);
                  }}
                />
              </Box>

              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'space-between',
                }}
              >
                <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                  Cancel
                </Button>
                <Button
                  color="#0066F5"
                  onClick={handleSubmit}
                  progress={loading}
                  disabled={!isFormValid}
                >
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default UpdateItemCategoryModal;
