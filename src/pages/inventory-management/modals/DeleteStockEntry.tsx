import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import DeleteSVG from 'assets/delet-svg.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { InventoryItemStockUpHistoryResponse } from 'generated';
import moment from 'moment';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import useGetInventoryById from '../hooks/useGetItemById';

const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

interface IProps {
  isOpen: boolean;
  onClose: (data?: any) => void;
  isLoading?: boolean;
  onDelete: (data?: any) => void;
  title: string;
  description: string;
  deleteText?: string;
  iconColor?: string;
  buttonColor?: string;
  item?: InventoryItemStockUpHistoryResponse;
}

const DeleteStockEntryModal = ({
  onClose,
  isOpen,
  title,
  description,
  isLoading,
  onDelete,
  deleteText,
  iconColor,
  buttonColor,
  item,
}: IProps) => {
  const { id } = useParams();
  console.log('🚀 ~ DeleteStockEntry.tsx:50 ~ DeleteModal ~ id:', id);

  const { itemData, fetchItem, loading, refetch } = useGetInventoryById(id as string);

  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width="35vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              {title}
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px', fontSize: '14px' }}>
              {description}
            </Text>
          </Grid>
        </Box>
        <Box
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            border: '1px solid #E5E7EB',
            borderRadius: '12px',
            padding: '16px',
            gap: '16px',
            marginLeft: '24px',
            marginRight: '24px',
            marginBottom: '24px',
          }}
        >
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Text style={{ fontSize: '14px' }}>Item Name</Text>
            <Text style={{ fontSize: '14px', fontWeight: '500' }}>{itemData?.name ?? ''}</Text>
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Text style={{ fontSize: '14px' }}>Supplier</Text>
            <Text style={{ fontSize: '14px', fontWeight: '500' }}>{item?.merchant_name ?? ''}</Text>
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Text style={{ fontSize: '14px' }}>Quantity</Text>
            <Text style={{ fontSize: '14px', fontWeight: '500' }}>
              {item?.quantity ?? ''} {itemData?.unit_of_measurement ?? ''}(s)
            </Text>
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Text style={{ fontSize: '14px' }}>Unit Price</Text>
            <Text style={{ fontSize: '14px', fontWeight: '500' }}>
              <Currency amount={item?.unit_price ?? 0} />
            </Text>
          </Box>
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Text style={{ fontSize: '14px' }}>Date</Text>
            <Text style={{ fontSize: '14px', fontWeight: '500' }}>
              {moment(item?.date).format('DD/MM/YYYY') ?? ''}
            </Text>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              disabled={isLoading}
              color={buttonColor || Theme.PrimaryRed}
              onClick={() => onDelete()}
            >
              Yes, {deleteText || 'Delete'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteStockEntryModal;
