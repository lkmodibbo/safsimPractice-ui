import { Box, Button, Modal, ModalBody, ModalClose, Spacer, Text } from '@flexisaf/flexibull2';
import ProfileImg from 'assets/profile-card.svg';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

interface IProps {
  isOpen: boolean;
  onClose: () => void;
}

const SignUpSuccessModal = ({ isOpen, onClose }: IProps) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px" align="center">
          <img src={ProfileImg} />
          <Box pad="20px 0">
            <Text bold block size="18px">
              Profile Created
            </Text>
            <Spacer />
            <Text>
              Your profile has been created successfully and is awaiting approval. <br /> An email
              with the next steps will be sent to you upon approval.
            </Text>
          </Box>
        </Box>
        <Box align="center" pad="20px 0">
          <Button color={Theme.PrimaryGreen} onClick={onClose}>
            Exit
          </Button>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default SignUpSuccessModal;
