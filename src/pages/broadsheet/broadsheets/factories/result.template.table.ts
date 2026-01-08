import { TemplateData } from 'generated';

const getAssessmentNumber = (str) => {
  const match = str.match(/\d+$/);
  return match ? parseInt(match[0]) : 1;
};

const resultTemplateTableData = ({
  templateData,
  tableStructure,
  currentTable,
}: {
  templateData: TemplateData;
  tableStructure: {
    headers: any;
    secondHeaders?: any;
    tableData: any;
  };
  currentTable: string;
}) => {
  const headers: any[] = templateData?.tags?.resultHeaders ?? [];
  const secondHeader: any[] = templateData?.tags?.secondHeaders ?? [];

  const hasBreakdown = currentTable?.includes('breakdown');

  let tableHeaders: any[] = [];
  let tableHeaderBreakdown: any[] = [];
  let resultTableData: any[] = [];

  if (currentTable) {
    const resultTableHeaders: any[] = tableStructure?.headers;
    const resultTableBreakdown: any[] = tableStructure?.secondHeaders ?? [];
    const tableData: any[] = tableStructure?.tableData;

    tableHeaders = headers?.reduce((newHeaders: any[], header) => {
      const resultHeader = resultTableHeaders?.find((item) => item?.key === header?.key);
      if (resultHeader) {
        newHeaders.push({ ...header, key: resultHeader?.key, name: resultHeader?.name });
      } else {
        // To remove assessment[number]  that are not included in the tableStructure?.headers from group_assessment_definition.assessment_definitions
        if (!header?.key?.includes('assessment')) {
          newHeaders.push(header);
        }
      }
      return newHeaders;
    }, []);

    tableHeaderBreakdown = hasBreakdown
      ? secondHeader?.reduce((newHeaders: any[], header) => {
          if (currentTable === 'cumulative_report_breakdown') {
            if (header?.key?.includes('assessment')) {
              const assessmentNo = getAssessmentNumber(header?.key);
              newHeaders.push({
                ...header,
                key: resultTableBreakdown[assessmentNo - 1]?.key,
                name: resultTableBreakdown[assessmentNo - 1]?.name,
              });
            } else {
              newHeaders.push(header);
            }
          } else {
            const resultHeader = resultTableBreakdown?.find((item) => item?.key === header?.key);
            if (resultHeader) {
              newHeaders.push({ ...header, key: resultHeader?.key, name: resultHeader?.name });
            } else {
              newHeaders.push(header);
            }
          }
          return newHeaders;
        }, [])
      : [];

    const mergeHeaders = hasBreakdown
      ? headers?.reduce((acc: any[], header, index) => {
          const hasBreakdown = header.hasOwnProperty('breakdown');
          if (hasBreakdown) {
            if (header?.breakdown === true) {
              const breakdownHeaders = secondHeader?.filter((item) => item.parent_index === index);
              breakdownHeaders?.forEach((breakdown, index) => {
                if (currentTable === 'cumulative_report_breakdown') {
                  const assessmentNo = getAssessmentNumber(header?.key);
                  acc.push({ key: `assessment${assessmentNo + index}`, name: breakdown?.name });
                } else {
                  acc.push({ key: breakdown?.key, name: breakdown?.name });
                }
              });
            } else {
              acc.push({ key: header?.key, name: header?.name });
            }
          } else {
            acc.push({ key: header?.key, name: header?.name });
          }
          return acc;
        }, [])
      : tableHeaders;
    const resultKeys = mergeHeaders?.map((item) => item?.key);

    resultTableData = tableData?.reduce<any[]>((assessments: any[], assessment) => {
      const result = resultKeys?.map((key) => {
        return { [key]: assessment[key] };
      });

      assessments.push(result);

      return assessments;
    }, []);
  }

  return {
    tableHeaders,
    tableHeaderBreakdown,
    resultTableData,
  };
};

export default resultTemplateTableData;
