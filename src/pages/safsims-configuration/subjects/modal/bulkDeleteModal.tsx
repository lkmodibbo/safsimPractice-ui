import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { I } from '../../../student-management/styles';

const BulkDeleteSubjectModal = ({
  close,
  open,
  deleteLoader,
  bulkDeleteSubject,
  allSubjects,
  removeSelectedSubject,
}) => {
  const width = useBreakpointValue({ base: '100%', md: '60%', lg: '40vw' });

  const handleDelete = () => {
    const subject_ids = allSubjects?.map((sub) => sub.id);
    bulkDeleteSubject({ subject_ids: subject_ids });
  };

  useEffect(() => {
    if (!allSubjects.length) {
      close();
    }
  }, [allSubjects, close]);

  return (
    <Modal close={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Delete Subjects</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          {allSubjects?.map((sub) => {
            return (
              <Tag
                round
                key={sub.id}
                style={{
                  borderRadius: Theme.SecondaryRadius,
                  cursor: 'pointer',
                }}
                spaceRight
                spaceBottom
                onClose={() => {
                  removeSelectedSubject(sub.id);
                }}
              >
                {sub.short_name}
              </Tag>
            );
          })}
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-fi-rr-flag"></I>
            <Text size="14px">
              This action would delete selected subjects from the system. Are you sure you want to
              carry on?
            </Text>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={deleteLoader} color={Theme.PrimaryRed} onClick={() => handleDelete()}>
              Yes, Delete Subjects
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default BulkDeleteSubjectModal;
