import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { nameOrder } from 'utils/utils';

const useExcelGenerateTranscript = ({ student, transcript, filteredAndSortedGroupData }) => {
  const schoolInfo = useSelector(selectSchoolInfo);

  async function addLogoToWorkbook(workbook, logoUrl) {
    try {
      const response = await fetch(logoUrl, { cache: 'no-store' });

      if (!response.ok) {
        return;
      }

      const logoBlob = await response.blob();

      const logoArrayBuffer = await logoBlob.arrayBuffer();

      const imageId = workbook.addImage({
        buffer: logoArrayBuffer,
        extension: 'png',
      });

      const worksheet = workbook.getWorksheet(1);
      worksheet.addImage(imageId, {
        tl: { col: 0, row: 0 },
        ext: { width: 100, height: 100 },
      });
    } catch (error) {
      return;
    }
  }

  const columnIndexToLetter = (index: number) => {
    let letter = '';
    while (index >= 0) {
      letter = String.fromCharCode(65 + (index % 26)) + letter;
      index = Math.floor(index / 26) - 1;
    }
    return letter;
  };

  const downloadExcelTranscript = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('STUDENT TRANSCRIPT');

    let nextMergeCellIndex = 2;
    const mergeCellLetters = ['C'];

    const currentRow = 11;

    const subjectDataMap = {};

    filteredAndSortedGroupData?.forEach((item, index) => {
      let colWidth = 0;
      item?.terms?.forEach((elem, i) => {
        const gradeLetter = columnIndexToLetter(nextMergeCellIndex + i * 2);
        const scoreLetter = columnIndexToLetter(nextMergeCellIndex + i * 2 + 1);

        worksheet.mergeCells(`${gradeLetter}9:${scoreLetter}9`);

        const termCell = worksheet.getCell(`${gradeLetter}9`);
        termCell.value = `${elem?.term?.term_type} TERM`;
        termCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        termCell.font = { size: 10, bold: true, name: 'Times New Roman' };

        const gradeCell = worksheet.getCell(`${gradeLetter}10`);
        gradeCell.value = 'GRADE';
        gradeCell.alignment = { vertical: 'middle', horizontal: 'center' };
        gradeCell.font = { size: 10, bold: true, name: 'Times New Roman' };

        const scoreCell = worksheet.getCell(`${scoreLetter}10`);
        scoreCell.value = 'SCORE';
        scoreCell.alignment = { vertical: 'middle', horizontal: 'center' };
        scoreCell.font = { size: 10, bold: true, name: 'Times New Roman' };

        worksheet.getColumn(gradeLetter).width = 15;
        worksheet.getColumn(scoreLetter).width = 15;

        colWidth += 2;

        elem?.subjectsOffered.forEach((subject, subIndex) => {
          if (!subjectDataMap[subject.id]) {
            subjectDataMap[subject.id] = { name: subject.subject_name, results: {} }; // Initialize subject entry
          }

          const subjectResults = elem?.studentResult.find((result) =>
            result.subject_results.some((subResult) => subResult.subject_id === subject.id),
          );

          if (subjectResults) {
            const subjectResult = subjectResults.subject_results.find(
              (subResult) => subResult.subject_id === subject.id,
            );

            subjectDataMap[subject.id].results[elem.term.term_type] = {
              grade: subjectResult.result.grade,
              score: subjectResult.result.score,
            };
          } else {
            // If no results, add '-' for that term
            subjectDataMap[subject.id].results[elem.term.term_type] = {
              grade: '-',
              score: '-',
            };
          }
        });

        // Write subject data to the worksheet
        let currentRowData = currentRow;
        Object.values(subjectDataMap).forEach((subject: any) => {
          worksheet.getCell(`A${currentRowData}`).value = currentRowData - 10;
          worksheet.getCell(`B${currentRowData}`).value = subject.name;
          worksheet.getCell(`A${currentRowData}`).alignment = {
            vertical: 'middle',
            horizontal: 'center',
          };
          worksheet.getCell(`A${currentRowData}`).font = {
            size: 10,
            name: 'Times New Roman',
          };
          worksheet.getCell(`B${currentRowData}`).alignment = {
            vertical: 'middle',
            horizontal: 'left',
          };

          let totalScore = 0;
          let scoreCount = 0;

          item.terms.forEach((term, termIndex) => {
            const termType = term.term.term_type;
            const results = subject.results[termType];

            const gradeCol = columnIndexToLetter(nextMergeCellIndex + termIndex * 2);
            const scoreCol = columnIndexToLetter(nextMergeCellIndex + termIndex * 2 + 1);

            worksheet.getCell(`${gradeCol}${currentRowData}`).alignment = {
              vertical: 'middle',
              horizontal: 'center',
            };
            worksheet.getCell(`${scoreCol}${currentRowData}`).alignment = {
              vertical: 'middle',
              horizontal: 'center',
            };

            worksheet.getCell(`${gradeCol}${currentRowData}`).value = results?.grade || '-';
            worksheet.getCell(`${scoreCol}${currentRowData}`).value = results?.score || '-';

            worksheet.getCell(`${gradeCol}${currentRowData}`).font = {
              size: 10,
              name: 'Times New Roman',
            };
            worksheet.getCell(`${scoreCol}${currentRowData}`).font = {
              size: 10,
              name: 'Times New Roman',
            };

            if (results?.score && results.score !== '-') {
              totalScore += parseFloat(results.score);
              scoreCount++;
            }
          });

          currentRowData++;
        });
      });

      nextMergeCellIndex += colWidth;

      const endMergeCell = columnIndexToLetter(nextMergeCellIndex - 1);
      worksheet.mergeCells(`${mergeCellLetters[index]}8:${endMergeCell}8`);

      const cellLetter = columnIndexToLetter(nextMergeCellIndex);
      mergeCellLetters.push(cellLetter);

      const mergedCell = worksheet.getCell(`${mergeCellLetters[index]}8`);

      mergedCell.value = `${item?.session} - ${item?.class_level?.short_name}`;
      mergedCell.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCell.font = { size: 10, bold: true, name: 'Times New Roman' };
    });

    worksheet.getCell('A10').value = 'S/No';
    worksheet.getCell('B10').value = 'SUBJECTS';

    worksheet.getCell('A10').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('B10').alignment = { vertical: 'middle', horizontal: 'center' };

    worksheet.getCell('A10').font = { size: 10, bold: true, name: 'Times New Roman' };
    worksheet.getCell('B10').font = { size: 10, bold: true, name: 'Times New Roman' };

    const lastColumn = columnIndexToLetter(nextMergeCellIndex - 1);

    worksheet.mergeCells(`C1:${lastColumn}1`);
    worksheet.mergeCells(`C2:${lastColumn}2`);
    worksheet.mergeCells(`C3:${lastColumn}3`);
    worksheet.mergeCells(`C4:${lastColumn}4`);
    worksheet.mergeCells(`C5:${lastColumn}5`);
    worksheet.mergeCells(`C6:${lastColumn}6`);

    worksheet.getColumn(2).width = 30;

    const logoUrl = schoolInfo?.basic_school_information_dto.logo;
    const title = 'Student Transcript';
    const schoolName = schoolInfo?.basic_school_information_dto.school_name;
    const address = schoolInfo?.basic_school_information_dto.address;
    const studentInfo = `${nameOrder({ data: student })} (${student?.student_id}) - TRANSCRIPT`;
    const fromClassLevel = filteredAndSortedGroupData?.[0]?.class_level?.short_name;
    const toClassLevel =
      filteredAndSortedGroupData?.[filteredAndSortedGroupData?.length - 1]?.class_level?.short_name;

    // Add header information on the right side of the logo
    worksheet.getCell('C1').value = title;
    worksheet.getCell('C2').value = schoolName;
    worksheet.getCell('C3').value = `Address: ${address}`;
    worksheet.getCell('C5').value = studentInfo;
    worksheet.getCell('C6').value = `${fromClassLevel} - ${toClassLevel}`;

    worksheet.getCell('C2').font = { size: 10, bold: true, name: 'Times New Roman' };
    worksheet.getCell('C3').font = { size: 10, bold: true, name: 'Times New Roman' };
    worksheet.getCell('C5').font = {
      size: 10,
      bold: true,
      name: 'Times New Roman',
      color: { argb: 'FF00008B' },
    };
    worksheet.getCell('C6').font = {
      size: 10,
      bold: true,
      name: 'Times New Roman',
      color: { argb: 'FF00008B' },
    };

    worksheet.addRow([]);

    addLogoToWorkbook(workbook, logoUrl)
      .then(() => {
        workbook.xlsx.writeBuffer().then((buffer) => {
          saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `transcript.xlsx`);
        });
      })
      .catch(console.error);
  };

  return { downloadExcelTranscript };
};

export default useExcelGenerateTranscript;
