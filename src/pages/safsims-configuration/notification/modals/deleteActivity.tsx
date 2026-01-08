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
import useActivityDelete from '../hooks/useActivityDelete';

const DeleteActivity = ({ close, open, activityData, callback }) => {
  const { isLoading, deleteActivity } = useActivityDelete();

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text bold size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Activity
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <strong>{activityData?.name}</strong> activity from the
              system. <br />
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
              onClick={close}
            >
              Cancel
            </Button>

            <Button
              color="#EA2A8A"
              progress={isLoading}
              onClick={() => deleteActivity(activityData?.id, callback)}
            >
              Yes, Delete Activity
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteActivity;
