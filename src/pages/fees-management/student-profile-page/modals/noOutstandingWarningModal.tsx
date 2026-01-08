import { Box, Grid, Modal, ModalBody, ModalClose } from '@flexisaf/flexibull2';
import styled from 'styled-components';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

type Props = {
  open: boolean;
  close(): void;
};

const NoOutstandingWarningModal = ({ open, close }: Props) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>No Outstanding Fees</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-information"></I>
            <p>
              This student has <strong>NO OUTSTANDING</strong> fees.
            </p>
          </Grid>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default NoOutstandingWarningModal;
