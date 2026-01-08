import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { SubjectGroupDto } from 'generated';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';

const AssignToGroup = ({
  open,
  close,
  subjectGroups,
  selectedSubjects: subjects,
  form,
  fetchListGroup,
  editGroup,
  buttonLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SubjectGroupDto[]>([]);
  const [assignWeight, setAssignWeight] = useState<boolean>(false);
  const [selectedGroup, setSelectedGroup] = useState<SubjectGroupDto | null>(null);

  const [selectedSubjects, setSelectedSubjects] = useState(subjects);

  const { getFieldProps, getFieldError, validateFields } = form;

  useEffect(() => {
    setSearchResults(subjectGroups);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectGroups]);

  const handleSearch = (value) => {
    const query = value.toLowerCase();
    setSearchQuery(query);

    const filteredResults = subjectGroups.filter((item: SubjectGroupDto) =>
      item.name?.toLowerCase().includes(query),
    );
    setSearchResults(filteredResults);
  };

  const handleUpdateWeight = (value, index, subject) => {
    selectedSubjects.splice(index, 1, { ...subject, weight: value ? Number(value) : null });
    setSelectedSubjects(selectedSubjects);
  };

  const handleSave = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          subject_group_id: selectedGroup?.id,
          subject_group_name: selectedGroup?.name,
          subjects: selectedSubjects,
        };

        editGroup(data, () => {
          fetchListGroup();
          close();
        });
      }
    });
  };

  const distributeWeights = (subjects, totalWeight) => {
    const numberOfSubjects = subjects.length;

    const equalWeight = totalWeight / numberOfSubjects;
    const remainingWeight = totalWeight % numberOfSubjects;

    subjects.forEach((subject, index) => {
      subject.weight = equalWeight;
      if (index < remainingWeight) {
        subject.weight += 1;
      }
    });
    return subjects;
  };

  const handleSaveWithoutWeights = () => {
    const data = {
      subject_group_id: selectedGroup?.id,
      subject_group_name: selectedGroup?.name,
      subjects: distributeWeights(selectedSubjects, 100),
    };

    editGroup(data, () => {
      fetchListGroup();
      close();
    });
  };

  let errors;
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="30vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box pad="18px 20px">
          <Text size={Theme.H6} style={{ fontWeight: 600 }}>
            Assign to group
          </Text>
        </Box>
        {assignWeight ? (
          <Box>
            <Box pad="24px 20px">
              <Text>
                {' '}
                <b>Note :</b> The sum of all subject weight must add up to 100{' '}
              </Text>
            </Box>
            {selectedSubjects?.map((subject, index) => (
              <Box
                key={subject?.id}
                pad="18px 20px"
                style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Grid default="1fr 2fr" alignItems="center">
                  <Box>
                    <Text size="14px">{subject?.subject_name}</Text>
                  </Box>
                  <Box>
                    {' '}
                    <Input
                      type="number"
                      placeholder="Enter weight"
                      error={
                        (errors = getFieldError(`weight_${subject?.subject_name}`)
                          ? `${subject?.subject_name}'s weight is required`
                          : null)
                      }
                      {...getFieldProps(`weight_${subject?.subject_name}`, {
                        initialValue: subject?.weight,
                        onChange: (e) => handleUpdateWeight(e.target.value, index, subject),
                        rules: [{ required: true }],
                      })}
                    />{' '}
                  </Box>
                </Grid>
              </Box>
            ))}
          </Box>
        ) : (
          <Box>
            <Box
              pad="18px 20px"
              style={{
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Input
                onChange={(e) => handleSearch(e.target.value)}
                value={searchQuery}
                placeholder="Search groups"
                width="100%"
                iconLeft="saf-search-normal-1"
              />
            </Box>
            {/* header */}

            <Box pad="10px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Grid default="30px 50px auto" alignItems="center">
                <Box>
                  <RadioButton elevate="high" style={{ display: 'none' }} />
                </Box>
                <Box>
                  <Text style={{ fontWeight: 500 }}>S/N</Text>
                </Box>
                <Box>
                  <Text style={{ fontWeight: 500 }}>Group name</Text>
                </Box>
              </Grid>
            </Box>
            {/* list of groups */}
            {searchResults.map((item: SubjectGroupDto, index: number) => (
              <Box key={item.id} style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Grid default="30px 50px auto" alignItems="center">
                  <Box>
                    <RadioButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGroup(item);
                      }}
                      checked={item?.id === selectedGroup?.id}
                      name="group"
                      elevate="high"
                      size="20px"
                    />
                  </Box>
                  <Box>{++index}</Box>
                  <Box>{item.name}</Box>
                </Grid>
              </Box>
            ))}
          </Box>
        )}

        <ModalFooter>
          <Box align="right" pad="18px 20px">
            {assignWeight ? (
              <>
                <Button
                  spaceRight
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={() => setAssignWeight(false)}
                >
                  Back
                </Button>
                <Button
                  progress={buttonLoading}
                  onClick={handleSave}
                  disabled={!selectedGroup}
                  color="#0066F5"
                >
                  Add to group
                </Button>
              </>
            ) : (
              <>
                <Button
                  spaceRight
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={close}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!selectedGroup}
                  color="#0066F5"
                  progress={buttonLoading}
                  onClick={() => {
                    if (selectedGroup?.requires_subject_weight) {
                      setAssignWeight(true);
                    } else {
                      handleSaveWithoutWeights();
                    }
                  }}
                >
                  {selectedGroup?.requires_subject_weight
                    ? 'Assign subject weight'
                    : 'Save Subjects'}
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AssignToGroup);
