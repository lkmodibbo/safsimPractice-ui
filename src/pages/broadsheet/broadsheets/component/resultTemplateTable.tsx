import { TemplateData } from 'generated';
import React from 'react';
import resultTemplateTableData from '../factories/result.template.table';

type BasicElementStyle = {
  width?: string | number;
  height?: string | number;
  color?: string;
  backgroundColor?: string;
  border?: string;
  borderColor?: string;
};

type BasicTableProps = {
  name?: string;
  key?: string;
  breakdown?: boolean;
  optional?: boolean;
  span: number;
};

type HeadersProps = BasicElementStyle & BasicTableProps;

type IProps = {
  reportTemplate: any;
  tableStructure: any;
  currentTable: string;
  gradeColors: Record<string, string>;
};

function isKeyOfBasicElementStyle(key: string): key is keyof BasicElementStyle {
  const basicElementStyleKeys: Array<keyof BasicElementStyle> = [
    'width',
    'height',
    'color',
    'backgroundColor',
    'border',
    'borderColor',
  ];
  return basicElementStyleKeys.includes(key as keyof BasicElementStyle);
}

function headerStyle(header: HeadersProps) {
  return Object.keys(header)
    .filter((item) => isKeyOfBasicElementStyle(item))
    .reduce((style, item) => {
      style[item] = header[item];
      return style;
    }, {});
}

const ResultTemplateTable: React.FC<IProps> = ({
  reportTemplate,
  tableStructure,
  currentTable,
  gradeColors,
}) => {
  const resultTableStyle = reportTemplate?.id
    ? reportTemplate?.template_data?.tags?.resultTableStyle
    : {};

  const { tableHeaders, tableHeaderBreakdown, resultTableData } = resultTemplateTableData({
    templateData: reportTemplate?.template_data as TemplateData,
    tableStructure: tableStructure,
    currentTable: currentTable,
  });

  return (
    <>
      <thead>
        <tr>
          {tableHeaders?.map((header) => {
            const thStyles = headerStyle(header);
            const fontWeight = header?.headerfontWeight ? header?.headerfontWeight : 'normal';
            const backgroundColor =
              resultTableStyle?.totalBackgroudColor && header?.key === 'final_average'
                ? resultTableStyle?.totalBackgroudColor
                : header?.backgroundColor;
            const borderColor = resultTableStyle?.borderColor;
            return (
              <th
                style={{
                  ...thStyles,
                  backgroundColor: `${backgroundColor}`,
                  fontWeight: `${fontWeight}`,
                  borderColor: `${borderColor}`,
                  padding: '5px 5px',
                }}
                colSpan={header?.span ? header?.span : 0}
              >
                {`${header?.name}`}
              </th>
            );
          })}
        </tr>
        {tableHeaderBreakdown && tableHeaderBreakdown?.length > 1 ? (
          <tr
            style={{
              backgroundColor: resultTableStyle?.rowColor ? resultTableStyle?.rowColor : null,
            }}
          >
            {tableHeaderBreakdown?.map((breakdown) => {
              const thStyles = headerStyle(breakdown);

              return (
                <th
                  style={{ ...thStyles, padding: '5px 5px' }}
                  colSpan={breakdown?.span ? breakdown?.span : 0}
                >
                  {breakdown?.name}
                </th>
              );
            })}
          </tr>
        ) : null}
      </thead>
      <tbody>
        {resultTableData?.map((assessments, index) => {
          const rowBackgroundColor = (index + 1) % 2 === 0 ? resultTableStyle?.rowColor : null;
          return (
            <tr style={{ backgroundColor: `${rowBackgroundColor}` }}>
              {assessments?.map((assessment) => {
                return Object.keys(assessment).map((key) => {
                  const backgroundColor =
                    resultTableStyle?.totalBackgroudColor && key == 'final_average'
                      ? resultTableStyle?.totalBackgroudColor
                      : null;
                  const textAlign =
                    key === 'subject_name' || key === 'subject_comment' || key === 'remark'
                      ? 'left'
                      : 'center';
                  const borderColor = resultTableStyle?.borderColor;

                  let textColor = 'inherit';
                  if (key === 'grade' && gradeColors[assessment[key]]) {
                    textColor = gradeColors[assessment[key]];
                  }

                  return (
                    <td
                      style={{
                        backgroundColor: `${backgroundColor}`,
                        borderColor: `${borderColor}`,
                        textAlign: `${textAlign}`,
                        color: textColor,
                      }}
                    >
                      {`${assessment[key] ?? ''}`}
                    </td>
                  );
                });
              })}
            </tr>
          );
        })}
      </tbody>
    </>
  );
};

export default ResultTemplateTable;
