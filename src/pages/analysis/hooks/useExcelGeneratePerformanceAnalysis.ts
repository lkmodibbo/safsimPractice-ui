import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

const useExcelGeneratePerformanceAnalysis = () => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;
  const schoolAddress = schoolInfo?.basic_school_information_dto?.address;

  const generatePerformanceAnalysisExcel = useCallback(
    async (performanceAnalysisData, term) => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Performance Analysis');

      // Set up the main header block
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

      mergedCellRow3.value = 'PERFORMANCE ANALYSIS REPORT';
      mergedCellRow3.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow3.font = { name: 'Times New Roman', bold: true };

      mergedCellRow4.value = `Session: ${term?.session?.name}, Term: ${term?.school_term_definition?.name}`;
      mergedCellRow4.alignment = { vertical: 'middle', horizontal: 'center' };
      mergedCellRow4.font = { name: 'Times New Roman', bold: true };

      worksheet.addRow([]);

      const processedClassLevels = new Set();

      const termPerformanceMap = new Map();

      performanceAnalysisData?.forEach((entry) => {
        if (entry.term_performances && entry.class_level?.id) {
          termPerformanceMap.set(entry.class_level.id, entry.term_performances);
        }
      });

      performanceAnalysisData?.forEach((data) => {
        const { class_level, subject_performance_analysis } = data || {};
        if (!subject_performance_analysis) return;

        const term_performances = termPerformanceMap.get(class_level?.id);

        // Add a general class level header only once per unique class level
        if (class_level && !processedClassLevels.has(class_level.id)) {
          worksheet.addRow([`CLASS LEVEL: ${class_level.name}`]).eachCell((cell) => {
            cell.font = { name: 'Times New Roman', bold: true, size: 14 };
            cell.alignment = { vertical: 'middle', horizontal: 'left' };
          });
          worksheet.addRow([]);
          processedClassLevels.add(class_level.id);
        }

        // Iterate through subject_performance_analysis to ensure it comes first for each arm
        subject_performance_analysis?.forEach((subjectPerformance) => {
          const { arm, performance_analysis } = subjectPerformance;

          // --- Add Subject Performance Analysis for the current arm ---
          worksheet
            .addRow([`Subject Performance Analysis for Class Arm: ${arm?.name}`])
            .eachCell((cell) => {
              cell.font = {
                name: 'Times New Roman',
                bold: true,
                size: 12,
                color: { argb: '008000' },
              };
              cell.alignment = { vertical: 'middle', horizontal: 'left' };
            });
          worksheet.addRow([]); // Blank row for spacing

          worksheet
            .addRow(['Subject', 'Class Average', 'Highest Score', 'Lowest Score'])
            .eachCell((cell) => {
              cell.font = { bold: true, name: 'Times New Roman' };
              cell.alignment = { horizontal: 'center' };
            });

          if (Array.isArray(performance_analysis)) {
            performance_analysis.forEach((pa) => {
              const { subject, class_average, highest_score, lowest_score } = pa;

              worksheet
                .addRow([
                  subject,
                  Number(class_average).toFixed(2),
                  Number(highest_score).toFixed(2),
                  Number(lowest_score).toFixed(2),
                ])
                .eachCell((cell) => {
                  cell.font = { name: 'Times New Roman' };
                  cell.alignment = { horizontal: 'center' };
                });
            });
          }

          const currentTermPerformance = term_performances?.find((tp) => tp?.arm?.id === arm?.id);

          if (currentTermPerformance) {
            const { class_average, highest_average, lowest_average, total_students_in_class } =
              currentTermPerformance;

            // Header row
            const headerRow = worksheet.addRow([
              'Overall',
              'Class Average',
              'Highest Average',
              'Lowest Average',
              'Total Students',
            ]);

            headerRow.eachCell((cell, colNumber) => {
              cell.font = {
                name: 'Times New Roman',
                bold: colNumber === 1, // Only bold the "Overall" label
              };
              cell.alignment = { horizontal: 'center' };
            });

            // Data row
            const dataRow = worksheet.addRow([
              'Overall',
              Number(class_average).toFixed(2),
              Number(highest_average).toFixed(2),
              Number(lowest_average).toFixed(2),
              total_students_in_class,
            ]);

            dataRow.eachCell((cell, colNumber) => {
              cell.font = {
                name: 'Times New Roman',
                bold: colNumber === 1, // Only bold "Overall" in the data row
              };
              cell.alignment = { horizontal: 'center' };
            });

            worksheet.addRow([]); // Blank row after term performances
          }
        });

        worksheet.addRow([]); // Extra blank row after all arms for a class level
      });

      // Set column widths for better display
      worksheet.columns.forEach((column) => {
        column.width = 25;
      });

      // Download the generated Excel file
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], { type: 'application/octet-stream' }),
        'Performance_Analysis_Report.xlsx',
      );
    },

    [schoolName, schoolAddress],
  );

  return { generatePerformanceAnalysisExcel };
};

export default useExcelGeneratePerformanceAnalysis;
