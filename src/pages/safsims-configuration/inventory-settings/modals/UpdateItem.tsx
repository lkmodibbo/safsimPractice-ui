import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { InventoryItemDto } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useInventoryCategoriesUnpagedGet from '../hooks/useGetItemCategoriesUnpaged';
import useUpdateInventoryItem from '../hooks/useUpdateItem';

interface IUpdateItemModal {
  close: () => void;
  open: boolean;
  refetch?: any;
  item?: InventoryItemDto | null;
}

const UpdateItemModal = ({ close, open, refetch, item }: IUpdateItemModal) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState(0);
  const [unitOfMeasurement, setUnitOfMeasurement] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SelectOptionType>();

  const {
    categoryData,
    fetchCategories,
    loading: categoriesLoading,
    refetch: categoriesRefetch,
  } = useInventoryCategoriesUnpagedGet();

  useEffect(() => {
    if (open && item) {
      setName(item?.name || '');
      setDescription(item?.description || '');
      setLowStockThreshold(item?.low_stock_threshold || 0);
      setUnitOfMeasurement(item?.unit_of_measurement || '');
      categoriesRefetch();
    }
  }, [item, open, categoriesRefetch]);

  const handleClose = () => {
    setName('');
    setDescription('');
    setLowStockThreshold(0);
    setUnitOfMeasurement('');
    setSelectedCategory(null);
    close();
  };

  const { updateInventoryItem, loading } = useUpdateInventoryItem();

  const handleAmount = (e) => {
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    setLowStockThreshold(e.target.value);
  };

  const handleSubmit = async () => {
    if (!item) return;
    try {
      const res = await updateInventoryItem({
        id: item?.id as string,
        name,
        description,
        item_category_id: selectedCategory?.value,
        low_stock_threshold: lowStockThreshold,
        unit_of_measurement: unitOfMeasurement,
      });
      if (res.success) {
        refetch();
      }
      handleClose(); // optionally close modal after successful submission
    } catch (error) {
      handleError(error);
    }
  };

  const isFormValid =
    name.trim() !== '' &&
    description.trim() !== '' &&
    unitOfMeasurement.trim() !== '' &&
    selectedCategory !== null &&
    selectedCategory !== undefined &&
    !isNaN(Number(lowStockThreshold)) &&
    Number(lowStockThreshold) >= 1;

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Edit Item
              </Text>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Name"
                  disable={false}
                  placeholder="Enter name"
                  style={{ width: '100%' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Description"
                  disable={false}
                  placeholder="Enter description"
                  style={{ width: '100%' }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Box>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Box
                  style={{
                    margin: '32px 0px',
                    width: '386px',
                  }}
                >
                  <Input
                    label="Unit of Measurement"
                    placeholder="Enter unit of measurement"
                    value={unitOfMeasurement}
                    onChange={(e) => setUnitOfMeasurement(e.target.value)}
                    width="100%"
                  />
                </Box>
                <Box style={{ width: '150px' }}>
                  <Input
                    label="Low stock"
                    value={lowStockThreshold}
                    onChange={(e) => handleAmount(e)}
                    iconLeft="saf-add"
                    iconRight="saf-minus"
                  />
                </Box>
              </Box>
              <Box style={{ marginBottom: '8px' }}>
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
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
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
                    {loading ? 'Updating...' : 'Update'}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default UpdateItemModal;
