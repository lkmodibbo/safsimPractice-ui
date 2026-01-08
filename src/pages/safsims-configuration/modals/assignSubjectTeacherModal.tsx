import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';

const AssignSubjectTeacher = ({
  close,
  open,
  teachers,
  fetchTeachers,
  buttonLoading,
  classInfo,
  subjectData,
  assignSubjectTeachers,
  subjectTeacherModal,
  editing,
  editSubjectTeachers,
  refetchSubjects,
}) => {
  const [filterOptions, setFilterOptions] = useState<any[]>([]);
  const [selectedTeachers, setSelectedTeachers] = useState<SelectOptionType[]>(
    subjectData?.subject_teachers || [],
  );
  useEffect(() => {
    fetchTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (subjectData?.subject_teachers) {
      setSelectedTeachers(subjectData?.subject_teachers);
    }
  }, [subjectData?.subject_teachers]);

  useEffect(() => {
    if (teachers) {
      setFilterOptions(teachers);
    }
  }, [teachers]);

  useEffect(() => {
    if (subjectTeacherModal === false) {
      setSelectedTeachers([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectTeacherModal]);

  const handleSubmit = () => {
    if (selectedTeachers.length < 1) {
      Notify('Please select subject teacher', { status: 'error' });
      return false;
    }

    const subject_teacher_ids = selectedTeachers.map((teacher) => teacher?.value);

    const data = {
      class_level_id: classInfo?.class_level.id,
      arm_id: classInfo?.arm.id,
      term_id: classInfo?.term.term_id,
      subject_id: subjectData?.subjectId,
      staff_id: subject_teacher_ids,
      callback: refetchSubjects(),
    };
    if (editing) {
      editSubjectTeachers(data);
    } else {
      assignSubjectTeachers(data);
    }
  };
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Add Subject Teacher</h1>
        </Box>
        <Box pad="10px 30px">
          <Box pad="22px 0 70px">
            <Select
              style={{ width: '100%' }}
              isMulti
              closeMenuOnSelect={false}
              value={selectedTeachers}
              label="Select Teacher"
              placeholder="Select subject teacher's name"
              options={filterOptions?.map((teacher) => {
                return {
                  label: nameOrder({ data: teacher }),
                  value: teacher.id,
                };
              })}
              onChange={(event) => {
                if (!event?.target?.value) {
                  setSelectedTeachers(event);
                }
              }}
            />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              iconfontColor={Theme.PrimaryGrey}
              onClick={close}
            >
              Cancel
            </Button>
            <Button onClick={() => handleSubmit()} progress={buttonLoading}>
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssignSubjectTeacher;
