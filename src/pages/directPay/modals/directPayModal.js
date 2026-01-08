import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import redirect_url from 'utils/paymentRedirectUrl';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

const DirectPayModal = ({ close, open, amount, student_id, isLoading, makePayment, email }) => {
  const { API_BASE_URL } = redirect_url;

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Proceed To Payment</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-flag"></I>
            <p>
              You are about to make a deposit ₦ <strong>{`${amount}`}</strong> for this invoice. Are
              you sure you want to carry on?
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              color={Theme.PrimaryGreen}
              onClick={() => makePayment({ amount, student_id, email, redirect_url: API_BASE_URL })}
            >
              Yes, Proceed{' '}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DirectPayModal;
