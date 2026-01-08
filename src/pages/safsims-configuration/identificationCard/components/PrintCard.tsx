import styled from 'styled-components';

export const PrintCard = styled.div`
  display: none;
  width: 100%;
  height: 100%;
  max-height: 100%;
  margin: 0 auto;
  padding: 32px 60px;
  box-sizing: border-box;
  background-color: #fff;
  font-family: 'Inter', sans-serif !important;

  & .header {
    background-color: #fff;
    padding: 0.3rem;
    font-size: 0.8rem;
    font-weight: 600;
    border-radius: 5px 5px 0 0;
  }

  & .body {
    flex-grow: 1;
    background-color: #fff;
    padding: 0.5rem;
    font-size: 0.75rem;
    line-height: 1.1;
    overflow: hidden;
  }

  & .invoice_item_wrapper {
    margin: 10px auto;
    width: 85%;
    padding: 20px 0;

    @media (max-width: 480px) {
      padding: 10px 0;
      width: 95%;
    }
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.75rem;
    margin: 0;
    word-wrap: break-word;
  }

  th,
  td {
    padding: 1px;
  }

  th {
    text-transform: uppercase;
    font-size: 10px;
    font-weight: 600;
  }
  th:last-child {
    text-align: right;
  }

  @media print {
    display: block;
    font-family: 'Inter', sans-serif !important;

    * {
      font-family: 'Inter', sans-serif !important;
    }
    @page {
      size: auto;
      margin: 0;
      height: 100%;
    }

    transform: scale(1);
  }
`;
