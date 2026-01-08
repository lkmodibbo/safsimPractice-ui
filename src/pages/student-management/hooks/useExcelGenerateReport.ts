import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { ParentDto, StudentLiteDto } from 'generated';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClassLevelStart } from 'redux/configuration/actions';
import { selectClassLevelsList } from 'redux/configuration/selector';
import { nameOrder } from 'utils/utils';
import { StudentExcelReportLmsType, StudentExcelReportType } from '../student-interfaces';

const generateRandomEmail = (student: StudentLiteDto, schoolName: string): string => {
  const randomNumber = Math.floor(Math.random() * 5);
  const emailTemplateName = nameOrder({ data: student }).split(' ').join('').toLowerCase();
  const email = emailTemplateName + randomNumber + '@' + schoolName + '.com';
  return email.toLowerCase();
};

const generateRandomPhoneNumber = (): string => {
  const areaCode =
    Math.random() < 0.5
      ? Math.floor(Math.random() * 900) + 100
      : Math.floor(Math.random() * 9000) + 1000;
  const localNumber = Math.floor(Math.random() * 9000000) + 1000000;
  const phoneNumber = `0${areaCode}${localNumber}`;
  return phoneNumber;
};

export const useGenerateExcel = ({ schoolInfo }: { schoolInfo: any }) => {
  const dispatch = useDispatch();
  const fetcAllClassLevel = () => dispatch(fetchClassLevelStart());
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolShortName = schoolInfo?.basic_school_information_dto?.short_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;
  const schoolPhone = schoolInfo?.basic_school_information_dto?.support_phone_number;

  const classLevelList = useSelector(selectClassLevelsList);

  useEffect(() => {
    fetcAllClassLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadExcelStudentClassByClass = async ({
    fileName,
    column,
    students,
    parents,
  }: StudentExcelReportType) => {
    const workbook = new ExcelJS.Workbook();

    const getParentDetails = (studentId: string | undefined, parents: ParentDto[] | undefined) => {
      if (parents) {
        const matchedParents = parents?.filter((parent) => {
          const linkedStudentIds = parent?.linked_students?.map((link) => link.student?.id) || [];
          return linkedStudentIds.includes(studentId);
        });

        if (matchedParents.length === 0) {
          return {
            names: 'N/A',
            emails: 'N/A',
            phones: 'N/A',
          };
        }

        const names = matchedParents
          .map((parent) =>
            `${parent.surname || ''} ${parent.first_name || ''} ${parent.other_names || ''}`.trim(),
          )
          .join(', ');

        const emails = matchedParents
          .map((parent) => parent.email)
          .filter(Boolean)
          .join(', ');
        const phones = matchedParents
          .map((parent) => parent.phone)
          .filter(Boolean)
          .join(', ');
        return {
          names,
          emails,
          phones,
        };
      }
    };

    students.forEach((element) => {
      const { class_name, students: studentsInClass } = element;

      if (typeof class_name !== 'string') return;

      const worksheet = workbook.addWorksheet(class_name);

      worksheet.mergeCells('A1:K1');
      worksheet.mergeCells('A2:K2');
      worksheet.mergeCells('A3:K3');

      const mergedCellRow1 = worksheet.getCell('A1');
      const mergedCellRow2 = worksheet.getCell('A2');
      const mergedCellRow3 = worksheet.getCell('A3');

      mergedCellRow1.value = schoolName;
      mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };

      mergedCellRow2.value = schoolAddress + ', Phone: ' + schoolPhone;
      mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };

      mergedCellRow3.value = 'List of ' + element.class_name + ' Student';
      mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };

      worksheet.columns = [
        ...column,
        { header: 'Parent Name(s)', key: 'parent_names', width: 60 },
        { header: 'Parent Email(s)', key: 'parent_emails', width: 60 },
        { header: 'Parent Phone(s)', key: 'parent_phones', width: 60 },
      ];
      worksheet.addRow({
        serial_no: 'S/NO',
        student_id: 'Student ID',
        first_name: 'First Name',
        surname: 'Surname',
        other_names: 'Other Name',
        gender: 'Gender',
        class_level_name: 'Class',
        arm_name: 'Class Arm',
        parent_names: 'Parent Name(s)',
        parent_emails: 'Parent Email(s)',
        parent_phones: 'Parent Phone(s)',
      });

      // Add table data
      studentsInClass
        .map((student, index) => {
          const parentDetails = getParentDetails(student.id, parents);
          return {
            serial_no: ++index,
            ...student,
            parent_names: parentDetails?.names,
            parent_emails: parentDetails?.emails,
            parent_phones: parentDetails?.phones,
          };
        })
        .forEach((data) => {
          worksheet.addRow({ ...data });
        });

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber <= 3) {
          row.height = 25;
        }
        row.eachCell((cell) => {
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
          }
        });
      });
    });

    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  const lmsDownloadStudentExcel = async ({
    fileName,
    column,
    students,
  }: StudentExcelReportLmsType) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('students');

    worksheet.columns = column;

    students
      .sort((a, b) => (b?.class_level_name as string)?.localeCompare(a?.class_level_name as string))
      .map((student) => {
        const classLevel = classLevelList?.find((level) => level?.id === student?.class_level_id);
        return {
          ...student,
          full_name: nameOrder({ data: student }),
          email: generateRandomEmail(student, schoolShortName),
          role: 'student',
          class_level_name: classLevel?.short_name?.toString().toUpperCase(),
          phone: generateRandomPhoneNumber(),
          class_category: classLevel?.short_name?.toString().toUpperCase().split(' ')[0],
          arm_name: student?.arm_name?.toString().toUpperCase(),
        };
      })
      .forEach((data) => {
        worksheet.addRow({ ...data });
      });

    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        if (rowNumber === 1) {
          cell.font = { size: 12 };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
          cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
        } else {
          cell.alignment = { vertical: 'middle' };
          cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
        }
      });
    });

    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  return {
    downloadExcelStudentClassByClass,
    lmsDownloadStudentExcel,
  };
};
