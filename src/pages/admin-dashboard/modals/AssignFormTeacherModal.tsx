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
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassInformationDto, StaffDto } from 'generated';
import useFormTeacherAssign from 'pages/safsims-configuration/classArmProfile/hooks/useFormTeacherAssign';
import { darken } from 'polished';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';

interface IProps {
  open: boolean;
  termId: string;
  close: () => void;
  staffs: StaffDto[];
  callback: (item: ClassInformationDto) => void;
  classInfos: ClassInformationDto[];
}

const AssignFormTeacherModal = ({ open, close, staffs, callback, classInfos, termId }: IProps) => {
  const [activeClassInfo, setActiveClassInfo] = useState<ClassInformationDto | undefined>(
    undefined,
  );
  const [formTeacher, setFormTeacher] = useState<SelectOptionType>();
  const [assistantTeacher, setAssistantTeacher] = useState<SelectOptionType>();

  const { loading, assignTeacher } = useFormTeacherAssign();

  const mobileView = window?.screen.width < 480;
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width={mobileView ? '90vw' : '40vw'}>
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box round pad="28px" background="#fff">
          <Box margin="0 0 20px 0">
            <Text block size={Theme.H6}>
              Assign Subjects to Class Levels
            </Text>
            <Spacer />
            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
              Below are the list of subjects that have not been assigned to any class level
            </Text>
          </Box>

          {classInfos?.map((item, index) => (
            <Box
              key={`${index}-${item?.arm?.id}-${item?.class_level?.id}`}
              pad="15px 0"
              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Grid default="auto 80px" sm="auto 80px" alignItems="center">
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Text block>
                      {item.class_level?.short_name} {item.arm?.name}{' '}
                    </Text>
                    <Text color={Theme.PrimaryGrey}>
                      {item.class_level?.name} {item.arm?.name}
                    </Text>
                  </Box>
                </Box>
                <Box align="right">
                  <Tag
                    spaceLeft
                    onClick={() => {
                      if (
                        activeClassInfo?.arm?.id === item.arm?.id &&
                        activeClassInfo?.class_level?.id === item.class_level?.id
                      ) {
                        setActiveClassInfo(undefined);
                      } else {
                        setActiveClassInfo(item);
                      }
                    }}
                    color={Theme.PrimaryGrey}
                    style={{
                      border: 'none',
                      borderRadius: Theme.SecondaryRadius,
                      cursor: 'pointer',
                    }}
                  >
                    <Text color={darken(0.2, Theme.PrimaryGrey)}>
                      {activeClassInfo?.arm?.id === item.arm?.id &&
                      activeClassInfo?.class_level?.id === item.class_level?.id
                        ? 'Cancel'
                        : 'Assign'}
                    </Text>
                  </Tag>
                </Box>
              </Grid>
              {activeClassInfo?.arm?.id === item.arm?.id &&
                activeClassInfo?.class_level?.id === item.class_level?.id && (
                  <Box
                    style={{
                      marginTop: '25px',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    <>
                      <Select
                        label="Form Teacher"
                        placeholder="Select Form Teacher"
                        value={formTeacher}
                        options={staffs.map((item) => ({
                          label: nameOrder({ data: item }),
                          value: item,
                        }))}
                        onChange={(e) => setFormTeacher(e)}
                      />
                      <Select
                        label="Assistant Form Teacher"
                        placeholder="Select Assistant Form Teacher"
                        spaceLeft
                        value={assistantTeacher}
                        options={staffs
                          .filter((staff) => staff.id !== formTeacher?.value?.id)
                          .map((item) => ({
                            label: nameOrder({ data: item }),
                            value: item,
                          }))}
                        onChange={(e) => setAssistantTeacher(e)}
                      />
                      <Button
                        onClick={() => {
                          if (!formTeacher) {
                            return Notify('Please select a form teacher', { status: 'error' });
                          }
                          if (!assistantTeacher) {
                            return Notify('Please select an assistant form teacher', {
                              status: 'error',
                            });
                          }
                          assignTeacher(
                            {
                              arm_id: item.arm?.id || '',
                              class_level_id: item.class_level?.id || '',
                              main_form_teacher_id: formTeacher?.value?.id,
                              assistant_form_teacher_id: assistantTeacher?.value?.id,
                              term_id: termId,
                            },
                            ({ main_form_teacher, assistant_form_teacher }) =>
                              callback({ ...item, main_form_teacher, assistant_form_teacher }),
                          );
                        }}
                        spaceLeft
                        color={Theme.PrimaryColor}
                        progress={loading}
                      >
                        Save
                      </Button>
                    </>
                  </Box>
                )}
            </Box>
          ))}
        </Box>
        <ModalFooter>
          <Box align="right" pad="28px">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              Close
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssignFormTeacherModal;
