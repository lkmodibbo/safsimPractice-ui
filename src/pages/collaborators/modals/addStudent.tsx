import {
  Avatar,
  Box,
  Button,
  Checkbox,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  SideSheet,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { AssignStudentToSubCollaboratorRequest, SubCollaboratorDto } from 'generated';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { useSubCollaborator } from '../hooks/useCollaborator';
import useAllCollaboratorStudentsGet from '../hooks/useCollaboratorStudents';

type AddStudentPropsI = {
  open: boolean;
  close: () => any;
  subCollaborator: SubCollaboratorDto;
  callback: () => any;
};

const AddStudent = ({ open, close, subCollaborator, callback }: AddStudentPropsI) => {
  const currentTerm = useSelector(selectCurrentTermDTO);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectedClassLevel, setSelectedClassLevel] = useState<SelectOptionType | null>(null);
  const [originalCopy, setOriginalCopy] = useState('');

  const allowMultipleSubCollaborator =
    subCollaborator?.collaborator?.allow_student_in_multiple_sub_collaborator;

  const {
    loadingStudents,
    students,
    searchText,
    setSearchText,
    page,
    setPage,
    limit,
    setLimit,
    setOffset,
    offset,
    totalElements,
  } = useAllCollaboratorStudentsGet({
    termId: currentTerm?.term_id,
    classLevelId: selectedClassLevel?.value,
  });

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();

  const { assignSubCollaboratorPut, loadingSave } = useSubCollaborator();

  useEffect(() => {
    if (open === true) {
      const newList: string[] = [];
      subCollaborator?.students?.forEach((item) => {
        if (item?.id) {
          newList.push(item?.id);
        }
      });
      setOriginalCopy(JSON.stringify(newList));
      setSelectedStudents(newList);
    }
  }, [open, subCollaborator?.students]);

  const handleToggleStudent = (id) => {
    const newList = [...selectedStudents];
    const index = newList?.findIndex((item) => item === id);

    if (index > -1) {
      newList.splice(index, 1);
    } else {
      newList.push(id);
    }
    setSelectedStudents(newList);
  };

  const checkAllStudent = () => {
    const newList: string[] = [...selectedStudents];
    students?.forEach((item) => {
      const { student_lite_dto, sub_collaborators } = item;
      const activeSubCollaborator = sub_collaborators?.find(
        (item) => item?.collaborator?.id === subCollaborator?.collaborator?.id,
      );

      const studentId = student_lite_dto?.id ?? '';
      if (!activeSubCollaborator?.id && !newList?.includes(studentId)) {
        newList.push(studentId);
      }
    });
    setSelectedStudents(newList);
  };

  const onSubmit = async () => {
    const payload = {
      student_ids: selectedStudents,
      sub_collaborator_id: subCollaborator?.id,
      term_id: currentTerm?.term_id,
    } as AssignStudentToSubCollaboratorRequest;

    const { success } = await assignSubCollaboratorPut(payload);
    if (success) {
      callback();
    }
  };

  return (
    <SideSheet width="70vw" open={open} onClose={close}>
      <Box pad="30px">
        <Text block size={Theme.H5} style={{ fontWeight: '600' }}>
          {' '}
          Add Student{' '}
        </Text>
        <Spacer space={10} />
        <Box pad="10px 0 " align="right">
          <Button
            pale
            spaceRight
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
            onClick={() => close()}
          >
            {' '}
            Cancel{' '}
          </Button>
          <Button
            progress={loadingSave}
            disabled={loadingSave || JSON.stringify(selectedStudents) === originalCopy}
            onClick={() => onSubmit()}
          >
            {' '}
            Save Changes{' '}
          </Button>
        </Box>
        <Box margin="15px 0">
          <Grid default="max-content max-content auto max-content" alignItems="center">
            <Input
              placeholder="Search student"
              width="300px"
              value={searchText}
              onChange={(e) => setSearchText(e?.target?.value)}
            />
            <Select
              isClearable={true}
              placeholder="Select class level"
              options={classLevels
                ?.sort((a, b) => (a?.class_order || 0) - (b?.class_order || 0))
                .map((item) => ({
                  label: item?.name,
                  value: item?.id,
                  extra: item,
                }))}
              value={selectedClassLevel}
              onChange={(value) => setSelectedClassLevel(value)}
            />
            <div />
            <Text>
              {' '}
              <b>{selectedStudents?.length}</b> student selected{' '}
            </Text>
          </Grid>

          <Box margin="10px 0" style={{ overflowY: 'scroll', maxHeight: '65vh' }}>
            {loadingStudents ? (
              <Box display="flex" pad="20px" width="100%">
                <Loader style={{ margin: 'auto' }} />
              </Box>
            ) : (
              <Table naked hasShadow striped cellPad="5px 8px">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '8%' }}>
                        {' '}
                        <Checkbox size="18px" onClick={() => checkAllStudent()} />
                      </th>
                      <th>Student</th>
                      <th>Class</th>
                      <th> Assign House </th>
                    </tr>
                  </thead>
                  <tbody>
                    {students &&
                      students?.map((item, index) => {
                        const { student_lite_dto: elem, sub_collaborators } = item;

                        const activeSubCollaborator = sub_collaborators?.find(
                          (item) => item?.collaborator?.id === subCollaborator?.collaborator?.id,
                        );
                        const sameSubCollaborator = sub_collaborators?.find(
                          (sc) => sc?.id === subCollaborator?.id,
                        );

                        const studentName = nameOrder({ data: elem });

                        const disabledSelect =
                          activeSubCollaborator?.id &&
                          !sameSubCollaborator?.id &&
                          !allowMultipleSubCollaborator;

                        return (
                          <tr
                            style={{
                              backgroundColor: `${disabledSelect ? '#fafafa' : 'transparent'}`,
                            }}
                            key={index}
                          >
                            <td>
                              <Checkbox
                                size="18px"
                                checked={elem?.id ? selectedStudents?.includes(elem?.id) : false}
                                disabled={disabledSelect ? true : false}
                                onClick={() => handleToggleStudent(elem?.id)}
                              />
                            </td>
                            <td>
                              <Box display="flex" style={{ alignItems: 'center' }}>
                                <Avatar
                                  round
                                  size="30px"
                                  src={elem?.profile_pic}
                                  name={studentName}
                                />
                                <Box margin="0 0 0 10px">
                                  <Text block style={{ fontWeight: '500' }}>
                                    {studentName}
                                  </Text>
                                  <Text color={Theme.PrimaryGrey}> {elem?.student_id} </Text>
                                </Box>
                              </Box>
                            </td>
                            <td>
                              {elem?.class_level_name} {elem?.arm_name}
                            </td>
                            <td>
                              <b>
                                {allowMultipleSubCollaborator
                                  ? sameSubCollaborator?.title
                                  : activeSubCollaborator?.title}
                              </b>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </Table>
            )}
          </Box>
          <Box>
            <FlexiPagination
              pageCounts={limit}
              // itemsDisplayed
              total={totalElements}
              pageSize={limit}
              onChange={(value) => setOffset(value - 1)}
              // changePageSize={(value) => setLimit(value)}
              current={page}
            />
          </Box>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default AddStudent;
