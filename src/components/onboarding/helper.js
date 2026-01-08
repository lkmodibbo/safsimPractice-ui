import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Theme } from 'config/theme';

const blink = keyframes`
    0%{
        transform: scaleX(1);
    }
    2%{
        transform: scaleX(0.1);
    }
    4%{
        transform: scaleX(1);
    }
`;

const brow = keyframes`
    0%{
        transform: translateY(0);
    }
    5%{
        transform: translateY(-1px);
    }
    8%{
        transform: translateY(0);
    }
    10%{
        transform: translateY(-1px);
    }
    13%{
        transform: translateY(0);
    }
`;

const rotatehead = keyframes`
    0%{
        transform: rotateZ(0) translateY(0);
    }
    10%{
        transform: rotateZ(0.2deg) translateY(-1px);
    }
    30%{
        transform: rotateZ(-0.2deg) translateY(0);
    }
    50%{
        transform: rotateZ(0) translateY(0);
    }
`;
const PersonWrapper = styled.div`
  width: 150px;
  height: 150px;
  background-color: #e2ebff;
  box-sizing: border-box;
  border-radius: 50%;
  overflow: hidden;
  & svg {
    width: 100%;
    fill-rule: evenodd;
    clip-rule: evenodd;
    stroke-linejoin: round;
    stroke-miterlimit: 10;
    & g {
      stroke: black;
      stroke-width: 1;
      fill: white;

      &.pureblack {
        stroke-width: 0;
        fill: black;
      }
      &.shirtColor {
        fill: ${Theme.PrimaryColor};
      }
    }
    & .red {
      fill: red;
    }
    & #eyes path {
      animation-name: ${blink};
      animation-duration: 3s;
      animation-timing-function: ease-in;
      animation-iteration-count: infinite;
      animation-direction: forwards;
      animation-fill-mode: both;
      transition: 0.2s transform ease-in-out;
    }
    & #brows path {
      animation-name: ${brow};
      animation-duration: 5s;
      animation-timing-function: ease-in;
      animation-iteration-count: infinite;
      animation-direction: forwards;
      animation-fill-mode: both;
      transition: 0.2s all ease-in-out;
    }
    & g#head {
      transform-origin: 10% 10%;
      animation-name: ${rotatehead};
      animation-duration: 6s;
      animation-timing-function: ease-in;
      animation-iteration-count: infinite;
      animation-direction: forwards;
      animation-fill-mode: both;
      transition: 0.2s all ease-in-out;
    }
    & g#mouth .realmouth {
      fill: none;
      &.sad {
        fill: none;
      }
      &.smile {
        fill: none;
      }
      &.normal {
        fill: black;
      }
    }
    ${(props) =>
      props.sad &&
      css`
        & g#mouth .realmouth {
          fill: none;
          &.sad {
            fill: black;
          }
          &.smile {
            fill: none;
          }
          &.normal {
            fill: none;
          }
        }
      `}
  }
  &:hover {
    /* background: yellow; */
    & g#head {
      animation: none;
      transform: translateY(-4px);
    }
    & #brows path {
      animation: none;
      transform: translateY(-3px);
    }
    & g#mouth .realmouth {
      fill: none;
      &.sad {
        fill: none;
      }
      &.smile {
        fill: black;
      }
      &.normal {
        fill: none;
      }
    }
  }
`;

