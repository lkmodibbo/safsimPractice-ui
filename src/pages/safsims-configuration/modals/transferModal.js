import {
  Box,
  Button,
  CardSelector,
  EmptyState,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import User from 'assets/emotyUser.svg';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';
import { Wrapper } from '../../../components/filterWrapper/wrapper';

const ContentToggle = styled.div`
  padding: 5px;
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${lighten(0.25, Theme.PrimaryGrey)};
  width: auto;
  display: inline-flex;
  flex-grow: 1;

  & div {
    background: transparent;
    text-align: center;
    padding: 10px;
    min-width: 100px;
    cursor: pointer;
    &.active {
      background-color: #fff;
      padding: 10px;
      border-radius: ${Theme.SecondaryRadius};
    }
  }
`;

const TransferModal = ({
  open,
  close,
  classInfo,
  studentsWithoutClass,
  assignStudents,
  buttonLoading,
  studentModal,
  isFetching,
  fetchStudentsWithoutClass,
  term_id,
  session_id,
  totalStudentsWithoutClass,
}) => {
  const [otherClass, setOtherClass] = useState(false);
  const [withoutClass, setWithoutClass] = useState(true);
  const [membersId, setMembersId] = useState([]);

  const useToggle = () => {
    setWithoutClass(!withoutClass);
    setOtherClass(!otherClass);
  };
  const useToggle2 = () => {
    setWithoutClass(!withoutClass);
    setOtherClass(!otherClass);
  };

  const SchoolStudents =
    studentsWithoutClass &&
    studentsWithoutClass.map((student) => {
      return {
        id: student.id,
        student_id: student.student_id,
        photo: student.profile_pic,
        studentName: nameOrder({ data: student }),
      };
    });

  const handleStudentsId = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setMembersId([...membersId, id]);
    } else {
      const filteredIDs = membersId.filter((item) => {
        return id !== item;
      });

      setMembersId(filteredIDs);
    }
  };

  function handleSubmit() {
    let data = {
      student_ids: membersId,
      class_information_dto: classInfo,
    };

    assignStudents(data);
  }

  useEffect(() => {
    if (studentModal === false) {
      const checkboxes = document.getElementsByName('select');
      checkboxes.forEach((input) => {
        if (input.checked) {
          input.checked = false;
        }
      });
      setMembersId([]);
    }
  }, [studentModal]);

  const searchCallback = (data) => {
    data['term-id'] = term_id;
    data['session-id'] = session_id;
    fetchStudentsWithoutClass(data);
  };

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

  return (
    <Wrapper
      render={(
        handlePagination,
        changePageSize,
        search,
        currentPage,
        pageSize,
        filter,
        allFilters,
        removeTag,
      ) => {
        return (
          <Modal open={open} onClose={close} center>
            <ModalBody width="80vw">
              <ModalClose onClick={close}>&times;</ModalClose>
              <Box pad="30px">
                <Text size="20px">Add Student</Text>
              </Box>
              <Box pad="10px 30px">
                <Box align="center">
                  <ContentToggle>
                    <div className={withoutClass ? 'active' : null}>
                      <Text size="10px">Students Without Class</Text>
                    </div>
                  </ContentToggle>
                </Box>
                {withoutClass ? (
                  <Box pad="20px 0">
                    <Box centered width="30%" pad="0 0 15px 0">
                      <Input
                        placeholder="search by student name or id number"
                        height="35px"
                        width="100%"
                        onKeyUp={(e) => search(e, searchCallback)}
                      />
                    </Box>
                    {isFetching ? (
                      <Box pad="150px 0">
                        <Loader color={Theme.PrimaryColor} section />
                      </Box>
                    ) : (
                      <Fragment>
                        {SchoolStudents && SchoolStudents.length ? (
                          <Fragment>
                            <Grid default="repeat(5, 1fr)">
                              {SchoolStudents &&
                                SchoolStudents.map((student, index) => {
                                  const id = student.id;
                                  return (
                                    <CardSelector
                                      name="select"
                                      value="student"
                                      view="icon"
                                      icon={
                                        <Box align="center">
                                          <img
                                            src={student.photo}
                                            style={{ height: '50px', maxHeight: '50px !important' }}
                                          />
                                        </Box>
                                      }
                                      type="checkbox"
                                      onClick={(e) => {
                                        handleStudentsId(e, id);
                                      }}
                                      label={
                                        <Box align="center">
                                          <Text bold block>
                                            {student.studentName}
                                          </Text>
                                          <Text block>{student.student_id}</Text>
                                        </Box>
                                      }
                                    />
                                  );
                                })}
                            </Grid>
                            <Box pad="20px" margin="20px 0 0 0">
                              <FlexiPagination
                                pageCounts={pageOptions}
                                itemsDisplayed
                                total={totalStudentsWithoutClass}
                                pageSize={pageSize}
                                onChange={(page) => handlePagination(page, searchCallback)}
                                changePageSize={(pageSize) =>
                                  changePageSize(pageSize, searchCallback)
                                }
                                current={currentPage}
                              />
                            </Box>
                          </Fragment>
                        ) : (
                          <EmptyState type="users" title="There are currently no records." />
                        )}
                      </Fragment>
                    )}
                  </Box>
                ) : (
                  <Box pad="20px 0">
                    <Box centered width="30%" pad="0 0 15px 0" display="flex">
                      <Select
                        spaceRight
                        height="35"
                        options={[
                          { label: 'My value', value: 'My value' },
                          { label: 'My value2', value: 'My value2' },
                          { label: 'My value3', value: 'My value3' },
                        ]}
                      />
                      <Input
                        name="fee"
                        placeholder="search by student name or id"
                        spaceRight
                        height="35px"
                      />
                    </Box>
                    <Grid default="1fr 1fr 1fr 1fr 1fr 1fr">
                      <CardSelector
                        name="select"
                        value="parents"
                        view="icon"
                        icon={
                          <Box align="center">
                            <img
                              src={User}
                              style={{ height: '50px', maxHeight: '50px !important' }}
                            />
                          </Box>
                        }
                        type="checkbox"
                        label={
                          <Box align="center">
                            <Text bold block>
                              Nwachukwu Kelechi
                            </Text>
                            <Text block>SD00026354</Text>
                          </Box>
                        }
                      />
                    </Grid>
                  </Box>
                )}
              </Box>
              <ModalFooter>
                <Box pad="15px 30px" align="right">
                  <Button
                    pale
                    iconLeft={<i className="flexibull-left" />}
                    color="rgba(0,0,0,0)"
                    fontColor={Theme.PrimaryGrey}
                    onClick={close}
                  >
                    Cancel
                  </Button>

                  <Button
                    onClick={() => handleSubmit()}
                    progress={buttonLoading}
                    disabled={!membersId.length}
                  >
                    Save
                  </Button>
                </Box>
              </ModalFooter>
            </ModalBody>
          </Modal>
        );
      }}
    />
  );
};

export default TransferModal;
