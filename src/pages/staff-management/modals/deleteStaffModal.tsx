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
import { StaffDto } from 'generated';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';

interface IDeleteStaffModal {
  close: (val: boolean) => void;
  open: boolean;
  staffData: StaffDto;
  isLoading: boolean;
  deleteStaff: (data: string) => void;
}

const DeleteStaffModal = ({
  close,
  open,
  staffData,
  isLoading,
  deleteStaff,
}: IDeleteStaffModal) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Staff
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete{' '}
              <strong>
                <b>{nameOrder({ data: staffData })}</b>
              </strong>{' '}
              from the system. <br />
              Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            {width === '90%' ? (
              <Grid sm="1fr 1fr">
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  spaceRight
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  progress={isLoading}
                  color={Theme.PrimaryRed}
                  onClick={deleteStaff}
                  style={{ width: '100%' }}
                >
                  Yes, Delete Staff
                </Button>
              </Grid>
            ) : (
              <>
                <Button
                  pale
                  onClick={close}
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button progress={isLoading} color={Theme.PrimaryRed} onClick={deleteStaff}>
                  Yes, Delete Staff
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteStaffModal;
