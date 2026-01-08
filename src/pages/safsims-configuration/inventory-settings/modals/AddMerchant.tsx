import {
  Box,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { InventoryItemDto } from 'generated';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';
import useCreateMerchant from '../hooks/Merchant/useCreateMerchant';
import useInventoryItemsUnpagedGet from '../hooks/useGetItemsUnpaged';

interface IAddMerchantModal {
  close: () => void;
  open: boolean;
  refetch?: any;
}

const AddMerchantModal = ({ close, open, refetch }: IAddMerchantModal) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [taxId, setTaxId] = useState('');
  const [inventoryItems, setInventoryItems] = useState<InventoryItemDto[] | null>([]);
  const inventoryItemsIds: (string | undefined)[] | undefined = inventoryItems?.map(
    (item) => item?.id,
  );

  const [saveAnother, setSaveAnother] = useState(false);

  const handleClose = () => {
    setName('');
    setEmail('');
    setPhoneNumber('');
    setTaxId('');
    setInventoryItems([]);
    setSaveAnother(false);
    close();
  };

  const { createMerchant, loading } = useCreateMerchant();

  const handleSubmit = async () => {
    try {
      const res = await createMerchant({
        name,
        email,
        phone_number: phoneNumber,
        inventory_items: inventoryItemsIds as string[],
        tax_id: taxId,
      });
      if (res.success) {
        refetch();
        if (saveAnother) {
          setName('');
          setEmail('');
          setPhoneNumber('');
          setTaxId('');
          setInventoryItems([]);
        } else {
          handleClose();
        }
      }
    } catch (error) {
      handleError(error);
    }
  };

  const {
    fetchItems,
    itemData,
    loading: itemsLoading,
    refetch: itemsRefetch,
  } = useInventoryItemsUnpagedGet();

  useEffect(() => {
    if (open) {
      itemsRefetch();
    }
  }, [open, itemsRefetch]);

  const isFormValid =
    name.trim() !== '' &&
    email.trim() !== '' &&
    phoneNumber.trim() !== '' &&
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
                Add Merchant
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
                  label="Email"
                  disable={false}
                  placeholder="Enter email address"
                  style={{ width: '100%' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Phone Number"
                  disable={false}
                  placeholder="000 000 0000"
                  style={{ width: '100%' }}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </Box>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Input
                  label="Tax ID (optional)"
                  disable={false}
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
                  value={inventoryItems}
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
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Checkbox
                    checked={saveAnother}
                    onChange={(e) => {
                      e.stopPropagation();
                      setSaveAnother(!saveAnother);
                    }}
                    size="15px"
                  />
                  Save & add another
                </Box>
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
                    {loading ? 'Submitting...' : 'Submit'}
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

export default AddMerchantModal;
