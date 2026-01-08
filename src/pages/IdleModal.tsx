import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

import { Theme } from 'config/theme';

type Props = {
  open: boolean;
  logout(): void;
  resume(): void;
};

const IdleModal = ({ open, resume, logout }: Props) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={resume} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={resume}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h2>Idle Mode</h2>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <p>
            Due to inactivity you would be logged out to the system in the next{' '}
            <strong>15mins</strong>, click the "Resume" button to keep working or the "Log me out"
            button to log out of the system.
          </p>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={logout}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              iconLeft={<i className="flexibull-angle-left" />}
            >
              Log me out
            </Button>
            <Button onClick={resume}>Resume</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default IdleModal;
