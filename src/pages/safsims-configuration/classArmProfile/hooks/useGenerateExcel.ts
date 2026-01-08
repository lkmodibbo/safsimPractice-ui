import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

type StudentClassMembersProps = {
  fileName: string;
  classShortName: string;
  column: any[];
  studentInClass: any[];
};

export const useGenerateExcel = () => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;
  const schoolPhone = schoolInfo?.basic_school_information_dto?.support_phone_number;

  const downloadExcelClassMembers = async ({
    fileName,
    classShortName,
    column,
    studentInClass,
  }: StudentClassMembersProps) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Parents');

    // File Header
    worksheet.mergeCells('A1:E1');
    worksheet.mergeCells('A2:E2');
    worksheet.mergeCells('A3:E3');

    const mergedCellRow1 = worksheet.getCell('A1');
    const mergedCellRow2 = worksheet.getCell('A2');
    const mergedCellRow3 = worksheet.getCell('A3');

    mergedCellRow1.value = schoolName;
    mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };

    mergedCellRow2.value = schoolAddress + ', Phone: ' + schoolPhone;
    mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };

    mergedCellRow3.value = `${classShortName} Class Members`;
    mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };

    worksheet.columns = column;
    worksheet.addRow({
      serial_no: 'S/NO',
      student_id: 'Student ID',
      first_name: 'First Name',
      surname: 'Surname',
      other_names: 'Other name',
    });

    // File content
    studentInClass
      .map((parent, index) => ({
        ...parent,
        serial_no: ++index,
      }))
      .forEach((data) => {
        worksheet.addRow({ ...data });
      });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 3) {
        row.height = 25;
      }
      row.eachCell((cell, _cellNumber) => {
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

    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  return {
    downloadExcelClassMembers,
  };
};
