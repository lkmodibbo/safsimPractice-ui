import SummaryReport from 'pages/safsims-configuration/classArmProfile/projection/report/SummaryReport';

type MonthlyReportResultProps = {
  studentID: string;
  selectedDate: string;
};

const MonthlyReportResult = ({ studentID, selectedDate }: MonthlyReportResultProps) => {
  return (
    <SummaryReport
      studentID={studentID}
      startDate={selectedDate}
      hideDateOption={false}
      hideSubjectOption={false}
    />
  );
};

export default MonthlyReportResult;
