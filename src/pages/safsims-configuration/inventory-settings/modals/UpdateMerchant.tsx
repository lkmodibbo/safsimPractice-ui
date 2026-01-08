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
import { InventoryItemDto, MerchantDto } from 'generated';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';
import useUpdateMerchant from '../hooks/Merchant/useUpdateMerchant';
import useInventoryItemsUnpagedGet from '../hooks/useGetItemsUnpaged';

interface IUpdateMerchantModal {
  close: () => void;
  open: boolean;
  refetch?: any;
  item: MerchantDto | null;
}

const UpdateMerchantModal = ({ close, open, refetch, item }: IUpdateMerchantModal) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [taxId, setTaxId] = useState('');
  const [inventoryItems, setInventoryItems] = useState<InventoryItemDto[] | null>([]);
  const inventoryItemsIds: (string | undefined)[] | undefined = inventoryItems?.map(
    (item) => item?.id,
  );

  const {
    fetchItems,
    itemData,
    loading: itemsLoading,
    refetch: itemsRefetch,
  } = useInventoryItemsUnpagedGet();

  useEffect(() => {
    if (open && item) {
      setName(item?.name || '');
      setEmail(item?.email || '');
      setPhoneNumber(item?.phone_number || '');
      setTaxId(item?.tax_id || '');
      itemsRefetch();
    }
  }, [item, open, itemsRefetch]);

  const handleClose = () => {
    setName('');
    setEmail('');
    setPhoneNumber('');
    setTaxId('');
    setInventoryItems([]);
    close();
  };

  const { loading, updateMerchant } = useUpdateMerchant();

  const handleSubmit = async () => {
    try {
      const res = await updateMerchant({
        merchant_id: item?.id as string,
        name,
        email,
        phone_number: phoneNumber,
        inventory_items: inventoryItemsIds as string[],
        tax_id: taxId,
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
    email.trim() !== '' &&
    phoneNumber.trim() !== '' &&
    taxId.trim() !== '' &&
    inventoryItems &&
    inventoryItems?.length > 0;

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Update Merchant
              </Text>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Name"
                  placeholder="Enter name"
                  style={{ width: '100%' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Email"
                  placeholder="Enter email address"
                  style={{ width: '100%' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Phone Number"
                  placeholder="000 000 0000"
                  style={{ width: '100%' }}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Tax ID (optional)"
                  placeholder="Enter tax id"
                  style={{ width: '100%' }}
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Select
                  label="Inventory Item"
                  loading={itemsLoading}
                  placeholder="Select item"
                  style={{ width: '100%' }}
                  isMulti
                  options={itemData?.map((item) => ({
                    ...item,
                    value: item?.id,
                    label: item?.name,
                  }))}
                  onChange={(e) => {
                    setInventoryItems(e || []);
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
                  {loading ? 'Updating...' : 'Update'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default UpdateMerchantModal;
