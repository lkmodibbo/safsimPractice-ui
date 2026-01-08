import {
  Avatar,
  Box,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Button } from '@flexisaf/flexibull2/build/button';
import { Theme } from 'config/theme';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setStudentSubjectProfileStart } from 'redux/subjects/actions';
import { selectIsLoading } from 'redux/subjects/selectors';
import { stringToHslColor } from 'utils/utils';
import { IClassInfo, ISubject } from '../interface';
import { IStudentData } from '../students';

interface IProps {
  open: boolean;
  close: () => void;
  studentData: IStudentData;
  subjectList: ISubject[];
  classInfo: IClassInfo;
  callback?: () => void;
}

const AssignSubject = ({
  open,
  close,
  studentData,
  subjectList,
  classInfo,
  callback = () => {},
}: IProps) => {
  const currentSubjects = useMemo(
    () => studentData?.subjects?.map((item) => item.id),
    [studentData],
  );

  const dispatch = useDispatch();
  const loading = useSelector(selectIsLoading);

  const [selected, setSelected] = useState(currentSubjects?.length);
  const [subjects, setSubjects] = useState(currentSubjects);

  useEffect(() => {
    setSubjects(currentSubjects);
    setSelected(currentSubjects?.length);
  }, [studentData, currentSubjects]);

  const handleSubjectSelect = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      setSelected((selected) => ++selected);
      setSubjects((prev) => [...prev, id]);
    } else {
      const removeId = subjects.filter((item) => {
        return item !== id;
      });
      setSubjects(removeId);
      setSelected((selected) => --selected);
    }
  };

  const submitData = () => {
    const data = {
      arm_id: classInfo?.arm?.id,
      term_id: classInfo?.term?.term_id,
      class_level_id: classInfo?.class_level?.id,
      student_subjects_requests: [
        {
          student_id: studentData?.id,
          subject_ids: subjects,
        },
      ],
    };

    const payload = { data, callback };
    dispatch(setStudentSubjectProfileStart(payload));
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="550px">
        <ModalClose onClick={close} style={{ color: '#fff', top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box
          pad="32px"
          background={Theme.PrimaryColor}
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box>
              <Avatar src={studentData?.profile_pic} name="" size="70px" round />
            </Box>
            <Box margin="0 0 0 20px">
              <Text block bold color="#fff" size="24px">
                {' '}
                {studentData?.name}{' '}
              </Text>
              <Text color="#fff"> {studentData?.student_id} </Text>
            </Box>
          </Box>
        </Box>
        <Box>
          <Box pad="20px 32px">
            <Text block size="16px">
              {' '}
              Subjects{' '}
            </Text>
            <Text style={{ lineHeight: '20px' }}>
              {' '}
              <Text color={Theme.PrimaryGrey}>{selected}</Text>
              <Text>/{subjectList?.length}</Text>
            </Text>
          </Box>
          <Table striped style={{ borderRadius: 0, border: 'none' }} cellPad="8px 20px">
            <table>
              <tbody>
                {subjectList?.map((elem, index) => {
                  const tag = elem.tags ? elem.tags?.split(',') : [];
                  const name = elem.subject_name;
                  const short_name = elem.short_name;
                  const id = elem.id;
                  return (
                    <tr>
                      <td>
                        <Checkbox
                          color={Theme.PrimaryGreen}
                          size="16px"
                          checked={subjects?.find((item) => item === id)}
                          onClick={(e) => handleSubjectSelect(e, id)}
                        />
                      </td>
                      <td>
                        <Text block bold size="13px">
                          {' '}
                          {name}
                        </Text>
                        <Text size="11px" color={Theme.PrimaryGrey}>
                          {short_name}
                        </Text>
                      </td>
                      <td>
                        {tag.length > 0
                          ? tag.map((item, index) => {
                              return (
                                <Tag
                                  solid
                                  small
                                  color={stringToHslColor('statistics', 80, 90)}
                                  fontColor={stringToHslColor('statistics', 50, 30)}
                                  spaceRight
                                  style={{ marginBottom: '10px' }}
                                >
                                  <Text bold uppercase size="9px" style={{ opacity: 0.8 }}>
                                    {item}
                                  </Text>
                                </Tag>
                              );
                            })
                          : '--/--'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Table>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={close}
              color={Theme.PrimaryGrey}
              fontColo={Theme.PrimaryGrey}
              height={37}
              spaceRight
            >
              <Text>Cancel</Text>
            </Button>
            <Button height={37} progress={loading} onClick={submitData}>
              <Text>Save & Apply</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssignSubject;
