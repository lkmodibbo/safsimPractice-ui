import { StudentDto } from 'generated';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';

const useStudent = () => {
  const currentUser: any = useSelector(selectCurrentUser);
  const students = useMemo(() => {
    if (!currentUser?.linked_students) {
      return [];
    }
    return (
      currentUser?.linked_students.map((item) => ({
        name: nameOrder({ data: item.student }),
        id: item.student?.id,
        student_id: item.student?.student_id,
        photo: item.student?.profile_pic,
        firstName: item.student?.first_name,
        class_level_name: item.student?.class_level_name,
        arm_name: item.student?.arm_name,
        arm_id: item.student?.arm_id,
        class_level_id: item.student?.class_level_id,
        early_years: item?.student?.early_years,
      })) ?? []
    );
  }, [currentUser?.linked_students]);

  const initialStudent = useMemo(() => {
    return students.length > 0 ? students[0] : undefined;
  }, [students]);

  const [student, setStudent] = useState<StudentDto>(initialStudent);

  useEffect(() => {
    if (!student && students.length > 0) {
      setStudent(students[0]);
    }
  }, [student, students]);

  return [student, setStudent, students];
};

export default useStudent;
