import ExcelJS from 'exceljs';
import moment from 'moment';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { nameOrder } from 'utils/utils';

const useExcelGenerateAttendance = () => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;

  const generateAttendanceExcel = useCallback(
    async (attendance, term) => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Attendance Report');

      worksheet.mergeCells('A1:H1');
      worksheet.mergeCells('A2:H2');
      worksheet.mergeCells('A3:H3');

      const mergedCellRow1 = worksheet.getCell('A1');
      const mergedCellRow2 = worksheet.getCell('A2');
      const mergedCellRow3 = worksheet.getCell('A3');

      mergedCellRow1.value = schoolName;
      mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow1.font = { bold: true };

      mergedCellRow2.value = schoolAddress;
      mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };

      mergedCellRow3.value = 'ATTENDANCE REPORT';
      mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };

      const getAttendanceStatus = (morning, afternoon) => {
        if (morning && !afternoon) return morning[0];
        if (afternoon && !morning) return afternoon[0];
        return morning && afternoon ? `${morning[0]}${afternoon[0]}` : '-';
      };

      const allDates: string[] = [];

      attendance.forEach((data) => {
        const { class_level, class_level_attendance_breakdown: breakdown } = data;

        // Collect all unique dates
        breakdown?.arm_attendance_breakdown?.forEach((elem) => {
          elem?.student_attendance?.forEach((student) => {
            student?.attendance?.forEach(({ date }) => {
              if (!allDates.includes(date)) {
                allDates.push(date);
              }
            });
          });
        });
      });

      allDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

      worksheet.addRow([]);

      // Process each class level
      attendance.forEach((data) => {
        const { class_level, class_level_attendance_breakdown: breakdown } = data;

        // Process each arm within the class level
        breakdown?.arm_attendance_breakdown?.forEach((arm) => {
          const ClassArmInfoRow = worksheet.addRow([
            `Class: ${class_level?.name} ${arm.arm.name}`,
            `Term: ${term?.school_term_definition?.name}`,
            `Session: ${term?.session?.name}`,
          ]);
          ClassArmInfoRow.eachCell((cell) => {
            cell.font = { bold: true };
          });
          worksheet.addRow([]);

          const HeaderRow = worksheet.addRow([
            'Student Name',
            'Total Present',
            'Total Absent',
            'Attendance %',
            ...allDates.map((date) => moment(date).format('DD/MM/YY')),
          ]);
          HeaderRow.eachCell((cell) => {
            cell.font = { bold: true };
          });

          // Process each student in the arm
          arm?.student_attendance
            ?.sort?.((a, b) =>
              nameOrder({ data: a.student }).localeCompare(nameOrder({ data: b.student })),
            )
            ?.forEach((student) => {
              let totalPresent = 0;
              let totalAbsent = 0;
              const dateStatus = {};

              allDates.forEach((date) => {
                const attendanceForDate = student.attendance.find((att) => att.date === date);
                const morningStatus = attendanceForDate?.morning_status;
                const afternoonStatus = attendanceForDate?.afternoon_status;

                dateStatus[date] = getAttendanceStatus(morningStatus, afternoonStatus);
                if (status === 'P') totalPresent++;
                else if (status === 'A') totalAbsent++;

                if (morningStatus === 'PRESENT') totalPresent++;
                if (afternoonStatus === 'PRESENT') totalPresent++;
                if (morningStatus === 'ABSENT') totalAbsent++;
                if (afternoonStatus === 'ABSENT') totalAbsent++;
              });

              const attendancePercentage = ((totalPresent / allDates.length) * 100).toFixed(2);

              // Add student data row
              worksheet.addRow([
                `${nameOrder({ data: student.student })}`,
                student?.total_present,
                student?.total_absent,
                `${(student?.percentage).toFixed(2)}%`,
                ...allDates.map((date) => dateStatus[date] || '-'),
              ]);
            });

          worksheet.addRow([]);
        });
        worksheet.addRow([]);
      });

      worksheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { horizontal: 'center' };
      });

      worksheet.columns.forEach((column, index) => {
        if (index === 0) {
          column.width = 30;
        } else if (index >= 1 && index <= 3) {
          column.width = 20;
        } else {
          column.width = 10;
        }
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet',
      });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'Attendance_Report.xlsx';
      link.click();
    },
    [schoolName, schoolAddress],
  );

  return { generateAttendanceExcel };
};

export default useExcelGenerateAttendance;
