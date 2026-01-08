import {
  ReportTemplateDto,
  StudentCumulativeReportResponse,
  StudentReportProjectionResponse,
  StudentReportResponse,
} from 'generated';
import ReactDOMServer from 'react-dom/server';
import AttendanceTemplateTable from './component/attendanceTemplateTable';
import EarlyYearsRatingTable from './component/earlyYearsRatingTable';
import EarlyYearsTable from './component/EarlyYearsTemplateTable';
import ResultTemplateTable from './component/resultTemplateTable';
import ScaleTable from './component/scaleTemplateTable';
import SingleAssessmentNoWeighted from './component/singleAssessmentNoWeighted';
import SingleAssessmentTemplateTable from './component/singleAssessmentTemplateTable';
import SkillsTemplateTable from './component/skillsTemplateTable';
import useResultData from './hooks/useResultData';

type ResultTemplateBuilderProps = {
  reportTemplate: ReportTemplateDto;
  studentPayload:
    | StudentCumulativeReportResponse
    | StudentReportResponse
    | StudentReportProjectionResponse
    | undefined;
  isCumulative: boolean;
};

enum TemplateDataBinder {
  result = `{{result}}`,
  result_assessment_breakdown = `{{result_assessment_breakdown}}`,
  cumulative_report_sheet = `{{cumulative_report_sheet}}`,
  cumulative_report_breakdown = `{{cumulative_report_breakdown}}`,
  attendance = `{{attendance}}`,
  single_assessment = `{{single_assessment}}`,

  individual_assessment = `{{individual_assessment}}`,
  single_assessment_no_weighted = `{{single_assessment_no_weighted}}`,
  early_year_results = `{{early_year_results}}`,
  scale = `{{scale}}`,
  early_years_keys = `{{early_years_keys}}`,
}

const RESULT_TABLE_LABELS = {
  result: TemplateDataBinder.result,
  result_assessment_breakdown: TemplateDataBinder?.result_assessment_breakdown,
  cumulative_report_sheet: TemplateDataBinder?.cumulative_report_sheet,
  cumulative_report_breakdown: TemplateDataBinder?.cumulative_report_breakdown,
};

const ResultTemplateBuilder = ({
  reportTemplate,
  studentPayload,
  isCumulative,
}: ResultTemplateBuilderProps) => {
  // student result data
  const { studentData, generateReportTable, gradeColors } = useResultData({
    studentPayload,
    isCumulative: isCumulative,
  });

  const tableStyle = reportTemplate?.template_data?.tags?.tableStyle ?? {};

  let html_report_template = reportTemplate?.template_data?.template;

  Object.keys(studentData).forEach((elem) => {
    html_report_template = html_report_template?.replace(`{{${elem}}}`, studentData[elem]);
  });

  reportTemplate?.template_data?.tags?.image?.forEach((elem) => {
    html_report_template = html_report_template?.replace(`{{${elem}}}`, studentData[elem]);
  });

  if (html_report_template?.includes(`{{skills`)) {
    const skills = generateReportTable?.skills();
    skills?.forEach((item, index) => {
      const skillTable = ReactDOMServer.renderToString(
        <SkillsTemplateTable data={item} styles={tableStyle} />,
      );
      html_report_template = html_report_template?.replace(`{{skills${++index}}}`, skillTable);
    });
  }

  Object?.entries(RESULT_TABLE_LABELS).forEach(([currentTable, binder_id]) => {
    if (html_report_template?.includes(binder_id)) {
      const tableStructure = generateReportTable[currentTable]();
      const result = ReactDOMServer.renderToString(
        <ResultTemplateTable
          reportTemplate={reportTemplate}
          tableStructure={tableStructure}
          currentTable={currentTable}
          gradeColors={gradeColors}
        />,
      );
      html_report_template = html_report_template?.replace(binder_id, result);
    }
  });

  if (html_report_template?.includes(TemplateDataBinder?.attendance)) {
    const attendanceTable = ReactDOMServer.renderToString(
      <AttendanceTemplateTable
        tableStructure={generateReportTable?.attendance()}
        tableStyle={tableStyle}
      />,
    );
    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.attendance,
      attendanceTable,
    );
  }

  if (
    html_report_template?.includes(TemplateDataBinder?.single_assessment) ||
    html_report_template?.includes(TemplateDataBinder?.individual_assessment)
  ) {
    const singleAssessmentTable = ReactDOMServer.renderToString(
      <SingleAssessmentTemplateTable tableStructure={generateReportTable?.single_assessment()} />,
    );

    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.single_assessment,
      singleAssessmentTable,
    );
    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.individual_assessment,
      singleAssessmentTable,
    );
  }

  if (html_report_template?.includes(TemplateDataBinder?.single_assessment_no_weighted)) {
    const singleAssessmentNoWeighted = ReactDOMServer.renderToString(
      <SingleAssessmentNoWeighted
        tableStructure={generateReportTable?.single_assessment_no_weighted()}
      />,
    );
    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.single_assessment_no_weighted,
      singleAssessmentNoWeighted,
    );
  }

  if (html_report_template?.includes(TemplateDataBinder?.early_year_results)) {
    const earlyYearsTable = ReactDOMServer.renderToString(
      <EarlyYearsTable
        tableStructure={generateReportTable?.early_year_results()}
        tableStyle={tableStyle}
      />,
    );
    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.early_year_results,
      earlyYearsTable,
    );
  }

  if (html_report_template?.includes(TemplateDataBinder?.scale)) {
    const scaleTable = ReactDOMServer.renderToString(
      <ScaleTable tableStructure={generateReportTable?.scale()} tableStyle={tableStyle} />,
    );

    html_report_template = html_report_template?.replace(TemplateDataBinder?.scale, scaleTable);
  }

  if (html_report_template?.includes(TemplateDataBinder?.early_years_keys)) {
    const earlyYearsRatingTable = ReactDOMServer.renderToString(
      <EarlyYearsRatingTable
        tableStructure={generateReportTable?.early_years_keys()}
        tableStyle={tableStyle}
      />,
    );

    html_report_template = html_report_template?.replace(
      TemplateDataBinder?.early_years_keys,
      earlyYearsRatingTable,
    );
  }

  reportTemplate?.template_data?.tags?.table.forEach((elem) => {
    html_report_template = html_report_template?.replace(`{{${elem}}}`, ' ');
  });

  return <div dangerouslySetInnerHTML={{ __html: html_report_template }} />;
};

export default ResultTemplateBuilder;
