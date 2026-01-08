import { Theme } from 'config/theme';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { AssessmentConfigurationDto } from 'generated';
import { useSelector } from 'react-redux';
import { selectClassInfo, selectSchoolInfo } from 'redux/configuration/selector';

type StudentClassByClassProps = {
  fileName: string;
};

type ScoreSheetProps = {
  breakdownObj: AssessmentConfigurationDto;
  students: any[];
  selectedSubject: any;
  school_id: string;
};

export const useEmptyScoreSheet = ({
  breakdownObj,
  students,
  selectedSubject,
  school_id,
}: ScoreSheetProps) => {
  const classInfo = useSelector(selectClassInfo);
  const schoolInfo = useSelector(selectSchoolInfo);
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;
  const schoolPhone = schoolInfo?.basic_school_information_dto?.support_phone_number;

  const columnIndexToLetter = (index: number) => {
    let letter = '';
    while (index >= 0) {
      letter = String.fromCharCode(65 + (index % 26)) + letter;
      index = Math.floor(index / 26) - 1;
    }
    return letter;
  };

  const sortByOrder = (a, b) => {
    if (a.order > b.order) {
      return 1;
    }
    if (a.order < b.order) {
      return -1;
    }
    return 0;
  };

  function richText() {
    return {
      richText: [
        {
          text: `${this.assessment_name} `,
          font: {
            size: 12,
            bold: true,
          },
        },
        {
          text: `${this.percentage}`,
          font: {
            size: 10,
            bold: false,
            color: { argb: Theme.PrimaryGrey },
          },
        },
      ],
    };
  }

  const downloadEmptyScoreSheet = async ({ fileName }: StudentClassByClassProps) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('SCORES');

    const sortedAssessmentBreakDown = breakdownObj?.assessments_and_breakdowns?.sort((a, b) => {
      if ((a?.assessment?.assessment_order || 0) > (b?.assessment?.assessment_order || 0)) {
        return 1;
      }
      if ((a?.assessment?.assessment_order || 0) < (b?.assessment?.assessment_order || 0)) {
        return -1;
      }
      return 0;
    });

    let nextMergeCellIndex = 2;
    const mergeCellLetters = ['C'];

    const hasAssessmentBreakdown = !!sortedAssessmentBreakDown?.find(
      (item) => (item?.breakdowns?.length || 0) > 0,
    );

    const hasSubAssessmentBreakdown = !!sortedAssessmentBreakDown?.some((item) =>
      item?.breakdowns?.some(
        (breakdown) => (breakdown?.sub_assessment_breakdown_dtos?.length || 0) > 0,
      ),
    );

    const headerEndRow = hasSubAssessmentBreakdown ? 7 : hasAssessmentBreakdown ? 6 : 5;

    sortedAssessmentBreakDown?.forEach((item) => {
      const categoryStartColIndex = nextMergeCellIndex;

      item?.breakdowns?.forEach((elem) => {
        const assessmentStartColIndex = nextMergeCellIndex;

        const subAssessments = elem?.sub_assessment_breakdown_dtos?.length
          ? elem.sub_assessment_breakdown_dtos
          : [null];

        subAssessments?.forEach((subElem) => {
          const colLetter = columnIndexToLetter(nextMergeCellIndex);

          if (subElem) {
            const subCell = worksheet.getCell(`${colLetter}7`);
            subCell.value = richText.call({
              assessment_name: subElem.name,
              percentage: `(${subElem.max_score}%)`,
            });
            subCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            subCell.font = { size: 10 };
          }

          const contentName = subElem?.name || elem.assessment_breakdown_name;
          worksheet.getColumn(colLetter).width = (contentName?.length || 10) + 6;

          nextMergeCellIndex++;
        });

        const assessmentEndColIndex = nextMergeCellIndex - 1;

        if (assessmentStartColIndex !== assessmentEndColIndex) {
          const startLetter = columnIndexToLetter(assessmentStartColIndex);
          const endLetter = columnIndexToLetter(assessmentEndColIndex);
          worksheet.mergeCells(`${startLetter}6:${endLetter}6`);
        }

        const breakdownLetter = columnIndexToLetter(assessmentStartColIndex);
        const breakdownCell = worksheet.getCell(`${breakdownLetter}6`);

        breakdownCell.value = richText.call({
          assessment_name: elem.assessment_breakdown_name,
          percentage: `(${elem.percentage}%)`,
        });
        breakdownCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        breakdownCell.font = { size: 12, bold: true };
      });

      const categoryEndColIndex = nextMergeCellIndex - 1;
      const catStartLetter = columnIndexToLetter(categoryStartColIndex);
      const catEndLetter = columnIndexToLetter(categoryEndColIndex);

      if (categoryStartColIndex !== categoryEndColIndex) {
        worksheet.mergeCells(`${catStartLetter}5:${catEndLetter}5`);
      }

      const categoryCell = worksheet.getCell(`${catStartLetter}5`);
      const assessment_name = `${item?.assessment?.assessment_name} `;
      const percentage = `/${item?.assessment?.percentage}`;

      if (categoryStartColIndex === categoryEndColIndex) {
        worksheet.getColumn(catStartLetter).width = assessment_name.length + percentage.length + 10;
      }

      categoryCell.value = richText.call({ assessment_name, percentage });
      categoryCell.alignment = { vertical: 'middle', horizontal: 'center' };
      categoryCell.font = { size: 12, bold: true };
    });

    const studentTitle = worksheet.getCell('A5');
    studentTitle.value = 'Students';
    studentTitle.alignment = { vertical: 'middle', horizontal: 'center' };
    studentTitle.font = { size: 12, bold: true };

    const studentStartRow = headerEndRow + 1;

    worksheet.getCell('A5').value = 'Students';
    worksheet.getCell('A6').value = 'Reg. No';
    worksheet.getCell('B6').value = 'Name';

    worksheet.getCell('A6').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('B6').alignment = { vertical: 'middle', horizontal: 'center' };

    worksheet.getCell('A6').font = { size: 12, bold: true };
    worksheet.getCell('B6').font = { size: 12, bold: true };

    students?.sort(sortByOrder)?.forEach((item, index) => {
      const rowIndex = studentStartRow + index;
      const studentCodeCell = worksheet.getCell(`A${rowIndex}`);
      const studentNameCell = worksheet.getCell(`B${rowIndex}`);

      studentCodeCell.value = item?.code;
      studentNameCell.value = item?.name;

      worksheet.getColumn('A').width = item?.code?.length + 5;
      worksheet.getColumn('B').width = item?.name?.length + 5;
    });

    worksheet.eachRow((row, rowNumber) => {
      if (
        (hasAssessmentBreakdown && rowNumber === 6) ||
        (hasSubAssessmentBreakdown && rowNumber === 7)
      ) {
        row.height = 40;
      } else if (rowNumber === 4) {
        row.height = 30;
      } else {
        row.height = 20;
      }

      for (let colNumber = 1; colNumber <= nextMergeCellIndex; colNumber++) {
        const cell = row.getCell(colNumber);
        if (rowNumber > 7) {
          cell.alignment = { vertical: 'middle' };
        }
        cell.border = {
          top: { style: 'thin' },
          bottom: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' },
        };
      }
    });

    const lastColumn = columnIndexToLetter(nextMergeCellIndex - 1);

    worksheet.mergeCells(`A1:${lastColumn}1`);
    worksheet.mergeCells(`A2:${lastColumn}2`);
    worksheet.mergeCells(`A3:${lastColumn}3`);
    worksheet.mergeCells(`A4:${lastColumn}4`);

    const mergedCellRow1 = worksheet.getCell('A1');
    const mergedCellRow2 = worksheet.getCell('A2');
    const mergedCellRow3 = worksheet.getCell('A3');
    const mergedCellRow4 = worksheet.getCell('A4');

    mergedCellRow1.value = `${schoolName} (${school_id})`;
    mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };
    mergedCellRow1.font = { size: 14, bold: true };

    mergedCellRow2.value = schoolAddress + ', Phone: ' + schoolPhone;
    mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };
    mergedCellRow2.font = { size: 14, bold: true };

    mergedCellRow3.value =
      classInfo?.class_level?.name + ' (' + classInfo?.class_level?.short_name + ')';
    mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };
    mergedCellRow3.font = { size: 12, bold: true };

    mergedCellRow4.value = `${selectedSubject?.subject_name} Score Sheet`;
    mergedCellRow4.alignment = { vertical: 'middle', horizontal: 'center' };
    mergedCellRow4.font = { size: 12, bold: true, color: { argb: Theme.PrimaryBlue } };

    worksheet.getRow(4).height = 30;

    workbook.xlsx.writeBuffer().then(function (buffer) {
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
    });
  };

  return {
    downloadEmptyScoreSheet,
  };
};
