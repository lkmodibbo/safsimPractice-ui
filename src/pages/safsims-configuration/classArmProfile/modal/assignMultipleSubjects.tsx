import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { IStaffDto } from '../interface';
import { ISelectedSubject } from '../subjects';
import useAssignMultiSubjectsHook from '../subjectsAssessments/hooks/useAssignMultipleSubject';

interface IProps {
  teachers: IStaffDto[];
  classLevelId: string;
  armId: string;
  currentTerm: string;
  multiSubject: ISelectedSubject[];
  open: boolean;
  close: () => void;
  refetchSubjects: () => void;
}

const AssignMultipleSubjectsToOneStaffModal = ({
  open,
  close,
  teachers,
  currentTerm,
  classLevelId,
  armId,
  multiSubject,
  refetchSubjects,
}: IProps) => {
  const [teacher, setTeacher] = useState({
    label: 'Select a teacher',
    value: '',
  });
  const { loading, assignMultipleSubjects, closeModal, error } = useAssignMultiSubjectsHook();

  const onClose = useCallback(() => {
    setTeacher({ label: 'Select a teacher', value: '' });
    close();
  }, [close]);

  useEffect(() => {
    if (closeModal) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeModal]);

  const assignSubjects = () => {
    const data = {
      class_level_id: classLevelId,
      arm_id: armId,
      term_id: currentTerm,
      staff_id: teacher.value,
      subject_ids: multiSubject.map((elem) => elem.id),
    };
    assignMultipleSubjects(data, refetchSubjects);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="40vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px">
          <Box background="#F7F9FC">
            <Text size="28px">Assign Multiple Subjects</Text>
          </Box>
          <Box pad="30px 0 0 0">
            <Box>
              <Select
                style={{ width: '100%' }}
                value={teacher}
                onChange={(e) => setTeacher(e)}
                placeholder="Select subject teacher's name"
                options={teachers?.map((teacher) => {
                  return {
                    label: nameOrder({ data: teacher }),
                    value: teacher.id,
                  };
                })}
                label={<Text size="9px">Select Teacher</Text>}
                spaceTop
              />
            </Box>
            {teacher?.value ? (
              <Box pad="20px 0px">
                <Text>
                  {' '}
                  {`This action would assign the following subjects;`}{' '}
                  {
                    <ul>
                      {multiSubject.map((sub) => {
                        return <li key={sub.id}>{sub.subject_name}</li>;
                      })}
                    </ul>
                  }{' '}
                  to {teacher?.label}
                </Text>
              </Box>
            ) : null}
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="17px 0 0" pad="20px 30px">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button disabled={!teacher.value} onClick={() => assignSubjects()} progress={loading}>
              <Text>Assign</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssignMultipleSubjectsToOneStaffModal;
