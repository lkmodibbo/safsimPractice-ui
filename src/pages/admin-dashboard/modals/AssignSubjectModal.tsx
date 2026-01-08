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
import { ClassLevelDto, SubjectDto } from 'generated';
import useSubjectUpdate from 'pages/safsims-configuration/subjects/hooks/useSubjectUpdate';
import { darken } from 'polished';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';

interface IProps {
  open: boolean;
  close: () => void;
  subjects: SubjectDto[];
  classLevels: ClassLevelDto[];
  callback: (subject: SubjectDto) => void;
}

const AssignSubjectModal = ({ open, close, subjects, classLevels, callback }: IProps) => {
  const [activeSubject, setActiveSubject] = useState<SubjectDto | undefined>(undefined);
  const [selectedLevels, setSelectedLevels] = useState<SelectOptionType[]>([]);

  const { loading, updateSubject } = useSubjectUpdate();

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

          {subjects.map((subject) => (
            <Box
              key={subject.id}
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
                    <Text block>{subject.subject_name}</Text>
                    <Text color={Theme.PrimaryGrey}>{subject.short_name}</Text>
                  </Box>
                </Box>
                <Box align="right">
                  <Tag
                    spaceLeft
                    onClick={() => {
                      if (activeSubject?.id === subject.id) {
                        setActiveSubject(undefined);
                      } else {
                        setActiveSubject(subject);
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
                      {activeSubject?.id === subject.id ? 'Cancel' : 'Assign'}
                    </Text>
                  </Tag>
                </Box>
              </Grid>
              {activeSubject?.id === subject.id && (
                <Box
                  style={{
                    marginTop: '20px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                  }}
                >
                  <>
                    <Select
                      placeholder="Select levels"
                      isMulti
                      style={{ width: '100%' }}
                      value={selectedLevels}
                      closeMenuOnSelect={false}
                      options={classLevels.map((item) => ({
                        label: item.short_name,
                        value: item,
                      }))}
                      onChange={(e) => setSelectedLevels(e || [])}
                    />
                    <Button
                      onClick={() => {
                        if (!selectedLevels.length) {
                          return Notify('Please select a valid class level', { status: 'error' });
                        }
                        updateSubject(
                          {
                            class_level_ids: selectedLevels.map((item) => item?.value.id),
                            subject,
                          },
                          () =>
                            callback({
                              ...subject,
                              class_levels: selectedLevels.map((item) => item?.value),
                            }),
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

export default AssignSubjectModal;
