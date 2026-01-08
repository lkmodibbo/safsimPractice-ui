import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import { SubjectConflictTypeEnum } from '../studentSubjectProfile';
import SingleStudentAllSubjectsConflict from './singleStudentAllSubjects/singleStudentAllSubjects';
import SingleSubjectAllStudentsConflict from './singleSubjectAllStudents/singleSubjectAllStudents';
import SingleSubjectConflict from './singleSubjectConflict';

export const I = styled.i`
  font-size: 36px;
  color: #ef7e23;
  text-align: left;
  align-self: left;
`;

interface IProps {
  onClose(): void;
  reload(): void;
  isOpen: boolean;
  conflictType: SubjectConflictTypeEnum | undefined;
  conflictItem: any;
  handleSingleSubjectCheck: any;
  students: any;
  subjects: any;
}

const SubjectConflictModal = ({
  onClose,
  isOpen,
  conflictType,
  conflictItem,
  handleSingleSubjectCheck,
  students,
  subjects,
  reload,
}: IProps) => {
  return (
    <Modal onClose={onClose} open={isOpen}>
      <ModalBody width={'35vw'}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="10px 30px 20px 30px">
          {conflictType === SubjectConflictTypeEnum.SINGLE_SUBJECT && (
            <SingleSubjectConflict
              conflictItem={conflictItem}
              handleSingleSubjectCheck={handleSingleSubjectCheck}
              students={students}
              subjects={subjects}
              reload={reload}
              onClose={onClose}
            />
          )}
          {conflictType === SubjectConflictTypeEnum.SINGLE_SUBJECT_ALL_STUDENTS && (
            <SingleSubjectAllStudentsConflict
              conflictItem={conflictItem}
              handleSingleSubjectCheck={handleSingleSubjectCheck}
              students={students}
              subjects={subjects}
              reload={reload}
            />
          )}
          {conflictType === SubjectConflictTypeEnum.ALL_SUBJECTS_SINGLE_STUDENT && (
            <SingleStudentAllSubjectsConflict
              conflictItem={conflictItem}
              handleSingleSubjectCheck={handleSingleSubjectCheck}
              students={students}
              reload={reload}
            />
          )}
        </Box>
        {conflictType !== SubjectConflictTypeEnum.SINGLE_SUBJECT && (
          <ModalFooter>
            <Box pad="20px" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
                Cancel
              </Button>
              <Button onClick={onClose} color={Theme.PrimaryGreen}>
                Done
              </Button>
            </Box>
          </ModalFooter>
        )}
      </ModalBody>
    </Modal>
  );
};

export default SubjectConflictModal;
