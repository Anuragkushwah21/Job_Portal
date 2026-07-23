import { isPdf } from "./isPdf";

function ResumeModal({ imageUrl, onClose }) {
  return (
    <div className="resume-modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <span className="close" onClick={onClose} role="button" tabIndex={0}>
          &times;
        </span>

        {/* Resume PDF bhi ho sakta hai — pehle sab kuch <img> me render hota
            tha, isliye PDF resume hamesha broken image dikhta tha. */}
        {isPdf(imageUrl) ? (
          <iframe
            src={imageUrl}
            title="resume"
            className="w-[90vw] h-[85vh] bg-white"
          />
        ) : (
          <img src={imageUrl} alt="resume" />
        )}
      </div>
    </div>
  );
}

export default ResumeModal;
