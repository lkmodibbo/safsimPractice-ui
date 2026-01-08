import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { ParentDto } from 'generated';
import { nameOrder } from 'utils/utils';

type StudentClassByClassProps = {
  fileName: string;
  column: any[];
  parents: ParentDto[];
};

export const useGenerateExcel = ({ schoolInfo }: { schoolInfo: any }) => {
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;
  const schoolPhone = schoolInfo?.basic_school_information_dto?.support_phone_number;

  const downloadExcelParent = async ({ fileName, column, parents }: StudentClassByClassProps) => {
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
      first_name: 'First Name',
      surname: 'Surname',
      other_names: 'Other name',
      email: 'Email',
      gender: 'Gender',
      occupation: 'Occupation',
      phone: 'Phone',
      linked_students: 'Linked students',
    });

    // File content
    parents
      .map((parent, index) => ({
        ...parent,
        serial_no: ++index,
        linked_students: {
          richText: parent.linked_students?.map((student, index) => {
            const sn = ++index;
            const fullName = nameOrder({ data: student.student });
            return { text: sn + '. ' + fullName + ' (' + student.relationship_type + ')' + '\n' };
          }),
        },
      }))
      .forEach((data) => {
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
    downloadExcelParent,
  };
};
