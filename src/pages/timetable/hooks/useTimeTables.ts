import { Notify } from '@flexisaf/flexibull2';
import {
  SubjectDto,
  SubjectRestControllerService,
  TimeTablePeriodDto,
  TimeTableRestControllerService,
} from 'generated';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useTimeTables = () => {
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<TimeTablePeriodDto[] | undefined>([]);
  const [adminSubjectList, setAdminSubjectList] = useState<SubjectDto[] | undefined>([]);
  const currentTerm = useSelector(selectCurrentTerm);
  const user = useSelector(selectCurrentUser);

  const fetchTimeTables = async (selectClass) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TimeTableRestControllerService.getTimeTableForSubjectTeacherUsingGet({
          staffId: user?.id,
          termId: selectClass?.currentTerm ? selectClass?.currentTerm : currentTerm,
          armId: selectClass?.armId,
          classLevelId: selectClass?.classLevelId,
        }),
      );

      setData(data?.time_table_periods);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setData([]);
    }
  };

  const fetchClassSubjects = async (selectClass) => {
    try {
      const data = await apiWrapper(() =>
        SubjectRestControllerService.getClassSubjectsUsingGet({
          armId: selectClass?.armId,
          classLevelId: selectClass?.classLevelId,
          termId: selectClass?.currentTerm,
        }),
      );

      setAdminSubjectList(data);
    } catch (error) {}
  };

  const fetchTimeTablesAdmin = async (selectClass) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TimeTableRestControllerService.getTimeTableForFormTeacherUsingGet({
          armId: selectClass?.armId,
          classLevelId: selectClass?.classLevelId,
          termId: selectClass?.currentTerm ? selectClass?.currentTerm : currentTerm,
          subjectId: selectClass?.subjectId,
        }),
      );

      setData(data?.time_table_periods);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setData([]);
    }
  };

  const fetchTimeTablesStudent = async ({ studentId }) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        TimeTableRestControllerService.getTimeTableForStudentUsingGet({
          studentId,
          termId: currentTerm,
        }),
      );

      setData(data?.time_table_periods);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const createTimeTable = async (createTimeTableRequest, callback) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        TimeTableRestControllerService.createTimeTableUsingPost({
          createTimeTableRequest,
        }),
      );

      setButtonLoading(false);
      Notify('Timetable created successfully.', { position: 'top-right' });
      callback();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editTimeTable = async (request, callback) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        TimeTableRestControllerService.updateTimeTableUsingPut({
          request,
        }),
      );

      setButtonLoading(false);
      Notify('Timetable updated successfully.', { position: 'top-right' });
      callback();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  return {
    createTimeTable,
    editTimeTable,
    fetchTimeTables,
    fetchTimeTablesAdmin,
    fetchClassSubjects,
    fetchTimeTablesStudent,
    adminSubjectList,
    buttonLoading,
    timetables: data,
    loading,
  };
};

export default useTimeTables;
