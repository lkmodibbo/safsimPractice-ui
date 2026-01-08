import { Box, Button, Modal, ModalBody, ModalFooter } from '@flexisaf/flexibull2';
import 'cropperjs/dist/cropper.css';
import { useState } from 'react';
import Cropper from 'react-cropper';

import './style.css';

function urltoFile(url, filename, mimeType) {
  return fetch(url)
    .then((res) => res.arrayBuffer())
    .then((buf) => new File([buf], filename + mimeType.replace('image/', '.'), { type: mimeType }));
}

function base64Mime(encoded) {
  let result = null;
  if (typeof encoded !== 'string') {
    return result;
  }
  let mime = encoded.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  if (mime && mime.length) {
    result = mime[1];
  }
  return result;
}

const ImageCropper = (props) => {
  const {
    banner,
    setShowModal,
    showModal,
    setBanner,
    imageName,
    setBannerImg,
    bannerImg,
    aspectRatio = NaN,
    onChange,
    loading,
    closeOnCrop,
    reset,
  } = props;

  const [cropper, setCropper] = useState(null);
  const [base64, setBase64] = useState(null);

  const onFileChange = async (banner) => {
    if (banner !== undefined) {
      const file = banner;
      const reader = new FileReader();
      reader.addEventListener(
        'load',
        () => {
          setBase64(reader.result);
        },
        false,
      );
      if (file) {
        reader.readAsDataURL(file);
      }
    }
  };

  const handleCropper = (banner) => {
    onFileChange(banner);
  };

  if (banner !== undefined) {
    handleCropper(banner);
  }

  const handleUpload = async (e) => {
    const croppedData = cropper.getCroppedCanvas().toDataURL();
    setBannerImg(croppedData);
    const mimeType = base64Mime(croppedData);
    urltoFile(croppedData, imageName, mimeType).then((file) => {
      setBanner(file);
      if (onChange) {
        onChange(file, croppedData, setShowModal(false));
        if (closeOnCrop) {
          setShowModal(false);
        }
      } else {
        setShowModal(false);
      }
    });
  };

  const handleCancel = (e) => {
    setBanner(null);
    setShowModal(false);
    reset();
  };

  return (
    <>
      {base64 ? (
        <Modal
          outerclick
          open={showModal}
          onClose={() => {
            setShowModal(false);
            reset();
          }}
          center={false}
        >
          <ModalBody width="40vw">
            <Box pad="20px">
              <Cropper
                style={{ height: 400, width: '100%' }}
                src={base64}
                viewMode={1}
                guides
                minCropBoxHeight={10}
                minCropBoxWidth={10}
                background={false}
                responsive
                autoCropArea={1}
                aspectRatio={aspectRatio}
                checkOrientation={false}
                onInitialized={(instance) => {
                  setCropper(instance);
                }}
              />
            </Box>
            <ModalFooter>
              <Box pad="20px" align="right">
                <Button
                  spaceRight
                  color="transparent"
                  fontColor="rgba(0,0,0,0.8)"
                  iconLeft={<i className="flexibull-angle-left" />}
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  progress={loading}
                  onClick={handleUpload}
                  iconRight={<i className="flexibull-angle-right" />}
                >
                  Upload
                </Button>
              </Box>
            </ModalFooter>
          </ModalBody>
        </Modal>
      ) : null}
    </>
  );
};

export default ImageCropper;
