import { StudentDto, StudentLiteDto, StudentRestControllerService } from 'generated';
import { useCallback, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import { StudentReportDto } from '../student-interfaces';

export const useStudentReport = ({ termId, status, sectionId, classLevelId, unassigned }) => {
  const [loadingReport, setLoadingReport] = useState<boolean>(false);
  const [allStudent, setAllStudent] = useState<StudentReportDto[]>([]);
  const [studentList, setStudentList] = useState<StudentLiteDto[]>([]);

  const studentListElementRef = useRef(null);

  const handleDowload = useReactToPrint({
    content: () => studentListElementRef.current || null,
  });

  const getAllStudent = useCallback(
    async (callback?: () => void) => {
      setLoadingReport(true);
      try {
        const student = await apiWrapper(async () =>
          StudentRestControllerService.getAllStudentsUsingGet({
            termId,
            status,
            sectionId,
            classLevelId,
            unassigned,
          }),
        );
        const groupedStudentsByClass = student
          .sort((a, b) => {
            const nameA = a.first_name || '';
            const nameB = b.first_name || '';
            return nameA.localeCompare(nameB);
          })
          .reduce((result: Record<string, StudentDto[]>, student: StudentDto) => {
            const { class_level_id } = student;

            if (!result[class_level_id!]) {
              result[class_level_id!] = [];
            }

            result[class_level_id!].push(student);
            return result;
          }, {});

        const groupValues: StudentReportDto[] = Object.values(groupedStudentsByClass).map(
          (data) => {
            return {
              class_name: data[0]['class_level_name'] as string,
              students: data,
            };
          },
        );
        setStudentList(student);
        setAllStudent(groupValues);
      } catch (error) {
        handleError(error);
      } finally {
        callback?.();
      }
    },
    [termId, status, sectionId, classLevelId, unassigned],
  );

  return {
    loadingReport,
    allStudent,
    studentList,
    studentListElementRef,
    setLoadingReport,
    getAllStudent,
    handleDowload,
  };
};
