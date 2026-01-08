import { Box, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';

type Props = {
  open: boolean;
  close(): void;
};

const ClassLevelModal = ({ open, close }: Props) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px" style={{ textAlign: 'left' }}>
          <Text size="24px">
            What is <b>"Class Level"?</b>
          </Text>
        </Box>
        <Box pad="10px 30px 50px 30px" style={{ textAlign: 'left' }}>
          <Text>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </Text>

          <Text>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
              exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
          </Text>

          <Text>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </Text>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default ClassLevelModal;
