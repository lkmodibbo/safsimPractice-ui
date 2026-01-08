import { Theme } from 'config/theme';
import { lighten } from 'polished';
import styled from 'styled-components';

export const PrintContainer = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${lighten(0.2, Theme.PrimaryGrey)};
  width: 100%;
  background: #fff;

  & .school-info {
    display: none;
  }
  & .print_table {
    display: none;
  }

  @media print {
    @page {
      margin: 0.5cm;
    }

    & .print_table {
      display: block;
    }

    & table {
      width: 100%;
      font-size: 10px;

      & thead {
        & th {
          padding: 3px;
        }
      }

      & tbody {
        & tr {
          & td {
            padding: 3px;
          }
        }
      }
    }

    margin: 20px auto;
    & .school-info {
      display: grid;
      grid-template-columns: auto max-content;
      align-items: flex-end;
      padding: 20px;
      & .school-info-left img {
        max-height: 80px;
        display: block;
        margin-bottom: 10px;
      }
      & .school-info-right {
        text-align: right;
      }
    }
    @page {
      size: A3 landscape;
    }
  }
`;
