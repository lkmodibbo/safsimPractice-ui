import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';

const Separator = styled.hr`
  border: 1px dashed ${Theme.PrimaryGrey};
  margin: 10px 30px 30px 0;
  width: 100%;
`;

const AssignFormTeacher = ({
  close,
  open,
  teachers,
  assignFormTeachers,
  classInfo,
  form,
  buttonLoading,
  formTeacherModal,
  fetchTeachers,
  classData,
  fromList,
}) => {
  useEffect(() => {
    fetchTeachers();
  }, []);
  useEffect(() => {
    if (formTeacherModal === false) {
      resetFields();
    }
  }, [formTeacherModal]);

  const [selectedFormTeacher, setSelectedFormTeacher] = useState(
    fromList ? classData?.mainTeacherId : classInfo?.main_form_teacher?.id,
  );
  const [selectedAssistantFormTeacher, setSelectedAssistantFormTeacher] = useState(
    fromList ? classData?.assistantTeacherId : classInfo?.assistant_form_teacher?.id,
  );
  let errors;
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const handleSubmit = () => {
    let data;

    validateFields((err, values) => {
      if (!err) {
        if (fromList) {
          data = {
            class_level_id: classData?.classLevelId,
            arm_id: classData?.armId,
            term_id: classData?.termId,
            main_form_teacher_id: values.form_teacher.value,
            assistant_form_teacher_id: values.assistant_form_teacher
              ? values.assistant_form_teacher.value
              : '',
            frontendId: classData?.frontendId,
            origin: 'classData',
          };
        } else {
          data = {
            class_level_id: classInfo?.class_level.id,
            arm_id: classInfo?.arm.id,
            term_id: classInfo?.term.term_id,
            main_form_teacher_id: values.form_teacher.value,
            assistant_form_teacher_id: values.assistant_form_teacher
              ? values.assistant_form_teacher.value
              : '',
            origin: 'classInfo',
          };
        }

        if (values.assistant_form_teacher.value === values.form_teacher.value) {
          Notify('Form teacher and assistant form teacher cannot be the same', {
            position: 'top-right',
          });
          return;
        }

        if (values.assistant_form_teacher.value && !values.form_teacher.value) {
          Notify('Assistant form teacher cannot be assigned without main form teacher', {
            position: 'top-right',
          });
          return;
        }

        assignFormTeachers(data);
      } else {
        Notify('Please select form teacher', { position: 'top-right' });
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px">Form Teacher</Text>
        </Box>
        <Box pad="20px 30px">
          <Select
            spaceTop
            spaceBottom
            style={{ width: '100%' }}
            label="Select Form Teacher"
            placeholder="Select form teacher's name"
            options={teachers
              .filter((data) => data.id !== selectedAssistantFormTeacher)
              .map((teacher) => {
                return {
                  label: nameOrder({ data: teacher }),
                  value: teacher.id,
                };
              })}
            required
            error={(errors = getFieldError('form_teacher') ? 'Form teacher is required' : null)}
            {...getFieldProps('form_teacher', {
              onChange: (e) => setSelectedFormTeacher(e.value),
              initialValue: fromList
                ? {
                    label: classData?.mainTeacherName,
                    value: classData?.mainTeacherId,
                  }
                : {
                    label: classInfo?.main_form_teacher?.full_name,
                    value: classInfo?.main_form_teacher?.id,
                  },
              rules: [{ required: true }],
            })}
          />
          <Separator></Separator>
          <Select
            spaceTop
            spaceBottom
            style={{ width: '100%' }}
            label="Select Assistant Form Teacher"
            placeholder="Select assistant form teacher's name"
            options={teachers
              .filter((data) => data.id !== selectedFormTeacher)
              .map((teacher) => {
                return {
                  label: nameOrder({ data: teacher }),
                  value: teacher.id,
                };
              })}
            {...getFieldProps('assistant_form_teacher', {
              onChange: (e) => setSelectedAssistantFormTeacher(e.value),
              initialValue: fromList
                ? {
                    label: classData?.assistantName,
                    value: classData?.assistantTeacherId,
                  }
                : {
                    label: classInfo?.assistant_form_teacher?.full_name,
                    value: classInfo?.assistant_form_teacher?.id,
                  },
            })}
          />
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

export default createForm()(AssignFormTeacher);
