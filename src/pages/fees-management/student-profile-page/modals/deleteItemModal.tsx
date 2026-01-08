import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import useDeleteSpecialBillFromInvoice from '../hooks/useDeleteSpecialBillFromInvoice';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

type DeleteItemProps = {
  close: () => void;
  open: boolean;
  item: FIX_ANY | undefined;
  isLoading: boolean;
  deleteItem: (data: {
    item_id: string;
    session_id: string;
    term_id: string;
    student_id: string;
  }) => void;
  session_id: string;
  term_id: string;
  student_id: string;
  deleteDiscount: (data: FIX_ANY) => void;
  isDiscount: boolean;
  discountData: FIX_ANY;
};

const DeleteItemModal = ({
  close,
  open,
  item,
  isLoading,
  deleteItem,
  session_id,
  term_id,
  student_id,
  deleteDiscount,
  isDiscount,
  discountData,
}: DeleteItemProps) => {
  const { loadingDelete, deleteSpecialBillFromInvoice } = useDeleteSpecialBillFromInvoice();

  const handleDelete = async () => {
    const data = {
      item_id: item?.payable_item?.id,
      session_id,
      term_id,
      student_id,
    };

    if (isDiscount) {
      deleteDiscount(discountData);
    }
    if (item.item_type === 'SPECIAL_BILL') {
      const { success } = await deleteSpecialBillFromInvoice(data);
      if (success) {
        close();
      }
    } else {
      deleteItem(data);
    }
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Item</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-flag"></I>
            <p>
              This action would delete{' '}
              <strong>{`${item?.payable_item && item?.payable_item?.name}`}</strong> from the
              invoice. Are you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading || loadingDelete}
              disabled={isLoading || loadingDelete}
              color={Theme.PrimaryRed}
              onClick={() => handleDelete()}
            >
              Yes, Delete Item
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteItemModal;
