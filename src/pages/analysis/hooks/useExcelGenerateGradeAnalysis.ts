import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

const useExcelGenerateGradeAnalysis = () => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;

  const generateGradeAnalysisExcel = useCallback(
    async (gradeAnalysisData, term) => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Grade Analysis');

      worksheet.mergeCells('A1:H1');
      worksheet.mergeCells('A2:H2');
      worksheet.mergeCells('A3:H3');
      worksheet.mergeCells('A4:H4');

      const mergedCellRow1 = worksheet.getCell('A1');
      const mergedCellRow2 = worksheet.getCell('A2');
      const mergedCellRow3 = worksheet.getCell('A3');
      const mergedCellRow4 = worksheet.getCell('A4');

      mergedCellRow1.value = schoolName?.toUpperCase();
      mergedCellRow1.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow1.font = { name: 'Times New Roman', bold: true, color: { argb: '0000FF' } };

      mergedCellRow2.value = schoolAddress;
      mergedCellRow2.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow2.font = { name: 'Times New Roman', bold: true };

      mergedCellRow3.value = 'GRADE ANALYSIS REPORT';
      mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow3.font = { name: 'Times New Roman', bold: true };

      mergedCellRow4.value = `Session: ${term?.session?.name}, Term: ${term?.school_term_definition?.name}`;
      mergedCellRow4.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow4.font = { name: 'Times New Roman', bold: true };

      worksheet.addRow([]);

      // Process each class level
      gradeAnalysisData?.forEach((data) => {
        const { class_level, class_arm_subject_grades: breakdown, armsGradeAnalysis } = data;

        // Process each arm within the class level
        breakdown?.forEach((arm) => {
          arm?.term_subject_grade_analysis
            ?.filter((term) => term?.subject_grade_analysis?.length)
            ?.forEach((term) => {
              const classRow = worksheet.addRow([`Class: ${class_level?.name} ${arm.arm.name}`]);
              classRow.eachCell((cell) => (cell.font = { name: 'Times New Roman', bold: true }));

              const gradeHeaders: any = [];

              term?.subject_grade_analysis?.forEach((subject) => {
                const grades = Object.keys(subject.grade_distribution || {});
                grades.forEach((grade) => {
                  if (!gradeHeaders.includes(grade)) gradeHeaders.push(grade);
                });
              });
              gradeHeaders.sort();

              worksheet
                .addRow(['S/No', 'Subjects', ...gradeHeaders, 'Total Students'])
                .eachCell((cell) => {
                  cell.font = { bold: true, name: 'Times New Roman' };
                  cell.alignment = { horizontal: 'center' };
                });

              arm?.term_subject_grade_analysis?.forEach((term) => {
                term?.subject_grade_analysis?.forEach((subject, index) => {
                  const gradeDistribution = subject.grade_distribution || {};
                  const gradeCounts = gradeHeaders.map((grade) => gradeDistribution[grade] || 0);
                  worksheet
                    .addRow([
                      index + 1,
                      subject.subject,
                      ...gradeCounts,
                      subject.total_students || 0,
                    ])
                    .eachCell({ includeEmpty: true }, (cell) => {
                      const column = worksheet.getColumn(cell.col);
                      if (column.number > 2) {
                        cell.alignment = { horizontal: 'center' };
                      }
                    });
                });
              });

              const armSummary = armsGradeAnalysis?.find(
                (summary) => summary.arm.name === arm.arm.name,
              );
              if (
                armSummary &&
                armSummary.term_grade_analysis?.[0]?.grade_distribution &&
                Object.keys(armSummary.term_grade_analysis[0].grade_distribution).length > 0
              ) {
                const { term_grade_analysis } = armSummary;
                const gradeColumns = ['', 'Overall'];
                const sortedGrades = Object.entries(
                  term_grade_analysis[0].grade_distribution || {},
                ).sort(([gradeA], [gradeB]) => gradeA.localeCompare(gradeB));
                sortedGrades.forEach(([grade, amount]) => {
                  gradeColumns.push(`${grade}: ${amount}`);
                });
                const row = worksheet.addRow(gradeColumns);

                // Make the first cell ("Overall") bold
                row.getCell(1).font = { bold: true, name: 'Times New Roman' };

                // Style the rest of the cells
                row.eachCell((cell, colNumber) => {
                  cell.font = {
                    name: 'Times New Roman',
                    bold: colNumber === 2, // Only the "Overall" cell is bold
                  };
                  cell.alignment = { horizontal: 'center' };
                });
              }

              worksheet.addRow([]);
            });
        });

        worksheet.addRow([]);
      });

      worksheet.columns.forEach((column, index) => {
        column.width = 25;
      });

      // Download file
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], { type: 'application/octet-stream' }),
        'Grade_Analysis_Report.xlsx',
      );
    },

    [schoolName, schoolAddress],
  );

  return { generateGradeAnalysisExcel };
};

export default useExcelGenerateGradeAnalysis;
