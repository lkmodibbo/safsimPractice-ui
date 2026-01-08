import React from 'react';
import ClassStudentReport from './components/ClassStudentReport';
import FinancialSummary from './components/FinancialSummary';
import StaffReport from './components/StaffReport';

const Dashboard = () => {
  return (
    <React.Fragment>
      {/* Financial Report */}
      <FinancialSummary />

      {/* Classes and Student Report */}
      <ClassStudentReport />

      {/* Staff & result report */}
      <StaffReport />
    </React.Fragment>
  );
};

export default Dashboard;
