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
import { Theme } from 'config/theme';
import { useNavigate } from 'react-router-dom';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const DeleteArmModal = ({ close, open, deleteClassArm, buttonLoading, data = {}, resetModal }) => {
  const { arm_dto, class_level_dto } = data;
  const levelName = class_level_dto ? class_level_dto.short_name : '';
  const armName = arm_dto ? arm_dto.name : '';

  let history = useNavigate();

  const onClose = () => {
    close();
    resetModal();
  };

  const deleteArm = () => {
    deleteClassArm();
    history(`/configurations/`);
  };
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <img src={DeleteSVG} />
            </Box>
            <Text bold size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Class Arm
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <strong>{`${levelName} ${armName}`}</strong> from the system.
              <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button color="#EA2A8A" progress={buttonLoading} onClick={deleteArm}>
              'Yes, Delete Class Arm'
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteArmModal;
