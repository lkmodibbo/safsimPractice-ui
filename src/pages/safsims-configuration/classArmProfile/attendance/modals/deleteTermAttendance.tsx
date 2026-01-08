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
import { Theme } from 'config/theme';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDeleteTermAttendance from '../hooks/useDeleteTermAttendance';

interface IDeleteProps {
  close: (val: boolean) => void;
  refetchManualTermAttendance: () => void;
  open: boolean;
  armId?: string;
  classLevelId?: string;
}

const DeleteTermAttendance = ({
  close,
  open,
  armId,
  classLevelId,
  refetchManualTermAttendance,
}: IDeleteProps) => {
  const { deleteTermAttendance, isLoading } = useDeleteTermAttendance({
    callback: refetchManualTermAttendance,
  });

  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <Text size={Theme.H6}>Delete Term Attendance</Text>
        </Box>
        <Box pad="30px" align="center">
          <Grid default="1fr" alignItems="center">
            <Box>
              <Text size={Theme.H3} color={Theme.PrimaryRed}>
                <i className="saf-flag" />
              </Text>
            </Box>
            <Text size={Theme.Paragraph}>
              Are you sure you want to clear this class term attendance? once done, <br /> this
              action cannot be reversed.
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
                  onClick={() => deleteTermAttendance({ armId, classLevelId })}
                  progress={isLoading}
                  color={Theme.PrimaryRed}
                  style={{ width: '100%' }}
                >
                  Delete term attendance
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
                <Button
                  onClick={() => deleteTermAttendance({ armId, classLevelId })}
                  progress={isLoading}
                  color={Theme.PrimaryRed}
                >
                  Delete term attendance
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteTermAttendance;
