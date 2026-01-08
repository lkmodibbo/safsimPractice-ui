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
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import { IParentDto } from '../parent-interfaces';

interface IDeleteParentProps {
  close: (val: boolean) => void;
  open: boolean;
  parentData: IParentDto;
  isLoading: boolean;
  deleteParent: (id: string, isProfile: boolean, callback: () => void) => void;
}

const DeleteParentModal = ({
  close,
  open,
  parentData,
  isLoading,
  deleteParent,
}: IDeleteParentProps) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Box align="center">
              <img src={DeleteSVG} />
            </Box>
            <Text bold size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Parent
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <strong>{nameOrder({ data: parentData })}</strong> from the
              system.
              <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={close}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button progress={isLoading} color={Theme.PrimaryRed} onClick={deleteParent}>
              Yes, Delete Parent
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteParentModal;
