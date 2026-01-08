import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import { IStudentDto } from 'pages/safsims-configuration/classArmProfile/interface';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { ProfileImg } from '../../staff-management/styles';
import { ILinkedChild, IParentDto } from '../parent-interfaces';

interface ILinkChildProps {
  close: (val: boolean) => void;
  open: boolean;
  form;
  isLoading: boolean;
  linkChild: (data: any, childrenList: any, callback: () => void) => void;
  parent: IParentDto;
  allStudents: IStudentDto[];
  refetchParent: () => void;
}

const LinkChildModal = ({
  close,
  open,
  form,
  isLoading,
  linkChild,
  parent,
  allStudents,
  refetchParent,
}: ILinkChildProps) => {
  const [listOfSelectedStudents, setListOfSelectedStudents] = useState<ILinkedChild[]>([]);

  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const parentChildrenObj = parent.linked_students.length
    ? parent.linked_students.map((item) => {
        return item.student;
      })
    : [];

  const student = allStudents.filter(
    ({ id: id1 }) => !parentChildrenObj.some(({ id: id2 }) => id2 === id1),
  );

  const handleLinkChild = () => {
    validateFields((err, values) => {
      if (!err) {
        const { student, relationship } = values;
        const studentsIDs = listOfSelectedStudents.map((item) => {
          return item.id;
        });
        if (studentsIDs.includes(student.label.props.value)) {
          Notify('You already selected this Child', { status: 'info' });
        } else {
          const selectedChild: any = allStudents.filter((item) => {
            return item.id === student.label.props.value;
          })[0];
          selectedChild.relationship_type = relationship.value;
          setListOfSelectedStudents([...listOfSelectedStudents, selectedChild]);

          if (getFieldValue('student')?.value) {
            setFieldsValue({ student: { label: '', value: '' } });
          }
          if (getFieldValue('relationship')?.value) {
            setFieldsValue({ relationship: { label: '', value: '' } });
          }
        }
      }
    });
  };

  const handleUnlinkChild = (id) => {
    const selectedChild = listOfSelectedStudents.filter((item) => {
      return item.id !== id;
    });
    setListOfSelectedStudents(selectedChild);
  };

  const submitLinkChild = () => {
    const data = listOfSelectedStudents.map((child) => {
      return {
        student_id: child.id,
        relationship_type: child.relationship_type,
        parent_id: parent.parent_id,
      };
    });

    const childrenList = listOfSelectedStudents.map((child) => {
      const relationship_type: any = child.relationship_type;
      delete child?.relationship_type;
      return {
        relationship_type,
        student: child,
      };
    });

    linkChild(data, childrenList, refetchParent);
  };

  let errors;
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Link Children</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Box>
            <Text block style={{ margin: '5px 0' }} size="11px">
              {' '}
              Select a child and the relationship this parent has with the Children.{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
          </Box>

          <Box pad="25px 0" margin="30px 0 ">
            <Grid default="35% 35% 30%">
              <Select
                width="100%"
                spaceRight
                label="Search Child"
                elementOptions={
                  allStudents &&
                  student.map((student) => {
                    return {
                      label: nameOrder({ data: student }),
                      value: student.id,
                      subText: student.student_id,
                    };
                  })
                }
                error={(errors = getFieldError('student') ? 'Please select a child first' : null)}
                {...getFieldProps('student', {
                  rules: [{ required: true }],
                })}
              />
              <Select
                width="100%"
                spaceRight
                label="Select Relationship"
                options={[
                  { label: 'Father', value: 'FATHER' },
                  { label: 'Mother', value: 'MOTHER' },
                  { label: 'Guardian', value: 'GUARDIAN' },
                ]}
                error={
                  (errors = getFieldError('relationship')
                    ? 'Please select child relationship'
                    : null)
                }
                {...getFieldProps('relationship', {
                  rules: [{ required: true }],
                })}
              />
              <Box>
                <Button onClick={handleLinkChild} spaceRight>
                  Add Child
                </Button>
              </Box>
            </Grid>
          </Box>

          <Box pad="0 0 15px 0">
            <Grid default="100%">
              <div style={{ overflowY: 'scroll' }}>
                {listOfSelectedStudents.length > 0 && (
                  <Fragment>
                    {' '}
                    {listOfSelectedStudents.map((selectedStudent) => {
                      return (
                        <UserCard
                          dashedBorder
                          pad="40px"
                          remove
                          onClose={() => handleUnlinkChild(selectedStudent.id)}
                          key={selectedStudent.id}
                        >
                          <ProfileImg
                            src={selectedStudent.profile_pic}
                            height="70px"
                            width="70px"
                          />
                          <Spacer />
                          <Text block bold size="20px">
                            {nameOrder({ data: selectedStudent })}{' '}
                          </Text>
                          <Spacer />
                          <Text size="16px">
                            {selectedStudent?.class_level_name
                              ? `${selectedStudent?.class_level_name} ${selectedStudent?.arm_name}`
                              : ''}
                          </Text>
                          <Spacer />
                          <Text size="12px"> {selectedStudent.student_id} </Text>
                        </UserCard>
                      );
                    })}
                  </Fragment>
                )}
              </div>
            </Grid>
          </Box>
        </Box>

        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              progress={isLoading}
              onClick={submitLinkChild}
              disabled={!listOfSelectedStudents.length}
            >
              Link Child
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(LinkChildModal);
