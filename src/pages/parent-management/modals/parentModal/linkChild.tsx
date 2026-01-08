import { Box, Button, Grid, Notify, Select, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { ProfileImg } from '../../../staff-management/styles';

import { Theme } from 'config/theme';
import { ILinkedChild, IParentBio, IParentDto } from 'pages/parent-management/parent-interfaces';
import { IStudentDto } from 'pages/safsims-configuration/classArmProfile/interface';
import { createForm } from 'rc-form';
import { nameOrder } from 'utils/utils';

interface ILinkChildProps {
  form;
  setView: (val: number) => void;
  view: number;
  edit: boolean;
  saveLinkedChilds: (data: ILinkedChild[]) => void;
  linkedChildren: ILinkedChild[];
  unlinkChild: (data: any) => void;
  editUser: IParentDto;
  linkChild: (data: any, childrenList: any) => void;
  allStudents: IStudentDto[];
  goNext: () => void;
  goPrevious: () => void;
  parentBio: IParentBio;
}

const LinkChild = ({
  form,
  setView,
  view,
  edit,
  saveLinkedChilds,
  linkedChildren,
  unlinkChild,
  editUser,
  linkChild,
  allStudents,
  goNext,
  goPrevious,
  parentBio,
}: ILinkChildProps) => {
  const [listOfSelectedStudents, setListOfSelectedStudents] = useState<ILinkedChild[]>(
    linkedChildren?.length ? linkedChildren : [],
  );

  const unlinkTheChild = (id) => {
    const data = {
      student_id: id,
      parent_id: editUser.parent_id,
    };
    unlinkChild(data);
  };

  const handleParentNext = () => {
    if (listOfSelectedStudents.length) {
      saveLinkedChilds(listOfSelectedStudents);
      setView(view + 1);
      goNext();
    } else {
      Notify('Please link atleast one child to this Parent', { status: 'info' });
    }
  };
  const { getFieldProps, getFieldError, validateFields } = form;

  const submitLinkChild = (updatedList, relationship_type) => {
    const data = updatedList?.map((child) => {
      return {
        student_id: child.id,
        relationship_type,
        parent_id: editUser.parent_id,
      };
    });

    const childrenList = updatedList?.map((child) => {
      return {
        relationship_type,
        student: child,
      };
    });
    linkChild(data, childrenList);
  };

  const handleLinkChild = () => {
    validateFields((err, values) => {
      if (!err) {
        const { student, relationship } = values;
        const studentsIDs = listOfSelectedStudents?.map((item) => {
          return item.student_id;
        });
        if (studentsIDs.includes(student.label.props.value)) {
          Notify('You already Selected this Child', { status: 'info' });
        } else {
          const selectedChild: any = allStudents.filter((item) => {
            return item.student_id === student.label.props.value;
          })[0];
          selectedChild.relationship_type = relationship.value;
          const updatedList = [...listOfSelectedStudents, selectedChild];

          if (edit) {
            submitLinkChild([selectedChild], relationship.value);
          }
          setListOfSelectedStudents(updatedList);
        }
      }
    });
  };

  const handleUnlinkChild = (id) => {
    const selectedChild = listOfSelectedStudents.filter((item) => {
      return item.student_id !== id;
    });
    setListOfSelectedStudents(selectedChild);
  };

  let errors;
  return (
    <>
      <Box style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, borderRadius: '10px' }}>
        <Box pad="20px 30px">
          <Box display="flex">
            <Box
              style={{
                padding: '2px',
                marginRight: '10px',
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: '5px',
              }}
            >
              <Text size="25px" color={Theme.PrimaryGrey}>
                <i
                  className="saf-personalcard"
                  style={{
                    backgroundColor: Theme.PrimaryFade,
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: '5px',
                  }}
                />
              </Text>
            </Box>
            <Box>
              <Box style={{ marginBottom: '5px' }}>
                <Text bold block>
                  {nameOrder({ data: parentBio })}
                </Text>
              </Box>
              <Box display="flex" style={{ alignItems: 'center', color: Theme.PrimaryGrey }}>
                <Text block>{parentBio?.phone}</Text>

                <Box margin="0 10px">
                  <Text color={Theme.PrimaryGrey}> &#x2022; </Text>
                </Box>
                <Text>{parentBio?.email}</Text>
              </Box>
            </Box>
          </Box>

          <Box margin="20px 0" display="flex" style={{ alignItems: 'center' }}>
            <Box margin="0 5px 0 0">
              <Text size="25px">
                <i className="saf-info-circle" />
              </Text>
            </Box>
            <Text>
              Select a child and the relationship this parent/guardian has with this child.
            </Text>
          </Box>

          <Grid default="minmax(auto, 350px) minmax(auto, 300px) max-content">
            <Box pad="12px 0">
              <Select
                spaceRight
                label="Child"
                elementOptions={
                  allStudents &&
                  allStudents.map((student) => {
                    return {
                      label: nameOrder({ data: student }),
                      value: student.student_id,
                      subText: student.student_id,
                    };
                  })
                }
                error={(errors = getFieldError('student') ? 'Please select a child first' : null)}
                {...getFieldProps('student', {
                  rules: [{ required: true }],
                })}
                style={{ width: '100%' }}
              />
            </Box>
            <Box pad="12px 0">
              <Select
                width="100%"
                spaceRight
                label="Relationship"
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
                style={{ width: '100%' }}
              />
            </Box>
            <Box pad="12px 0">
              <Button onClick={handleLinkChild} color="black">
                Add to list
              </Button>
            </Box>
          </Grid>
        </Box>

        {listOfSelectedStudents.length > 0 && (
          <Box pad="20px 30px" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Box>
              <>
                {listOfSelectedStudents.map((selectedStudent) => {
                  return (
                    <Box
                      display="flex"
                      style={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                        padding: '20px 0',
                      }}
                    >
                      <Box display="flex" style={{ alignItems: 'center' }}>
                        <Box margin="0 10px 0 0">
                          <ProfileImg
                            src={selectedStudent?.profile_pic}
                            height="30px"
                            width="30px"
                          />
                        </Box>

                        <Text block size="16px">
                          {nameOrder({ data: selectedStudent })}
                        </Text>

                        <Box margin="0 10px">
                          <Text color={Theme.PrimaryGrey}> &#x2022; </Text>
                        </Box>
                        <Text uppercase bold color={Theme.PrimaryColor}>
                          {selectedStudent?.relationship_type}
                        </Text>
                      </Box>
                      <Box>
                        <Button
                          color={'#F5C6D680'}
                          fontColor={Theme.PrimaryRed}
                          onClick={() => {
                            if (edit) {
                              unlinkTheChild(selectedStudent.id);
                              handleUnlinkChild(selectedStudent.student_id);
                            } else {
                              handleUnlinkChild(selectedStudent.student_id);
                            }
                          }}
                        >
                          <Text size="20px">&times;</Text>
                        </Button>
                      </Box>
                    </Box>
                  );
                })}
              </>
            </Box>
          </Box>
        )}
      </Box>

      <Box pad="30px 0" align="right">
        <Button
          pale
          color="rgba(0,0,0,0)"
          fontColor="#777"
          iconLeft={<i className="flexibull-angle-left" />}
          spaceRight
          onClick={() => goPrevious()}
          height={48}
          width={120}
          // disabled={elem.props.disable || index === 0}
        >
          Previous
        </Button>

        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleParentNext}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </>
  );
};

export default createForm()(LinkChild);
