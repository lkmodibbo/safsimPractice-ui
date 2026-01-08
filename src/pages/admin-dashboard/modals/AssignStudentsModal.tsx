import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Loader,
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
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import { ArmDto, ClassLevelDto, StudentDto } from 'generated';
import { darken } from 'polished';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useAssignStudent from '../hooks/useAssignStudent';

interface IProps {
  open: boolean;
  close: () => void;
  termId?: string;
  students: StudentDto[];
  classLevels: ClassLevelDto[];
  pageOptions: any;
  totalElements: any;
  setOffset: any;
  limit: any;
  setLimit: any;
  page: any;
  callback: (id: string) => void;
  fetching?: boolean;
}

const AssignStudentsModal = ({
  open,
  close,
  termId,
  students,
  classLevels,
  pageOptions,
  totalElements,
  setOffset,
  limit,
  setLimit,
  page,
  callback,
  fetching,
}: IProps) => {
  const history = useNavigate();
  const [activeStudent, setActiveStudent] = useState<StudentDto | undefined>(undefined);
  const [arms, setArms] = useState<ArmDto[]>([]);

  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>();
  const [selectedArm, setSelectedArm] = useState<SelectOptionType>();

  const { classInfo, loading: loadingClassInfo } = useClassInformationGet({
    termId,
    classLevelId: selectedLevel?.value?.id,
    armId: selectedArm?.value?.id,
  });

  const { assignStudent, loading } = useAssignStudent();

  const mobileView = window?.screen.width < 480;

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width={mobileView ? '90vw' : '40vw'}>
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box round pad="28px" background="#fff">
          <Box margin="0 0 20px 0">
            <Text block size={Theme.H6}>
              Assign Students to Classes
            </Text>
            <Spacer />
            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
              Below are the list of students that have not been assigned to classes
            </Text>
          </Box>

          {fetching ? (
            <Box>
              <Loader section color={Theme.PrimaryColor} />
            </Box>
          ) : (
            students.map((student) => (
              <Box
                key={student.id}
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
                    <Avatar
                      round
                      src={student.profile_pic || ''}
                      size="30px"
                      name={nameOrder({ data: student })}
                    />
                    <Box style={{ marginLeft: '10px' }}>
                      <Text block>{nameOrder({ data: student })} </Text>
                      <Text color={Theme.PrimaryGrey}>{student.student_id}</Text>
                    </Box>
                  </Box>
                  <Box align="right">
                    <Tag
                      spaceLeft
                      onClick={() => {
                        if (activeStudent?.id === student.id) {
                          setActiveStudent(undefined);
                        } else {
                          setActiveStudent(student);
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
                        {activeStudent?.id === student.id ? 'Cancel' : 'Assign'}
                      </Text>
                    </Tag>
                  </Box>
                </Grid>
                {activeStudent?.id === student.id && (
                  <Box
                    style={{
                      marginTop: '10px',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    <>
                      <Select
                        placeholder="Select level"
                        value={selectedLevel}
                        options={classLevels.map((item) => ({
                          label: item.short_name,
                          value: item,
                        }))}
                        onChange={(e) => {
                          setSelectedLevel(e);
                          setSelectedArm(null);
                          setArms(e.value.arms);
                        }}
                      />
                      <Select
                        placeholder="Select arm"
                        spaceLeft
                        value={selectedArm}
                        options={arms.map((item) => ({
                          label: item.name,
                          value: item,
                        }))}
                        onChange={(e) => {
                          setSelectedArm(e);
                        }}
                      />
                      <Button
                        disabled={loadingClassInfo}
                        progress={loading}
                        onClick={() => {
                          if (!selectedLevel) {
                            return Notify('Please select a valid class level', { status: 'error' });
                          }
                          if (!selectedArm) {
                            return Notify('Please select a valid class arm', { status: 'error' });
                          }
                          if (classInfo) {
                            assignStudent([student.id!], classInfo, () => callback(student.id!));
                          }
                        }}
                        spaceLeft
                        color={Theme.PrimaryColor}
                      >
                        Save
                      </Button>
                    </>
                  </Box>
                )}
              </Box>
            ))
          )}

          <FlexiPagination
            pageCounts={pageOptions}
            itemsDisplayed
            total={totalElements}
            pageSize={limit}
            onChange={(page) => setOffset(page - 1)}
            changePageSize={({ value }) => setLimit(value)}
            current={page}
          />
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

export default AssignStudentsModal;
