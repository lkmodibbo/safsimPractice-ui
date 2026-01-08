import { Box, Button, DropDown, Grid, Loader, Select, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import usePdfDownload from 'general-hooks/usePdfDownload';
import { ClassLevelDto, MonthlyAttendanceBreakdown } from 'generated';
import { useEffect, useState } from 'react';
import useAttendanceAnalysis from '../hooks/useAttendanceAnalysis';
import useExcelGenerateAttendance from '../hooks/useExcelGenerateAttendance';
import { useSchoolAttendanceGet } from '../hooks/useSchoolAttendanceGet';
import { AnalysisProgressDto } from '../interface';
import AttendanceReport from './AttendanceReport';
import BreackdownBarChart from './component/BreackdownBarChart';
import BreackdownPieChart from './component/BreackdownPieChart';
import GeneralAnalysis from './component/GeneralAnalysis';

type MonthlyAttendanceBreakdownDto = {
  attendance_analysis?: any;
  monthly_breakdown?: MonthlyAttendanceBreakdown[];
  class_level?: ClassLevelDto;
  total_student?: number;
};

const AttendanceLabel = [
  {
    attribute: 'total_present',
    color: Theme.PrimaryGreen,
    label: 'Present',
  },
  {
    attribute: 'total_late',
    color: Theme.PrimaryYellow,
    label: 'Late',
  },
  {
    attribute: 'total_absent',
    color: Theme.PrimaryRed,
    label: 'Absent',
  },
  {
    attribute: 'total_not_taken',
    color: Theme.PrimaryGrey,
    label: 'Not taken',
  },
];

const monthsMap = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const AttendanceAnalysis = () => {
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    currentTermDTO,
  } = useGroupTermsBySessions({});

  const { classLevels } = useClassLevelsFetch();

  const { componentRef, downloadPdf } = usePdfDownload();

  const { isLoading, analysis, classLevelAnalysis, classLevel, setClassLevel, setTermId } =
    useAttendanceAnalysis({
      currentTerm: currentTermDTO,
    });

  const { attendance, loading: attendanceLoading } = useSchoolAttendanceGet({
    termId: selectedTerm?.value?.term_id,
    startDate: selectedTerm?.value?.start_date,
    endDate: selectedTerm?.value?.end_date,
    classLevelId: classLevel?.value?.id,
  });

  const [attendanceAnalysis, setAttendanceAnalysis] = useState<AnalysisProgressDto[]>([]);
  const [classLevelBreakdown, setClassLevelBreakdown] = useState<any>([]);

  useEffect(() => {
    const generalAnalysis = classLevel ? classLevelAnalysis : analysis;
    const totalStudent = [
      generalAnalysis?.attendance_analysis?.total_absent,
      generalAnalysis?.attendance_analysis?.total_late,
      generalAnalysis?.attendance_analysis?.total_not_taken,
      generalAnalysis?.attendance_analysis?.total_present,
    ].reduce((total: number, val: number) => total + val);

    const attAnalysis = AttendanceLabel.map((item) => {
      const aTotal = Number(generalAnalysis?.attendance_analysis?.[item.attribute]);
      const percent = totalStudent ? (aTotal / totalStudent) * 100 : 0;
      return {
        ...item,
        percent: parseFloat(percent.toFixed(2)),
      };
    });

    const breackdown: MonthlyAttendanceBreakdownDto[] = classLevel
      ? classLevelAnalysis?.arm_breakdowns?.map((classBreckdown) => {
          const monthly_attendance_breakdowns = classBreckdown.monthly_attendance_breakdowns?.sort(
            (a, b) => {
              const monthA = a.month?.toLowerCase().toString() || '';
              const monthB = b.month?.toLowerCase().toString() || '';
              return monthsMap[monthA] - monthsMap[monthB];
            },
          );
          return {
            attendance_analysis: classBreckdown.attendance_analysis,
            monthly_breakdown: monthly_attendance_breakdowns || undefined,
            class_level: classBreckdown.arm || undefined,
            total_student: Number(classBreckdown.number_of_students?.toString()) || 0,
          };
        }) || []
      : analysis?.class_level_breakdowns?.map((classBreckdown) => {
          const monthly_attendance_breakdowns = classBreckdown.monthly_attendance_breakdowns?.sort(
            (a, b) => {
              const monthA = a.month?.toLowerCase().toString() || '';
              const monthB = b.month?.toLowerCase().toString() || '';
              return monthsMap[monthA] - monthsMap[monthB];
            },
          );
          return {
            attendance_analysis: classBreckdown.attendance_analysis,
            monthly_breakdown: monthly_attendance_breakdowns || undefined,
            class_level: classBreckdown.class_level || undefined,
            total_student: Number(classBreckdown.number_of_students?.toString()) || 0,
          };
        }) || [];

    const classLevelBreackdown = breackdown
      ?.sort(
        (a, b) => (a.class_level?.class_order as number) - (b.class_level?.class_order as number),
      )
      ?.map((item: MonthlyAttendanceBreakdownDto) => {
        const convertedObject: any = [];
        const months: any = [];

        item.monthly_breakdown?.forEach((value) => {
          const { month, attendance_analysis } = value;
          months.push(month);
          convertedObject.push(attendance_analysis);
        });
        return {
          attendance_analysis: item.attendance_analysis,
          class_level: item.class_level,
          months: months,
          analysis_breackdown: convertedObject,
          total_student: item.total_student,
        };
      });

    setAttendanceAnalysis(attAnalysis);
    setClassLevelBreakdown(classLevelBreackdown);
  }, [analysis, classLevel, classLevelAnalysis]);

  const { generateAttendanceExcel } = useExcelGenerateAttendance();

  const handlePdfDownload = () => {
    downloadPdf();
  };

  const handleExcelDownload = () => {
    generateAttendanceExcel(attendance, selectedTerm?.value);
  };

  return (
    <Box pad="10px 0">
      <Box style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Grid
          default="minmax(auto, 150px) minmax(auto, 150px) minmax(auto, 150px) auto max-content"
          sm="1fr"
          alignItems="center"
        >
          <Box>
            <Select
              label="Session"
              spaceTop
              value={sessionValue}
              spaceRight
              options={Object.keys(groupedTermsBySessions).map((item) => ({
                label: item,
                value: groupedTermsBySessions[item],
              }))}
              onChange={(e) => {
                setSessionValue(e);
                setSelectedTerm(null);
                setSelectTermOptions(e.value);
              }}
              style={{ width: '100%' }}
            />
          </Box>
          <Box>
            <Select
              label="Term"
              spaceTop
              value={selectedTerm}
              options={selectTermOptions.map((item) => ({
                label: `${item.school_term_definition?.term_definition?.description}`,
                value: item,
              }))}
              onChange={(e) => {
                setTermId(e.value.term_id);
                setSelectedTerm(e);
              }}
              style={{ width: '100%' }}
            />
          </Box>
          <Box>
            <Select
              isClearable
              label="Class Level"
              spaceTop
              value={classLevel || ''}
              options={classLevels.map((item) => ({
                label: `${item.short_name}`,
                value: item,
              }))}
              onChange={(e) => {
                setClassLevel(e);
              }}
              style={{ width: '100%' }}
            />
          </Box>
          <Box />
          <Box pad="20px 20px 0 0">
            <DropDown
              label={
                <Button
                  color={Theme.PrimaryFontColor}
                  iconRight={<i className="flexibull-angle-down" />}
                  progress={attendanceLoading}
                  disabled={attendanceLoading}
                >
                  Download Attendance
                </Button>
              }
              menuAlign="bottom right"
            >
              <li onClick={handlePdfDownload} style={{ cursor: 'pointer' }} key="text">
                <span className="saf-document-text" /> PDF
              </li>
              <li style={{ cursor: 'pointer' }} onClick={() => handleExcelDownload()} key="text">
                <span className="saf-document" /> Excel sheet
              </li>
            </DropDown>
          </Box>
        </Grid>
        {classLevel ? (
          <Box>
            <Tag onClose={() => setClassLevel(undefined)} round spaceRight>
              {classLevel?.value?.short_name}
            </Tag>
          </Box>
        ) : null}
      </Box>
      {isLoading ? (
        <Box pad="100px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <GeneralAnalysis analysis={attendanceAnalysis} />
          {classLevelBreakdown?.map((item, index) => {
            const attAnalysis = item.analysis_breackdown;
            const present = parseInt(item?.attendance_analysis?.total_present.toString() || '0');
            const late = parseInt(item?.attendance_analysis?.total_late.toString() || '0');
            const absent = parseInt(item?.attendance_analysis?.total_absent.toString() || '0');
            const not_taken = parseInt(
              item?.attendance_analysis?.total_not_taken.toString() || '0',
            );
            const tStudent = parseInt(item?.total_student.toString() || '0');
            const totalAttendance = present + late + absent + not_taken;
            const pieData = {
              total: totalAttendance,
              present: present,
              late: late,
              absent: absent,
              not_taken: not_taken,
            };
            return (
              <Box
                key={index}
                margin="30px 0"
                style={{
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderRadius: Theme.SecondaryRadius,
                }}
              >
                <Box
                  width="100%"
                  pad="20px 20px"
                  style={{
                    borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <Box style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <Text bold uppercase size="14px">
                      {classLevel ? classLevel.value?.short_name : item.class_level?.short_name}
                    </Text>
                    <Text>{item.class_level?.name}</Text>
                  </Box>
                  <Box>
                    <Text>Total Student: </Text>
                    <Text bold>{tStudent}</Text>
                  </Box>
                </Box>
                <Box pad="20px 10px">
                  <Grid
                    default="minmax(auto, 70%) auto minmax(auto, 30%)"
                    sm="1fr"
                    gap="30px"
                    alignItems="center"
                  >
                    <BreackdownBarChart xData={item?.months} yData={attAnalysis} />
                    <BreackdownPieChart data={pieData} />
                  </Grid>
                </Box>
              </Box>
            );
          })}
        </>
      )}
      <div ref={componentRef}>
        <AttendanceReport attendance={attendance} term={selectedTerm?.value} />
      </div>
    </Box>
  );
};

export default AttendanceAnalysis;
