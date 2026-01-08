import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { ClassLevelSubjectTeachersResponse } from 'generated';
import { useSelector } from 'react-redux';
import { selectListOfClassInformation } from 'redux/class-information/selectors';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { nameOrder } from 'utils/utils';

type StudentClassByClassProps = {
  fileName: string;
  column: any[];
  classLevelSubjectTeachers?: ClassLevelSubjectTeachersResponse[];
};

export const useGenerateExcel = () => {
  const classLevelsWithArms = useSelector(selectListOfClassInformation);
  const schoolInfo = useSelector(selectSchoolInfo);
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;
  const schoolPhone = schoolInfo?.basic_school_information_dto?.support_phone_number;

  const downloadExcelClasses = ({
    fileName,
    column,
    classLevelSubjectTeachers,
  }: StudentClassByClassProps) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Parents');

    // File Header
    worksheet.mergeCells('A1:H1');
    worksheet.mergeCells('A2:H2');
    worksheet.mergeCells('A3:H3');

    const mergedCellRow1 = worksheet.getCell('A1');
    const mergedCellRow2 = worksheet.getCell('A2');
    const mergedCellRow3 = worksheet.getCell('A3');

    mergedCellRow1.value = schoolName;
    mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };

    mergedCellRow2.value = schoolAddress + ', Phone: ' + schoolPhone;
    mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };

    mergedCellRow3.value = 'List of Parents';
    mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };

    worksheet.columns = column;
    worksheet.addRow({
      serial_no: 'S/NO',
      class_name: 'Class Name',
      class_short_name: 'Class Short Name',
      class_arm: 'Class Arm',
      class_form_teacher: 'Form Teacher',
      class_supervisor: 'Supervisor',
      class_subject_teachers: 'Subject Teachers',
    });

    // File content
    const classTeachers = classLevelSubjectTeachers
      ?.map((subject) => subject.subject_teachers)
      .flat();
    const ClassLevelWidthSubjectTeachers = classLevelsWithArms.length
      ? classLevelsWithArms
          ?.sort((a, b) => {
            const armA = a?.arm?.name?.toLowerCase();
            const armB = b?.arm?.name?.toLowerCase();
            if (armA < armB) return -1;
            if (armA > armB) return 1;
            return 0;
          })
          ?.sort(
            (a, b) =>
              (a?.class_level?.class_order as number) - (b?.class_level?.class_order as number),
          )
          ?.map((item, index) => {
            const classSubjectsTeachers = classTeachers?.filter(
              (teacher) =>
                teacher?.class_information?.class_level?.id === item?.class_level?.id &&
                teacher?.class_information?.arm?.id === item.arm?.id,
            );
            const supervisor = item?.class_level?.supervisor;
            const classTeachersList = classSubjectsTeachers?.map((teacher, i) => {
              const sn = ++i;
              return {
                name:
                  sn + '. ' + teacher?.full_name + ' ' + '(' + teacher?.subject_name + ')' + '\n',
              };
            });
            return {
              serial_no: ++index,
              class_name: item?.class_level?.name,
              class_short_name: item?.class_level?.short_name,
              class_arm: item?.arm?.name,
              class_form_teacher: item?.main_form_teacher?.full_name,
              class_supervisor: supervisor ? nameOrder({ data: supervisor }) : '',
              class_subject_teachers: {
                richText: [{ text: classTeachersList?.map((teacher) => teacher.name).join(' ') }],
              },
            };
          })
      : [];

    ClassLevelWidthSubjectTeachers?.forEach((data) => {
      worksheet.addRow({ ...data });
    });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 3) {
        row.height = 25;
      }
      row.eachCell((cell, cellNumber) => {
        if (rowNumber === 1) {
          cell.value = schoolName;
          cell.font = { size: 24, bold: true };
        }
        if (rowNumber <= 4) {
          cell.font = { size: 12, bold: true };
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        } else {
          cell.alignment = { vertical: 'middle' };
          cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
          if (cellNumber === worksheet.actualColumnCount) {
            cell.alignment = { wrapText: true };
          }
        }
      });
    });

    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  return {
    downloadExcelClasses,
  };
};