const Person = (props) => {
  return (
    <PersonWrapper {...props}>
      <svg width="100%" height="100%" viewBox="0 0 131 136">
        <g transform="matrix(1,0,0,1,-183.111,-117.823)">
          <g id="body">
            <g transform="matrix(1,0,0,1,295.697,237.599)" className="shirtColor">
              <path d="M0,-11.419L-31.639,-26.464L-63.348,-26.464L-94.986,-11.419C-94.986,-11.419 -113.437,-4.647 -111.927,15.045L16.94,15.045C18.793,-4.464 0,-11.419 0,-11.419Z" />
            </g>
            <g transform="matrix(1,0,0,1,264.342,196.794)">
              <path d="M0,14.341L0,-19.364L-31.994,-19.364L-31.994,14.341L-39.908,18.105C-39.908,18.105 -39.283,33.067 -15.661,33.385C7.961,33.705 10.334,19.39 10.334,19.39L0,14.341Z" />
            </g>
          </g>
          <g id="head">
            <g
              transform="matrix(-0.010896,0.999941,0.999941,0.010896,257.115,180.638)"
              className="pureblack"
            >
              <path d="M7.573,-24.445C7.573,-24.445 21.138,-21.617 22.571,-9.77C24.22,3.865 7.573,7.31 7.573,7.31C7.573,7.31 15.177,1.376 15.293,-8.139C15.421,-18.75 7.573,-24.445 7.573,-24.445" />
            </g>
            <g transform="matrix(1,0,0,1,224.435,116.85)" className="pureblack">
              <path d="M0,50.053C0,50.053 0.451,42.7 -5.362,39.326C-10.244,36.493 -11.11,31.199 -8.803,27.233C-8.279,26.332 -7.58,25.542 -6.766,24.89C-6.288,24.508 -5.58,23.646 -6.074,22.11C-6.786,19.9 -6.284,17.734 -5.244,16.643C-4.088,15.431 -3.058,14.002 0.647,14.511C5.116,15.123 3.841,10.208 3.776,6.563C3.684,1.279 12.96,-2.667 22.452,6.29C22.452,6.29 23.994,8.5 28.977,7.104C33.96,5.708 44.113,2.567 51.35,8.616C58.587,14.665 51.468,21.063 53.96,25.949C56.452,30.835 58.706,35.371 53.249,39.559C47.791,43.747 47.862,52.72 47.862,52.72L0,50.053Z" />
            </g>
            <g transform="matrix(-0.981458,0.191678,0.191678,0.981458,281.09,174.194)">
              <path d="M8.188,-10.007C8.188,-10.007 5.413,-12.961 1.371,-10.453C-2.673,-7.943 1.374,2.275 8.188,2.347C8.188,2.347 10.634,2.4 12.162,0.434C12.162,0.434 9.022,-7.084 8.188,-10.007Z" />
            </g>
            <g transform="matrix(-0.832231,0.554429,0.554429,0.832231,271.854,172.527)">
              <path d="M-6.67,-0.984C-6.67,-0.984 -4.257,-4.085 0.987,-0.984" />
            </g>
            <g transform="matrix(0.245728,0.969339,0.969339,-0.245728,276.457,169.651)">
              <path d="M-1.101,-4.012C-1.101,-4.012 1.997,-0.615 4.498,-4.012" />
            </g>
            <g transform="matrix(-0.981443,-0.191756,-0.191756,0.981443,215.642,174.194)">
              <path d="M-8.187,-10.007C-8.187,-10.007 -5.412,-12.961 -1.37,-10.452C2.673,-7.943 -1.373,2.275 -8.187,2.347C-8.187,2.347 -10.634,2.4 -12.161,0.433C-12.161,0.433 -9.021,-7.084 -8.187,-10.007Z" />
            </g>
            <g transform="matrix(0.832231,0.554429,0.554429,-0.832231,221.239,166.496)">
              <path d="M-0.298,-2.018C-0.298,-2.018 2.115,1.083 7.359,-2.018" />
            </g>
            <g transform="matrix(-0.245728,0.969339,0.969339,0.245728,224.54,174.916)">
              <path d="M-5.156,-1.416C-5.156,-1.416 -2.058,-4.813 0.443,-1.416" />
            </g>
            <g transform="matrix(1,0,0,1,271.581,172.939)">
              <path d="M0,-17.249C0.003,-10.736 -0.637,2.891 -4.641,10.978C-8.4,18.572 -14.618,22.659 -22.77,22.902C-30.922,23.146 -36.996,20.003 -41.862,10.148C-46.729,0.293 -46.497,-17.128 -46.497,-17.128C-46.497,-17.128 -46.497,-40.395 -23.501,-40.395C0.72,-40.395 0,-17.249 0,-17.249Z" />
            </g>
            <g transform="matrix(0,1,1,0,257.007,164.556)">
              <path d="M-6.337,-10.315L8.479,-10.315C8.71,-10.315 8.931,-10.271 9.136,-10.19C9.932,-9.871 10.315,-8.952 10.093,-8.122L9.619,-6.337" />
            </g>
            <g transform="matrix(-0.834656,0.550771,0.550771,0.834656,237.461,170.081)">
              <path d="M-4.857,-1.458L0.438,-1.458" />
            </g>
            <g transform="matrix(0.7986,0.601862,0.601862,-0.7986,256.397,165.295)">
              <path d="M-0.493,-1.473L4.402,-1.473" />
            </g>
            <g transform="matrix(0,-1,-1,0,236.078,157.612)">
              <circle cx="-8.577" cy="0" r="8.577" />
            </g>
            <g transform="matrix(0,-1,-1,0,260.369,157.613)">
              <ellipse cx="-8.577" cy="0" rx="8.577" ry="8.577" />
            </g>
            <g transform="matrix(1,0,0,1,244.655,162.246)">
              <path d="M0,4.657C0,4.657 3.028,0 7.137,4.657" />
            </g>
            <g transform="matrix(1,0,0,1,225.541,135.534)" className="pureblack">
              <path d="M0,29.127C0,29.127 6.094,10.813 -0.458,0L-2.931,17.251L0,29.127Z" />
            </g>
            <g
              transform="matrix(0.0776665,0.996979,0.996979,-0.0776665,240.635,122.044)"
              className="pureblack"
            >
              <path d="M22.993,-14.423C22.993,-14.423 13.364,-11.118 19.722,-2.369C23.518,2.853 30.827,14.93 22.993,29.251C22.993,29.251 9.872,22.612 8.493,4.945C6.694,-18.127 22.993,-14.423 22.993,-14.423" />
            </g>

            <g id="eyes">
              <g transform="matrix(0,-1,-1,0,237.491,162.468)" className="pureblack">
                <path d="M-1.777,-1.777C-2.758,-1.777 -3.554,-0.981 -3.554,0C-3.554,0.981 -2.758,1.777 -1.777,1.777C-0.796,1.777 0,0.981 0,0C0,-0.981 -0.796,-1.777 -1.777,-1.777" />
              </g>
              <g transform="matrix(0,-1,-1,0,257.915,162.468)" className="pureblack">
                <path d="M-1.777,-1.777C-2.758,-1.777 -3.554,-0.981 -3.554,0C-3.554,0.982 -2.758,1.777 -1.777,1.777C-0.796,1.777 0,0.982 0,0C0,-0.981 -0.796,-1.777 -1.777,-1.777" />
              </g>
            </g>
            <g id="mouth" transform="matrix(1,0,0,1,0.668359,3.84928)">
              <g transform="matrix(0.988279,-0.152657,-0.152657,-0.988279,245.229,182.213)">
                <path d="M-0.039,0.506C-0.039,0.506 4.543,-0.031 6.597,0.507" />
              </g>
              <g
                transform="matrix(1,0,0,1,-0.668359,-3.84928)"
                className="pureblack smile realmouth"
              >
                <path d="M241.46,180.408L255.785,180.356C255.785,180.356 252.94,182.844 249.021,182.844C245.102,182.844 241.46,180.408 241.46,180.408Z" />
              </g>

              <g
                transform="matrix(-0.999146,0.0413302,-0.0413302,-0.999146,503.871,348.92)"
                className="sad realmouth pureblack"
              >
                <path d="M241.46,180.408L255.785,180.356C255.785,180.356 252.94,182.844 249.021,182.844C245.102,182.844 241.46,180.408 241.46,180.408Z" />
              </g>
              <g
                transform="matrix(1,0,0,0.239285,-0.668359,134.608)"
                className="normal realmouth pureblack"
              >
                <path d="M241.46,180.408L255.785,180.356C255.785,180.356 252.94,182.844 249.021,182.844C245.102,182.844 241.46,180.408 241.46,180.408Z" />
              </g>
            </g>
            <g id="brows">
              <g transform="matrix(1,0,0,1,243.911,157.083)" className="pureblack">
                <path d="M0,-0.454L-14.075,3.182C-14.075,3.182 -13.435,-0.766 -7.677,-2.201C-1.919,-3.636 0,-0.454 0,-0.454" />
              </g>
              <g transform="matrix(1,0,0,1,252.278,157.083)" className="pureblack">
                <path d="M0,-0.454L14.075,3.182C14.075,3.182 13.436,-0.766 7.678,-2.201C1.919,-3.636 0,-0.454 0,-0.454" />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </PersonWrapper>
  );
};

export default Person;
