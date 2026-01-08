import styled from 'styled-components';

export const SubjectProjectionProgress = styled.div`
  width: 100%;
  box-sizing: border-box;
  
  & .sp_progress_box {
    border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    border-radius: 5px;
    overflow: hidden;

    & .sp_progress_scroll {
      position: relative;
      /* overflow-y: hidden; */
      overflow-x: auto;
    }
    & .sp_progress_table {
      border-collapse: collapse;
      background: #fff;
      width: 100%;
      height: 100%;
      overflow: scroll;
      position: relative;
      table-layout: auto;
      white-space: nowrap;
      transition: all 0.3s ease-in-out;

      & thead {
        background: ${(props) => props.theme.PrimaryWhite};
        transition: all 0.3s ease-in-out;
        th {
          padding: 10px 10px;
          font-size: 12px;
          font-weight: 600;
          border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
          transition: all 0.3s ease-out;
          position: relative;
          z-index: 0;
          &:last-child {
            border-right: none;
          }

          & .stick {
            border-right: none !important;
          }
        }
      }

      & tbody {
        transition: all 0.3s ease-in-out;
        & tr {
          transition: all 0.3s ease-in-out;

          & td {
            border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
            border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
            padding: 5px 5px;
            text-align: center;
            min-width: 90px;
            transition: all 0.3s ease-out;
            position: relative;
            z-index: 0;

            &:last-child {
              border-right: none;
            }
            &:first-child {
              min-width: 200px;
              width: auto;
            }
          }
        }
      }
      & .p_tar {
        text-align: right;
      }
      & .p_print_total {
        @media print {
          visibility: hidden;
        }
      }
      & .p_tac {
        text-align: center;
      }
      & .p_tal {
        text-align: left;
      }
      & .p_pd {
        padding: 0 10px;
      }

      & .stick {
        position: sticky;
        z-index: 1;
        left: 0;
        background: #fff;
        
        & .show_on_print {import { styled } from 'styled-components';

          display: none;

          @media print {
            display: block;
            padding: 5px 15px;
          }
        }

        & .p_student {
          min-width: 300px;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          & .p_info {
            display: flex;
            gap: 5px;
            align-items: center;
    
            & .p_info_icon {
              width: 24px;
              height: 24px;
              background-color: #E6F5F4;
              border-radius: 50px;
            }
    
            & .p_info_icon {
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 10px;
              font-weight: 600;
            }
          }

          & .sp_progress_btn {
            background-color: transparent;
            min-width: 80px;
            width: auto !important;
            height: auto;
            padding: 0 !important;
            font-size: 12px;
            font-weight: 400;
            text-decoration: underline;
            color: ${(props) => props.theme.PrimaryBlue};

            & .flexi-button-icon-right {
              height: 0 !important;
              width: auto !important;
            } 
          }
        }
      }
    }
  }
  & .p_area {
    border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    min-height: calc(100vh - 4vh - 150px);
    position: relative;
    display: grid;
    grid-template-columns: minmax(280px, 280px) auto;
    box-sizing: border-box;

    .p_leftpane {
      border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      background: ${(props) => props.theme.PrimaryFade};
    }

    .p_title {
      height: 50px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    .p_search {
      height: 70px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    & .p_scroll {
      max-height: calc(100vh - 4vh - 280px);
      overflow-y: scroll;
    }
    
  }
`;
