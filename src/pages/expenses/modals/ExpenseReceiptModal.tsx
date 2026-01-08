import { Box, Button, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ExpenseRecordResponse } from 'generated';
import moment from 'moment';
import { createForm } from 'rc-form';
import { Fragment } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type IExpenseReceiptProps = {
  open: boolean;
  onClose: () => void;
  expense: ExpenseRecordResponse;
};

const ExpenseReceiptModal = (props: IExpenseReceiptProps): JSX.Element => {
  const { onClose, open, expense } = props;

  const isImage = expense?.receipt?.match(/\.(jpeg|jpg|png|gif)$/i);
  const isPdf = expense?.receipt?.match(/\.pdf$/i);
  const receipt = expense?.receipt || '';

  const width = useBreakpointValue({ base: '90%', md: '25vw' });

  const handleDownload = () => {
    if (!receipt) return;
    const link = document.createElement('a');
    link.href = receipt;
    link.download = receipt.split('/').pop() || 'receipt';
    link.click();
  };

  return (
    <Fragment>
      <Modal onClose={onClose} open={open}>
        <ModalBody
          width={width}
          style={{ backgroundColor: Theme.PrimaryBackground, borderRadius: '10px' }}
        >
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="40px 20px 20px">
            <Text block>{moment(expense?.date)?.format('DD/MM/YYYY')}</Text>
            <Box margin="5px 0">
              <Text block bold size="18px">
                {expense?.merchant?.name}
              </Text>
            </Box>
          </Box>

          <Box
            style={{
              height: '100%',
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px 40px',
            }}
          >
            {isImage && (
              <img
                src={expense?.receipt}
                alt="Receipt"
                style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '5px' }}
              />
            )}
            {isPdf && (
              <embed
                src={expense?.receipt}
                type="application/pdf"
                width="100%"
                height="600px"
                style={{ border: 'none' }}
              />
            )}
            {!isImage && !isPdf && <Text>This file type is not supported for preview.</Text>}
            <Box pad="20px" align="right">
              <Button
                onClick={handleDownload}
                pale
                color={Theme.PrimaryBorderColor}
                fontColor={Theme.PrimaryFontColor}
              >
                Download receipt
              </Button>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default createForm()(ExpenseReceiptModal);
