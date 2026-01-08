import ExcelJS from 'exceljs';
import saveAs from 'file-saver';

interface IProps {
  fileName: string;
  column: any[];
  tableData: any[];
}

const useGenerateExcel = () => {
  const downloadExcel = ({ fileName, column, tableData }: IProps) => {
    // create a new workbook and sheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet');

    // add table headers
    worksheet.columns = column;

    // add table data
    tableData.forEach((data) => {
      worksheet.addRow({ ...data });
    });

    // format cells
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.font = { size: 12, bold: true };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
      });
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

export default useGenerateExcel;
