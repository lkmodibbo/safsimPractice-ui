import {
  Box,
  Button,
  Datepicker,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import useCurrency from 'general-hooks/useCurrency';
import { InventoryItemStockUpHistoryResponse } from 'generated';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useGetInventoryById from '../hooks/useGetItemById';
import useMerchantsUnpagedGet from '../hooks/useGetMerchantsUnpaged';
import useUpdateStockEntry from '../hooks/useUpdateStockUpEntry';

interface IEditStockUpModal {
  close: () => void;
  open: boolean;
  item: InventoryItemStockUpHistoryResponse | null;
  setItem: any;
  refetch?: any;
}

const EditStockUpEntryModal = ({ close, open, item, setItem, refetch }: IEditStockUpModal) => {
  const { id } = useParams();

  const currency = useCurrency();

  const {
    itemData,
    fetchItem,
    loading: loadingItems,
    refetch: refetchItems,
  } = useGetInventoryById(id as string);

  const [unitPrice, setUnitPrice] = useState(0);
  const [amount, setAmount] = useState(0);

  const [selectedDate, setSelectedDate] = useState<string>('');

  const [merchant, setMerchant] = useState<SelectOptionType>();

  const handleUnitPrice = (e) => {
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    setUnitPrice(e.target.value);
  };

  const handleAmount = (e) => {
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    setAmount(e.target.value);
  };

  const {
    fetchMerchants,
    loading: loadingMerchants,
    merchantData,
    refetch: refetchMerchants,
  } = useMerchantsUnpagedGet();

  const totalCost = unitPrice * amount;

  const { loading, updateStockEntry } = useUpdateStockEntry();

  const handleClose = () => {
    setItem(null);
    setUnitPrice(0);
    setAmount(0);
    setSelectedDate('');
    setMerchant(null);
    close();
  };

  const handleSubmit = async () => {
    try {
      const res = await updateStockEntry({
        date: selectedDate,
        item_count: amount,
        entry_id: item?.transaction_id as string,
        merchant_id: merchant?.value as string,
        unit_price: unitPrice,
      });
      if (res?.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const isFormValid =
    Number(unitPrice) > 0 &&
    Number(amount) > 0 &&
    selectedDate !== '' &&
    selectedDate !== null &&
    merchant !== undefined &&
    merchant !== null;

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Edit Stock Up Entry
              </Text>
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
                {itemData?.name ?? ''}
              </Text>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box
                  style={{
                    margin: '32px 0px',
                    width: '220px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Input
                    currency={currency ?? 'NGN'}
                    type="currency"
                    hideCurrencyLabel
                    value={unitPrice}
                    onChange={(e) => handleUnitPrice(e)}
                    style={{ width: '100%' }}
                  />
                </Box>
                <Input
                  label="No. of stock"
                  value={amount}
                  onChange={(e) => handleAmount(e)}
                  iconLeft="saf-add"
                  iconRight="saf-minus"
                />
              </Box>
              <Box style={{ marginBottom: '8px' }}>
                <Select
                  label="Merchant"
                  placeholder="Select merchant"
                  style={{ width: '100%' }}
                  loading={loadingMerchants}
                  options={merchantData?.map((item) => ({
                    label: item?.name,
                    value: item?.id,
                  }))}
                  value={merchant}
                  onChange={(e) => {
                    setMerchant(e);
                  }}
                />
              </Box>
              <Box style={{ marginBottom: '8px' }}>
                <Datepicker
                  onChange={(val) => {
                    setSelectedDate(val);
                  }}
                  required
                  value={selectedDate}
                />
              </Box>
              <Box
                style={{
                  width: '100%',
                  height: '80px',
                  backgroundColor: '#F5F5F7',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  marginBottom: '8px',
                }}
              >
                <Text block style={{ fontWeight: '500', fontSize: '14px' }}>
                  Total Amount
                </Text>
                <Text block style={{ fontWeight: '600', fontSize: '20px' }}>
                  <Currency amount={totalCost ?? 0} />
                </Text>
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

export default EditStockUpEntryModal;
