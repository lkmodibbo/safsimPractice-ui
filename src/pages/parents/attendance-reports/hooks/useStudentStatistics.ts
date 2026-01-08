import {
  AttendanceConfigDto,
  AttendanceConfigRestControllerService,
  AttendanceRestControllerService,
  StudentClassAttendanceResponse,
} from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IGeneralStatistics {
  date: Date;
  title: string;
  status: string;
}

interface StudentAttendanceStatisticsDto extends StudentClassAttendanceResponse {
  status: string[];
}

export const useStudentStatistics = ({
  studentId,
  startDate,
  endDate,
  classLevelId,
  armId,
}: {
  studentId: string;
  startDate: string;
  endDate: string;
  classLevelId: string;
  armId: string;
}) => {
  const [loading, setLoading] = useState(false);
  const [attendanceConfig, setAttendanceConfig] = useState<AttendanceConfigDto | undefined>(
    undefined,
  );
  const [studentClassAttendance, setStudentClassAttendance] = useState<
    StudentClassAttendanceResponse[]
  >([]);
  const [studentAttendanceStatistics, setStudentAttendanceStatistics] = useState<
    StudentAttendanceStatisticsDto[]
  >([]);
  const termId = useSelector(selectCurrentTerm);

  const getStudentClassAttendance = useCallback(async () => {
    setLoading(true);

    const fetchAttendanceConfig = (): Promise<AttendanceConfigDto> => {
      return new Promise<AttendanceConfigDto>(async (resolve, reject) => {
        try {
          const payload = { classLevelId, termId };
          const attendanceConfigResponse = await apiWrapper(() =>
            AttendanceConfigRestControllerService.getAttendanceConfigForClassLevelUsingGet(payload),
          );
          resolve(attendanceConfigResponse);
        } catch (error) {
          reject(error);
        }
      });
    };

    const fetchStudentClassAttendance = (): Promise<StudentClassAttendanceResponse[]> => {
      return new Promise<StudentClassAttendanceResponse[]>(async (resolve, reject) => {
        try {
          const payload = { studentId, classLevelId, armId, termId, startDate, endDate };
          const studentClassAttendanceResponse = await apiWrapper(() =>
            AttendanceRestControllerService.getStudentClassLevelAttendanceUsingGet(payload),
          );
          resolve(studentClassAttendanceResponse);
        } catch (error) {
          reject(error);
        }
      });
    };

    try {
      const attendanceConfig = await fetchAttendanceConfig();
      const studentClassAttendance = await fetchStudentClassAttendance();
      setAttendanceConfig(attendanceConfig);
      setStudentClassAttendance(studentClassAttendance);
      setLoading(false);
    } catch (error) {
      // Reset states to defaults as suggested
      setAttendanceConfig(undefined);
      setStudentClassAttendance([]);
      setLoading(false);
      handleError(error);
    }
  }, [armId, classLevelId, endDate, startDate, studentId, termId]);

  useEffect(() => {
    if (studentId && classLevelId && armId && termId && startDate && endDate) {
      getStudentClassAttendance();
    }
  }, [getStudentClassAttendance, studentId, classLevelId, armId, termId, startDate, endDate]);

  useEffect(() => {
    const attendanceStatistics: StudentAttendanceStatisticsDto[] = studentClassAttendance.map(
      (attendance, _i) => {
        const attendanceStatus: string[] = [];
        const configType = attendanceConfig?.type;
        const isLate = attendance?.late === true;
        const isMorning = configType === 'MORNING' || configType === 'BOTH';
        const isAfternoon = configType === 'AFTERNOON' || configType === 'BOTH';

        if (isMorning) {
          if (isLate && attendance?.morning_status === 'PRESENT') {
            attendanceStatus.push('LATE');
          } else attendanceStatus.push(attendance?.morning_status as string);
        }

        if (isAfternoon) {
          if (isLate && attendance?.afternoon_status === 'PRESENT') {
            attendanceStatus.push('LATE');
          } else attendanceStatus.push(attendance?.afternoon_status as string);
        }

        const status = attendanceStatus.reduce((prevList: string[], current: string) => {
          if (!prevList.includes(current)) {
            prevList.push(current);
          }
          return prevList;
        }, []);

        return { ...attendance, status, date: moment(attendance.date_recorded).toDate() };
      },
    );

    setStudentAttendanceStatistics(attendanceStatistics);
  }, [attendanceConfig, attendanceConfig?.type, studentClassAttendance]);

  return {
    statLoading: loading,
    studentAttendanceStatistics,
  };
};
