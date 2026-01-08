import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

interface IProps {
  fileName: string;
  column: any[];
  tableData: any[];
  classLevel?: string;
  armName?: string;
  termSession?: string;
  numberOfStudents?: number;
  classAverage?: string | number;
  highestAverage?: string | number;
  lowestAverage?: string | number;
  broadsheetTitle?: string; // NEW: Broadsheet title for the document
}

// Helper to convert column index to Excel letter (0-based)
function columnIndexToLetter(index: number) {
  let letter = '';
  while (index >= 0) {
    letter = String.fromCharCode(65 + (index % 26)) + letter;
    index = Math.floor(index / 26) - 1;
  }
  return letter;
}

const useBroadsheetExcelGenerator = () => {
  const schoolInfo = useSelector(selectSchoolInfo);

  // Helper to add logo to workbook (PNG only)
  async function addLogoToWorkbook(workbook, logoUrl) {
    try {
      if (!logoUrl) return;
      const response = await fetch(logoUrl, { cache: 'no-store' });
      if (!response.ok) return;
      const logoBlob = await response.blob();
      const logoArrayBuffer = await logoBlob.arrayBuffer();
      const imageId = workbook.addImage({
        buffer: logoArrayBuffer,
        extension: 'png',
      });
      const worksheet = workbook.getWorksheet(1);
      worksheet.addImage(imageId, {
        tl: { col: 0, row: 0 },
        ext: { width: 80, height: 80 },
      });
    } catch (error) {
      // ignore logo errors
    }
  }

  const downloadExcel = async ({
    fileName,
    column,
    tableData,
    classLevel,
    armName,
    termSession,
    numberOfStudents,
    classAverage,
    highestAverage,
    lowestAverage,
    broadsheetTitle, // NEW
  }: IProps) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet');

    // Set columns before adding any rows
    worksheet.columns = column;

    // --- HEADER (match PrintHeader + PDF info) ---
    // Clip header width to column J (10th column, index 9)
    const headerEndColIndex = 9; // J is the 10th column, index 9
    const headerEndColLetter = columnIndexToLetter(headerEndColIndex);

    worksheet.mergeCells(`A1:${headerEndColLetter}1`); // School name
    worksheet.mergeCells(`A2:${headerEndColLetter}2`); // Motto
    worksheet.mergeCells(`A3:${headerEndColLetter}3`); // Address
    worksheet.mergeCells(`A4:${headerEndColLetter}4`); // Broadsheet Title (NEW)
    worksheet.mergeCells(`A5:${headerEndColLetter}5`); // Blank row (for spacing)
    worksheet.mergeCells(`A6:${headerEndColLetter}6`); // Info row: Class Level, Arm, etc.
    worksheet.mergeCells(`B7:${headerEndColLetter}7`); // Date/time row (B7 to J)

    // School logo (left), name (center), date (right)
    const logoUrl = schoolInfo?.basic_school_information_dto?.logo;
    const schoolName = schoolInfo?.basic_school_information_dto?.school_name || '';
    const motto = schoolInfo?.basic_school_information_dto?.motto || '';
    const address = schoolInfo?.basic_school_information_dto?.address || '';
    const dateStr = new Date().toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    worksheet.getCell('A1').value = schoolName;
    worksheet.getCell('A1').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A1').font = { size: 16, bold: true };
    worksheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A1').border = {};

    worksheet.getCell('A2').value = motto ? `Motto: ${motto}` : '';
    worksheet.getCell('A2').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A2').font = { size: 12 };
    worksheet.getCell('A2').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A2').border = {};

    worksheet.getCell('A3').value = address ? `Address: ${address}` : '';
    worksheet.getCell('A3').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A3').font = { size: 12 };
    worksheet.getCell('A3').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A3').border = {};

    // NEW: Broadsheet Title row (Row 4)
    worksheet.getCell('A4').value = broadsheetTitle || '';
    worksheet.getCell('A4').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A4').font = { size: 14, bold: true };
    worksheet.getCell('A4').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A4').border = {};

    worksheet.getCell('A5').value = '';
    worksheet.getCell('A5').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A5').font = { size: 12 };
    worksheet.getCell('A5').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A5').border = {};

    // Info row: Class Level, Arm, Term/Session, Number of Students
    let infoRow = `Class Level: ${classLevel || ''}`;
    if (armName) infoRow += `   Arm: ${armName}`;
    if (termSession) infoRow += `   Term/Session: ${termSession}`;
    if (numberOfStudents !== undefined) infoRow += `   No. of students: ${numberOfStudents}`;
    worksheet.getCell('A6').value = infoRow;
    worksheet.getCell('A6').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A6').font = { size: 12, bold: true };
    worksheet.getCell('A6').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A6').border = {};

    // Date/time in row 7, cell B (A7 blank)
    worksheet.getCell('A7').value = '';
    worksheet.getCell('A7').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A7').font = { size: 12 };
    worksheet.getCell('A7').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('A7').border = {};
    worksheet.getCell('B7').value = `Date: ${dateStr}`;
    worksheet.getCell('B7').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('B7').font = { size: 12 };
    worksheet.getCell('B7').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFFFFF' },
    };
    worksheet.getCell('B7').border = {};

    for (let row = 1; row <= 8; row++) {
      for (let col = 10; col <= 16; col++) {
        worksheet.getCell(`${columnIndexToLetter(col)}${row}`).value = '';
        worksheet.getCell(`${columnIndexToLetter(col)}${row}`).border = {};
      }
    }

    // Add logo image (if available)
    await addLogoToWorkbook(workbook, logoUrl);

    // --- END HEADER ---

    // Add a blank row after header
    worksheet.addRow([]);

    // Add table header row (column names)
    const headerRowValues = column.map((col) =>
      typeof col === 'string' ? col : col.header || col.title || col.key || '',
    );
    const headerRow = worksheet.addRow(headerRowValues);
    headerRow.eachCell((cell) => {
      cell.font = { size: 12, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
    });

    // Add table data rows
    tableData.forEach((data) => {
      const row = worksheet.addRow({ ...data });

      row.eachCell((cell) => {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });
    });

    // format cells (header rows and data rows)
    worksheet.eachRow((row, rowNumber) => {
      // Style only the broadsheet header rows (1-8) with no borders and white fill
      if (rowNumber <= 8) {
        row.eachCell((cell) => {
          cell.font = {
            size: rowNumber === 1 ? 16 : rowNumber === 4 ? 14 : 12,
            bold: rowNumber === 1 || rowNumber === 4 || rowNumber === 6 || rowNumber === 7,
          };
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFFFFF' },
          };
          cell.border = {};
        });
      }
    });

    // save workbook
    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  return {
    downloadExcel,
  };
};

export default useBroadsheetExcelGenerator;
