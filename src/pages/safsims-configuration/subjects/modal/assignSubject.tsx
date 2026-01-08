import {
  Box,
  Button,
  Checkbox,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useState } from 'react';
import styled from 'styled-components';

const StyledBox = styled(Box)`
  cursor: pointer;
  border-bottom: 1px solid ${Theme.PrimaryBorderColor};
  &:hover {
    background-color: #fbdec8;
  }
`;

const AssignSubject = ({
  open,
  close,
  buttonLoading,
  selectedData,
  fetchListGroup,
  listOfSubjects,
  form,
  editGroup,
  subjectsLoading,
  setSearchText,
  limit,
  setOffset,
  setLimit,
  totalElements,
  page,
  pageOptions,
  selectedTerm,
}) => {
  const [assignWeight, setAssignWeight] = useState<boolean>(false);
  const [selectedSubjects, setSelectedSubjects] = useState(
    selectedData?.subjects.map((subject) => {
      return { ...subject, subject_name: subject?.name };
    }),
  );

  const { getFieldProps, getFieldError, validateFields } = form;

  const calculateTotalWeight = (data) =>
    data.reduce((total, subject) => (subject.weight !== null ? total + subject.weight : total), 0);

  const handleSingleSelection = (checked, elem) => {
    if (!checked) {
      setSelectedSubjects((prev) => [
        ...prev.filter(({ id }) => id !== elem.id),
        { id: elem.id, subject_name: elem.subject_name, weight: null },
      ]);
    } else {
      setSelectedSubjects((prev) => prev.filter(({ id }) => id !== elem.id));
    }
  };

  const totalWeight = calculateTotalWeight(selectedSubjects);

  const handleUpdateWeight = (value, index, subject) => {
    selectedSubjects.splice(index, 1, { ...subject, weight: value ? Number(value) : null });
    setSelectedSubjects(selectedSubjects);
  };

  const handleSave = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          subject_group_id: selectedData?.id,
          subject_group_name: selectedData?.name,
          subjects: selectedSubjects,
          term_id: selectedTerm?.value?.term_id,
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
      subject_group_id: selectedData?.id,
      subject_group_name: selectedData?.name,
      subjects: distributeWeights(selectedSubjects, 100),
      term_id: selectedTerm?.value?.term_id,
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
            Assign subjects
          </Text>
        </Box>
        <Box background="#FBDEC8" pad="18px 20px">
          <Grid default="max-content auto" alignItems="center" gap="5px">
            <Box>
              <Text size={Theme.H5}>
                <span className="saf-shield" />
              </Text>
            </Box>
            <Box>
              <Text>
                This subject will belong to the <b>{selectedData?.name}</b> subject group
              </Text>
            </Box>
          </Grid>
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
              <Grid default="auto max-content" alignItems="center">
                <Input
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search subjects"
                  width="100%"
                  iconLeft="saf-search-normal-1"
                />
                <Box>
                  <Text>
                    <b>{selectedSubjects?.length}</b> selected
                  </Text>
                </Box>
              </Grid>
            </Box>
            {/* header */}
            {subjectsLoading ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {listOfSubjects?.length ? (
                  <>
                    <Box
                      pad="10px 0"
                      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                    >
                      <Grid default="30px 50px auto" alignItems="center">
                        <Box>
                          <Checkbox elevate="high" style={{ display: 'none' }} />
                        </Box>
                        <Box>
                          <Text style={{ fontWeight: 500 }}>S/N</Text>
                        </Box>
                        <Box>
                          <Text style={{ fontWeight: 500 }}>Subject</Text>
                        </Box>
                      </Grid>
                    </Box>
                    {/* list of groups */}

                    {listOfSubjects?.map((subject, index) => (
                      <StyledBox
                        key={subject?.id}
                        onClick={(e) =>
                          handleSingleSelection(
                            !!selectedSubjects.find((sub) => sub.id === subject?.id),
                            subject,
                          )
                        }
                      >
                        <Grid default="30px 50px auto" alignItems="center">
                          <Box>
                            <Checkbox
                              checked={!!selectedSubjects.find((sub) => sub.id === subject?.id)}
                              elevate="high"
                              size="20px"
                            />
                          </Box>
                          <Box>{++index}</Box>
                          <Box>{subject?.subject_name}</Box>
                        </Grid>
                      </StyledBox>
                    ))}
                    <Box pad="0px 20px 18px 20px">
                      <FlexiPagination
                        pageCounts={pageOptions}
                        total={totalElements}
                        pageSize={limit}
                        onChange={(page) => {
                          setOffset(page - 1);
                        }}
                        changePageSize={({ value }) => setLimit(value)}
                        current={page}
                      />
                    </Box>
                  </>
                ) : (
                  <Box align="center" pad="40px">
                    <Text size="14px">
                      We can't find the subject you are looking for, <br /> please search for
                      another subject.
                    </Text>
                  </Box>
                )}
              </>
            )}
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
                  disabled={totalWeight !== 100}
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
                  disabled={!selectedSubjects?.length}
                  color="#0066F5"
                  progress={buttonLoading}
                  onClick={() => {
                    if (selectedData?.requires_subject_weight) {
                      setAssignWeight(true);
                    } else {
                      handleSaveWithoutWeights();
                    }
                  }}
                >
                  {selectedData?.requires_subject_weight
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

export default createForm()(AssignSubject);
