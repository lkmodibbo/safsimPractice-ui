import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import UngroupSVG from 'assets/ungroup.svg';
import { Theme } from 'config/theme';

const Ungroup = ({ fetchListGroup, open, close, deleteGroup, selectedData, buttonLoading }) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="30vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box>
          <Box pad="38px 20px 18px" align="center">
            <img src={UngroupSVG} alt="ungroup image" />
            <Text block size={Theme.H6} style={{ fontWeight: '600' }}>
              <Spacer space={10} />
              Ungroup Subjects
            </Text>
            <Spacer space={10} />
            <Text>
              This action would ungroup <b>{selectedData?.name}</b> subject group from the system.
              <br /> Are you sure you want to carry on?
            </Text>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="18px 20px">
            <Grid default="auto max-content" alignItems="center">
              <Box></Box>
              <Box>
                <Button
                  spaceRight
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() =>
                    deleteGroup(selectedData?.id, () => {
                      fetchListGroup();
                      close();
                    })
                  }
                  progress={buttonLoading}
                  color={Theme.PrimaryOrange}
                >
                  Yes, ungroup
                </Button>
              </Box>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default Ungroup;
