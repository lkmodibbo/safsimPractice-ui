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
import React from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import { StudentBioType } from '../student-interfaces';

type Props = {
  close(): void;
  open: boolean;
  studentProfileData: StudentBioType;
  deleteStudent(): void;
  resetEverything(): void;
};
const DeleteStudentModal = ({
  close,
  open,
  studentProfileData,
  deleteStudent,
  resetEverything,
}: Props) => {
  const student = studentProfileData;

  const handleClose = () => {
    resetEverything();
    close();
  };
  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Modal onClose={handleClose} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={handleClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px"></Box>
        <Box pad="30px" align="center">
          <Grid default="1fr">
            <Box>
              <img src={DeleteSVG} />
            </Box>
            <Text bold size={Theme.H5} style={{ fontWeight: '600' }}>
              Delete Student
            </Text>
            <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              This action would delete <strong>{nameOrder({ data: student })} </strong> from the
              system. <br />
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
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={handleClose}
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button color={Theme.PrimaryRed} onClick={deleteStudent} style={{ width: '100%' }}>
                  Yes, Delete Student
                </Button>
              </Grid>
            ) : (
              <React.Fragment>
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={handleClose}
                >
                  Cancel
                </Button>
                <Button color={Theme.PrimaryRed} onClick={deleteStudent}>
                  Yes, Delete Student
                </Button>
              </React.Fragment>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeleteStudentModal;
